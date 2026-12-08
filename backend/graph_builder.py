"""
Knowledge Graph Extraction & NetworkX Builder (Stage 2)
-------------------------------------------------------
1. Extracts entities and relationships from uploaded document text
   - Uses Gemini API (structured JSON) when GEMINI_API_KEY is configured
   - Falls back cleanly to deterministic NLP phrase/sentence extraction when offline
2. Stores entities & relationships in SQLite
3. Builds a NetworkX DiGraph, persists it to storage/knowledge_graph.json,
   and computes 2D node layout coordinates for React Flow
"""

import json
import os
import re
from collections import Counter
from pathlib import Path

import networkx as nx
import numpy as np

from database import (
    STORAGE_DIR,
    list_entities,
    list_relationships,
    remove_graph_data_for_document,
    save_document_graph_data,
)
from rag_pipeline import call_gemini_interaction, is_gemini_configured

GRAPH_JSON_PATH = STORAGE_DIR / "knowledge_graph.json"

ALLOWED_CATEGORIES = {
    "Concept",
    "Document",
    "Organization",
    "Location",
    "Policy",
    "Person",
    "Technology",
}

STOPWORDS = {
    "The", "This", "That", "These", "Those", "There", "Their", "They", "When",
    "Where", "Which", "While", "With", "Without", "From", "Into", "About",
    "After", "Before", "Under", "Above", "Between", "During", "Since", "Also",
    "However", "Therefore", "Because", "Although", "Moreover", "Furthermore",
    "Here", "Such", "Some", "Many", "Most", "More", "Each", "Every", "Other",
    "First", "Second", "Third", "Section", "Chapter", "Page", "Figure", "Table",
    "Summary", "Introduction", "Conclusion", "Overview", "Notes", "Report",
}


def _classify_entity(name: str, sentence: str) -> str:
    """Infer entity category from name and surrounding sentence context."""
    lower_name = name.lower()
    lower_sent = sentence.lower()

    if any(
        kw in lower_name
        for kw in (
            "court", "ministry", "university", "institute", "council",
            "organization", "corporation", "committee", "agency", "bank", "company",
        )
    ):
        return "Organization"

    if any(
        kw in lower_name
        for kw in (
            "policy", "act", "constitution", "law", "treaty", "bill",
            "regulation", "scheme", "agreement", "directive", "rights",
        )
    ):
        return "Policy"

    if any(
        kw in lower_name
        for kw in (
            "india", "delhi", "mumbai", "bengaluru", "london", "paris", "asia",
            "europe", "america", "state", "city", "country", "region",
        )
    ) or any(phrase in lower_sent for phrase in (f"in {lower_name}", f"located in {lower_name}")):
        return "Location"

    if any(
        kw in lower_name
        for kw in (
            "ai", "api", "rag", "graphrag", "faiss", "python", "react", "sqlite",
            "networkx", "gemini", "transformer", "transformers", "embedding",
            "embeddings", "model", "database", "algorithm", "software", "system",
        )
    ):
        return "Technology"

    if any(title in lower_name for title in ("dr.", "prof.", "mr.", "ms.")):
        return "Person"

    return "Concept"


def _infer_relation_label(sentence: str) -> str:
    """Choose a concise relationship label based on verbs in a shared sentence."""
    s = sentence.lower()
    if any(w in s for w in ("uses", "using", "powered by", "relies on", "built with")):
        return "uses"
    if any(w in s for w in ("defines", "guarantees", "establishes", "provides")):
        return "defines"
    if any(w in s for w in ("protects", "enforces", "interprets", "regulates")):
        return "regulates"
    if any(w in s for w in ("includes", "contains", "consists of", "part of")):
        return "includes"
    if any(w in s for w in ("located", "headquartered", "based in")):
        return "located_in"
    if any(w in s for w in ("creates", "generates", "produces", "converts")):
        return "generates"
    if any(w in s for w in ("connects", "links", "integrates", "combines")):
        return "connects_to"
    return "related_to"


def _extract_with_gemini(text: str, document_name: str) -> tuple[list[dict], list[dict]] | None:
    """Use Gemini (google-genai Interactions API) to extract structured entities and relationships as JSON."""
    if not is_gemini_configured():
        return None

    sample_text = text[:9000]
    prompt = (
        "Extract the key entities and relationships from the document text below.\n"
        "Return ONLY valid JSON (no markdown fences) with this exact structure:\n"
        '{"entities": [{"name": "...", "category": "Concept|Document|Organization|Location|Policy|Person|Technology", "description": "..."}], '
        '"relationships": [{"source": "...", "target": "...", "label": "short_verb_phrase"}]}\n'
        "Rules:\n"
        "- Extract 5 to 12 important entities.\n"
        "- Use concise entity names (1 to 4 words).\n"
        "- Keep descriptions to 1 clear sentence grounded in the text.\n"
        "- Only create relationships between entities listed in `entities`.\n\n"
        f"Document: {document_name}\n"
        f"Text:\n{sample_text}"
    )

    try:
        raw = call_gemini_interaction(prompt)
        raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw, flags=re.IGNORECASE | re.DOTALL).strip()
        parsed = json.loads(raw)

        entities = []
        for ent in parsed.get("entities", []):
            name = (ent.get("name") or "").strip()
            if not name:
                continue
            cat = (ent.get("category") or "Concept").strip()
            if cat not in ALLOWED_CATEGORIES:
                cat = "Concept"
            entities.append(
                {
                    "name": name,
                    "category": cat,
                    "description": (ent.get("description") or "").strip(),
                }
            )

        relationships = []
        for rel in parsed.get("relationships", []):
            src = (rel.get("source") or "").strip()
            tgt = (rel.get("target") or "").strip()
            lbl = (rel.get("label") or "related_to").strip().lower().replace(" ", "_")
            if src and tgt and src.lower() != tgt.lower():
                relationships.append({"source": src, "target": tgt, "label": lbl})

        if entities:
            return entities, relationships
    except Exception:
        return None

    return None


def _extract_with_heuristics(text: str, document_name: str) -> tuple[list[dict], list[dict]]:
    """
    Deterministic extractor when Gemini is unavailable.
    Extracts real capitalized phrases & technical terms directly from the document
    and links entities that co-occur in the same sentences.
    """
    sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", text) if len(s.strip()) > 15]
    if not sentences:
        sentences = [text.strip()] if text.strip() else []

    phrase_pattern = re.compile(
        r"\b(?:[A-Z][a-zA-Z0-9\-]+(?:\s+(?:of|for|and|in|the)?\s*[A-Z][a-zA-Z0-9\-]+){0,3}|[A-Z]{2,}[A-Za-z0-9]*)\b"
    )

    counts = Counter()
    first_sentence = {}

    for sent in sentences:
        matches = phrase_pattern.findall(sent)
        for raw_match in matches:
            candidate = " ".join(raw_match.split()).strip(".,;:()[]{}\"'")
            # Strip leading articles/stopwords like "The Indian Constitution" -> "Indian Constitution"
            words = candidate.split()
            while words and words[0] in STOPWORDS:
                words.pop(0)
            candidate = " ".join(words)
            if len(candidate) < 2 or candidate in STOPWORDS:
                continue
            if candidate.isdigit():
                continue
            counts[candidate] += 1
            if candidate not in first_sentence:
                first_sentence[candidate] = sent

    # Also capture prominent Hindi (Devanagari) or lowercase domain terms if few English proper nouns exist
    if len(counts) < 4:
        hindi_words = re.findall(r"[\u0900-\u097F]{3,}(?:\s+[\u0900-\u097F]{3,})?", text)
        hindi_stopwords = {"और", "है", "हैं", "में", "के", "की", "को", "से", "पर", "यह", "वह", "कि", "एक"}
        for hw, freq in Counter(hindi_words).most_common(10):
            cleaned_hw = hw.strip()
            if cleaned_hw in hindi_stopwords or len(cleaned_hw) < 3:
                continue
            if cleaned_hw not in counts:
                counts[cleaned_hw] = freq
                for sent in sentences:
                    if cleaned_hw in sent:
                        first_sentence[cleaned_hw] = sent
                        break

    if len(counts) < 4:
        words = re.findall(r"\b[a-zA-Z]{5,}\b", text.lower())
        common_words = Counter(words).most_common(8)
        for word, freq in common_words:
            title_word = word.capitalize()
            if title_word not in STOPWORDS and title_word not in counts:
                counts[title_word] = freq
                for sent in sentences:
                    if word in sent.lower():
                        first_sentence[title_word] = sent
                        break

    top_phrases = [name for name, _ in counts.most_common(10)]

    # Include a clean Document node representing the uploaded file
    doc_label = Path(document_name).stem.replace("_", " ").replace("-", " ").title()
    entities = [
        {
            "name": doc_label,
            "category": "Document",
            "description": f"Source document '{document_name}' indexed into GraphMind.",
        }
    ]

    for phrase in top_phrases:
        if phrase.lower() == doc_label.lower():
            continue
        sent = first_sentence.get(phrase, f"Mentioned in {document_name}.")
        entities.append(
            {
                "name": phrase,
                "category": _classify_entity(phrase, sent),
                "description": sent[:220] + ("..." if len(sent) > 220 else ""),
            }
        )

    relationships = []
    entity_names = [e["name"] for e in entities if e["category"] != "Document"]

    # Link document node to its primary entities
    for name in entity_names[:4]:
        relationships.append(
            {"source": doc_label, "target": name, "label": "mentions"}
        )

    # Co-occurrence relationships inside shared sentences
    for sent in sentences:
        present = [name for name in entity_names if name.lower() in sent.lower()]
        if len(present) >= 2:
            rel_label = _infer_relation_label(sent)
            for idx in range(len(present) - 1):
                relationships.append(
                    {
                        "source": present[idx],
                        "target": present[idx + 1],
                        "label": rel_label,
                    }
                )

    return entities, relationships


def extract_and_store_document_graph(document_id: str, document_name: str, text: str) -> dict:
    """Extract entities/relationships for a document, store in SQLite, and rebuild NetworkX graph."""
    gemini_result = _extract_with_gemini(text, document_name)
    if gemini_result is not None:
        entities, relationships = gemini_result
    else:
        entities, relationships = _extract_with_heuristics(text, document_name)

    save_document_graph_data(document_id, document_name, entities, relationships)
    graph_payload = rebuild_networkx_graph()
    return {
        "entities_extracted": len(entities),
        "relationships_extracted": len(relationships),
        "graph": graph_payload,
    }


def delete_document_from_graph(document_id: str, document_name: str):
    """Remove a document's entities/relationships and refresh the NetworkX graph."""
    remove_graph_data_for_document(document_id, document_name)
    rebuild_networkx_graph()


def rebuild_networkx_graph() -> dict:
    """
    Construct a NetworkX DiGraph from SQLite entities & relationships,
    persist it to storage/knowledge_graph.json, and return React Flow data.
    """
    entities = list_entities()
    relationships = list_relationships()

    G = nx.DiGraph()
    for ent in entities:
        G.add_node(
            ent["id"],
            label=ent["name"],
            category=ent["category"],
            description=ent["description"],
            sourceDocuments=ent["sourceDocuments"],
        )

    for rel in relationships:
        if G.has_node(rel["source_id"]) and G.has_node(rel["target_id"]):
            G.add_edge(
                rel["source_id"],
                rel["target_id"],
                id=rel["id"],
                label=rel["label"],
                sourceDocument=rel["source_document"],
            )

    # Persist NetworkX graph to disk
    GRAPH_JSON_PATH.write_text(
        json.dumps(nx.node_link_data(G, edges="edges"), indent=2),
        encoding="utf-8",
    )

    return format_graph_for_react_flow(G)


def format_graph_for_react_flow(G: nx.DiGraph) -> dict:
    """Compute clean 2D coordinates with NetworkX and format nodes/edges for React Flow."""
    node_count = G.number_of_nodes()
    if node_count == 0:
        return {"nodes": [], "edges": []}

    if node_count == 1:
        only_id = next(iter(G.nodes()))
        positions = {only_id: (320.0, 200.0)}
    else:
        raw_pos = nx.spring_layout(G, k=1.4, iterations=80, seed=42)
        positions = {
            node_id: (round(float(coords[0]) * 420 + 460, 1), round(float(coords[1]) * 300 + 300, 1))
            for node_id, coords in raw_pos.items()
        }

    nodes = []
    for node_id, attrs in G.nodes(data=True):
        x, y = positions.get(node_id, (0.0, 0.0))
        source_docs = attrs.get("sourceDocuments", [])
        nodes.append(
            {
                "id": node_id,
                "position": {"x": x, "y": y},
                "data": {
                    "label": attrs.get("label", node_id),
                    "category": attrs.get("category", "Concept"),
                    "description": attrs.get("description", ""),
                    "sourceDocument": source_docs[0] if source_docs else "Unknown",
                    "sourceDocuments": source_docs,
                },
            }
        )

    edges = []
    for idx, (src, tgt, attrs) in enumerate(G.edges(data=True)):
        edges.append(
            {
                "id": attrs.get("id", f"edge_{idx}"),
                "source": src,
                "target": tgt,
                "label": attrs.get("label", "related_to"),
                "sourceDocument": attrs.get("sourceDocument", ""),
            }
        )

    return {"nodes": nodes, "edges": edges}


def load_networkx_graph() -> nx.DiGraph:
    """Load the persisted NetworkX DiGraph or rebuild it from SQLite."""
    if GRAPH_JSON_PATH.exists():
        try:
            raw = json.loads(GRAPH_JSON_PATH.read_text(encoding="utf-8"))
            G = nx.node_link_graph(raw, directed=True, edges="edges")
            if G.number_of_nodes() > 0 or not list_entities():
                return G
        except Exception:
            pass

    rebuild_networkx_graph()
    if GRAPH_JSON_PATH.exists():
        raw = json.loads(GRAPH_JSON_PATH.read_text(encoding="utf-8"))
        return nx.node_link_graph(raw, directed=True, edges="edges")
    return nx.DiGraph()


def get_knowledge_graph() -> dict:
    """Load the persisted NetworkX graph and format for React Flow."""
    return format_graph_for_react_flow(load_networkx_graph())


def find_relevant_graph_context(
    question: str,
    embedding_model=None,
    max_matches: int = 3,
) -> dict:
    """
    Stage 3 GraphRAG retrieval:
    1. Identify matching entities in the user's question (lexical + multilingual semantic match)
    2. Explore shortest paths & 1-hop relationships in NetworkX
    3. Return highlighted nodes/edges, triples, connected entities, and an explanation summary
    """
    G = load_networkx_graph()
    if G.number_of_nodes() == 0:
        return {
            "matchedNodeIds": [],
            "highlightedNodeIds": [],
            "highlightedEdgeIds": [],
            "triples": [],
            "connectedEntities": [],
            "explanation": "",
        }

    q_lower = question.strip().lower()
    q_tokens = {tok for tok in re.findall(r"[\w\u0900-\u097F]{3,}", q_lower)}

    scored_nodes = []
    all_nodes = list(G.nodes(data=True))

    # Semantic matching across languages (e.g., Hindi query -> English graph node)
    semantic_scores = {}
    if embedding_model is not None and all_nodes:
        node_texts = [
            f"{attrs.get('label', nid)}: {attrs.get('description', '')}"
            for nid, attrs in all_nodes
        ]
        q_vec = embedding_model.encode([question], normalize_embeddings=True)[0]
        n_vecs = embedding_model.encode(node_texts, normalize_embeddings=True)
        sims = np.dot(n_vecs, q_vec)
        for (nid, _), sim in zip(all_nodes, sims):
            semantic_scores[nid] = float(sim)

    for nid, attrs in all_nodes:
        label = attrs.get("label", "")
        label_lower = label.lower()
        score = semantic_scores.get(nid, 0.0)

        # Boost exact or token overlap matches
        if label_lower and label_lower in q_lower:
            score += 1.0
        else:
            label_tokens = {tok for tok in re.findall(r"[\w\u0900-\u097F]{3,}", label_lower)}
            overlap = len(q_tokens & label_tokens)
            if overlap > 0:
                score += 0.35 * overlap

        # Require either lexical overlap or meaningful multilingual cosine similarity
        if score >= 0.34:
            scored_nodes.append((score, nid))

    scored_nodes.sort(reverse=True)
    matched_ids = [nid for _, nid in scored_nodes[:max_matches]]

    if not matched_ids:
        return {
            "matchedNodeIds": [],
            "highlightedNodeIds": [],
            "highlightedEdgeIds": [],
            "triples": [],
            "connectedEntities": [],
            "explanation": "No specific knowledge graph entities matched this question directly; answered from vector document chunks.",
        }

    highlighted_nodes = set(matched_ids)
    highlighted_edges = set()
    triples = []
    seen_edge_keys = set()

    def _add_edge_record(u, v, attrs):
        edge_id = attrs.get("id", f"{u}->{v}")
        key = (u, v, attrs.get("label", "related_to"))
        if key in seen_edge_keys:
            return
        seen_edge_keys.add(key)
        highlighted_nodes.add(u)
        highlighted_nodes.add(v)
        highlighted_edges.add(edge_id)
        triples.append(
            {
                "source": G.nodes[u].get("label", u),
                "sourceId": u,
                "relationship": attrs.get("label", "related_to"),
                "target": G.nodes[v].get("label", v),
                "targetId": v,
                "edgeId": edge_id,
                "sourceDocument": attrs.get("sourceDocument", ""),
            }
        )

    # Explore shortest paths between pairs of matched entities
    undirected = G.to_undirected()
    if len(matched_ids) >= 2:
        for i in range(len(matched_ids)):
            for j in range(i + 1, len(matched_ids)):
                src_id, dst_id = matched_ids[i], matched_ids[j]
                try:
                    path = nx.shortest_path(undirected, src_id, dst_id)
                    if len(path) <= 4:
                        for idx in range(len(path) - 1):
                            a, b = path[idx], path[idx + 1]
                            if G.has_edge(a, b):
                                _add_edge_record(a, b, G.edges[a, b])
                            elif G.has_edge(b, a):
                                _add_edge_record(b, a, G.edges[b, a])
                except nx.NetworkXNoPath:
                    continue

    # Also include 1-hop neighbors of matched entities (capped for clarity)
    for nid in matched_ids:
        for u, v, attrs in list(G.out_edges(nid, data=True))[:4]:
            _add_edge_record(u, v, attrs)
        for u, v, attrs in list(G.in_edges(nid, data=True))[:4]:
            _add_edge_record(u, v, attrs)

    connected_entities = []
    for nid in highlighted_nodes:
        attrs = G.nodes[nid]
        connected_entities.append(
            {
                "id": nid,
                "name": attrs.get("label", nid),
                "category": attrs.get("category", "Concept"),
                "isMatched": nid in matched_ids,
                "sourceDocuments": attrs.get("sourceDocuments", []),
            }
        )

    matched_names = ", ".join(G.nodes[nid].get("label", nid) for nid in matched_ids)
    explanation = (
        f"Matched {len(matched_ids)} entity node(s) ({matched_names}) and explored "
        f"{len(triples)} relationship(s) across {len(connected_entities)} connected graph entities."
    )

    return {
        "matchedNodeIds": matched_ids,
        "highlightedNodeIds": list(highlighted_nodes),
        "highlightedEdgeIds": list(highlighted_edges),
        "triples": triples[:10],
        "connectedEntities": connected_entities,
        "explanation": explanation,
    }

/**
 * TEMPORARY SAMPLE DATA FOR UI PREVIEW ONLY
 * -----------------------------------------
 * This file contains static mock data so all five pages can be previewed
 * before connecting the Python / GraphRAG backend.
 * Replace calls to this data in `src/services/api.js` when the backend is ready.
 */

export const SAMPLE_DOCUMENTS = [
  {
    id: 'doc-1',
    name: 'indian_constitution_summary.pdf',
    size: '1.8 MB',
    uploadDate: '2026-12-01',
    status: 'Indexed',
    language: 'English',
    entitiesCount: 24,
  },
  {
    id: 'doc-2',
    name: 'bhartiya_samvidhan_notes_hi.pdf',
    size: '2.1 MB',
    uploadDate: '2026-12-02',
    status: 'Indexed',
    language: 'Hindi',
    entitiesCount: 19,
  },
  {
    id: 'doc-3',
    name: 'climate_policy_report_2025.pdf',
    size: '940 KB',
    uploadDate: '2026-12-03',
    status: 'Indexed',
    language: 'English',
    entitiesCount: 15,
  },
  {
    id: 'doc-4',
    name: 'nlp_research_notes.txt',
    size: '64 KB',
    uploadDate: '2026-12-04',
    status: 'Processing',
    language: 'English',
    entitiesCount: 0,
  },
  {
    id: 'doc-5',
    name: 'renewable_energy_hindi.txt',
    size: '112 KB',
    uploadDate: '2026-12-05',
    status: 'Indexed',
    language: 'Hindi',
    entitiesCount: 11,
  },
];

export const SAMPLE_RECENT_QUESTIONS = [
  {
    id: 'q-1',
    question: 'What are the key fundamental rights mentioned in the constitution summary?',
    language: 'English',
    timestamp: '2 hours ago',
  },
  {
    id: 'q-2',
    question: 'भारतीय संविधान में मौलिक अधिकार क्या हैं?',
    language: 'Hindi',
    timestamp: 'Yesterday',
  },
  {
    id: 'q-3',
    question: 'How does the 2025 climate policy relate to renewable energy targets?',
    language: 'English',
    timestamp: '2 days ago',
  },
];

export const EXAMPLE_QUESTIONS = {
  English: [
    'What are the main themes across my uploaded documents?',
    'How are Fundamental Rights connected to Directive Principles?',
    'Summarize the renewable energy goals from the climate report.',
  ],
  Hindi: [
    'अपलोड किए गए दस्तावेज़ों में मुख्य विषय क्या हैं?',
    'मौलिक अधिकार और नीति निदेशक तत्व कैसे जुड़े हैं?',
    'जलवायु नीति रिपोर्ट में नवीकरणीय ऊर्जा के लक्ष्य क्या हैं?',
  ],
};

/**
 * Sample conversation preview (used only when the user explicitly clicks
 * "Load sample preview" to inspect the chat UI with citations).
 */
export const SAMPLE_PREVIEW_MESSAGES = [
  {
    id: 'm-1',
    role: 'user',
    language: 'English',
    text: 'How are Fundamental Rights connected to the Constitution summary?',
    timestamp: '10:14 AM',
  },
  {
    id: 'm-2',
    role: 'assistant',
    language: 'English',
    text: 'Based on the indexed knowledge graph, Fundamental Rights (Part III) are defined in the Indian Constitution Summary and cross-referenced in the Hindi notes (मौलिक अधिकार). They establish enforceable civil liberties for citizens and are balanced alongside the Directive Principles of State Policy.',
    sources: [
      {
        document: 'indian_constitution_summary.pdf',
        snippet: 'Part III (Articles 12–35) guarantees six Fundamental Rights.',
      },
      {
        document: 'bhartiya_samvidhan_notes_hi.pdf',
        snippet: 'भाग 3 नागरिकों को मौलिक अधिकार प्रदान करता है।',
      },
    ],
    timestamp: '10:14 AM',
    isSample: true,
  },
];

/**
 * Entity categories and dark-theme palette for React Flow nodes.
 */
export const ENTITY_CATEGORIES = {
  Concept: {
    bg: '#19223B',
    border: '#3B4978',
    badgeBg: 'rgba(129, 140, 248, 0.14)',
    badgeText: '#A5B4FC',
    dot: '#818CF8',
  },
  Document: {
    bg: '#122726',
    border: '#225447',
    badgeBg: 'rgba(52, 211, 153, 0.14)',
    badgeText: '#6EE7B7',
    dot: '#34D399',
  },
  Organization: {
    bg: '#2A1F18',
    border: '#634229',
    badgeBg: 'rgba(251, 191, 36, 0.14)',
    badgeText: '#FCD34D',
    dot: '#FBBF24',
  },
  Location: {
    bg: '#122436',
    border: '#264D73',
    badgeBg: 'rgba(56, 189, 248, 0.14)',
    badgeText: '#7DD3FC',
    dot: '#38BDF8',
  },
  Policy: {
    bg: '#221B35',
    border: '#4D3A75',
    badgeBg: 'rgba(192, 132, 252, 0.14)',
    badgeText: '#D8B4FE',
    dot: '#C084FC',
  },
  Person: {
    bg: '#281E2B',
    border: '#633D6E',
    badgeBg: 'rgba(244, 114, 182, 0.14)',
    badgeText: '#F9A8D4',
    dot: '#F472B6',
  },
  Technology: {
    bg: '#15252E',
    border: '#2B5368',
    badgeBg: 'rgba(45, 212, 191, 0.14)',
    badgeText: '#5EEAD4',
    dot: '#2DD4BF',
  },
};

export const SAMPLE_GRAPH_NODES = [
  {
    id: 'n-1',
    position: { x: 260, y: 40 },
    data: {
      label: 'Indian Constitution',
      category: 'Document',
      description:
        'Supreme legal framework of India, indexed across both English summary and Hindi study notes.',
      sourceDocument: 'indian_constitution_summary.pdf',
    },
  },
  {
    id: 'n-2',
    position: { x: 60, y: 180 },
    data: {
      label: 'Fundamental Rights',
      category: 'Concept',
      description:
        'Basic human freedoms guaranteed under Part III (Articles 12–35), also indexed as मौलिक अधिकार.',
      sourceDocument: 'bhartiya_samvidhan_notes_hi.pdf',
    },
  },
  {
    id: 'n-3',
    position: { x: 460, y: 180 },
    data: {
      label: 'Directive Principles',
      category: 'Concept',
      description:
        'Guidelines for the state to frame social and economic policies under Part IV of the Constitution.',
      sourceDocument: 'indian_constitution_summary.pdf',
    },
  },
  {
    id: 'n-4',
    position: { x: 260, y: 310 },
    data: {
      label: 'Supreme Court of India',
      category: 'Organization',
      description:
        'Highest judicial authority responsible for interpreting constitutional rights and reviewing legislation.',
      sourceDocument: 'indian_constitution_summary.pdf',
    },
  },
  {
    id: 'n-5',
    position: { x: 680, y: 80 },
    data: {
      label: 'National Climate Policy 2025',
      category: 'Policy',
      description:
        'Policy framework outlining emission reductions, adaptation milestones, and clean energy transitions.',
      sourceDocument: 'climate_policy_report_2025.pdf',
    },
  },
  {
    id: 'n-6',
    position: { x: 680, y: 260 },
    data: {
      label: 'Renewable Energy Targets',
      category: 'Concept',
      description:
        'Solar and wind capacity expansion goals discussed across English and Hindi energy documents.',
      sourceDocument: 'renewable_energy_hindi.txt',
    },
  },
  {
    id: 'n-7',
    position: { x: 480, y: 370 },
    data: {
      label: 'New Delhi',
      category: 'Location',
      description:
        'Capital city where key legislative institutions and national policy bodies are headquartered.',
      sourceDocument: 'climate_policy_report_2025.pdf',
    },
  },
  {
    id: 'n-8',
    position: { x: 60, y: 360 },
    data: {
      label: 'Multilingual Embeddings',
      category: 'Concept',
      description:
        'Cross-lingual vector representations aligning English and Hindi entities inside GraphMind.',
      sourceDocument: 'nlp_research_notes.txt',
    },
  },
];

export const SAMPLE_GRAPH_EDGES = [
  { id: 'e-1', source: 'n-1', target: 'n-2', label: 'defines' },
  { id: 'e-2', source: 'n-1', target: 'n-3', label: 'includes' },
  { id: 'e-3', source: 'n-2', target: 'n-3', label: 'balances' },
  { id: 'e-4', source: 'n-4', target: 'n-2', label: 'protects' },
  { id: 'e-5', source: 'n-4', target: 'n-1', label: 'interprets' },
  { id: 'e-6', source: 'n-5', target: 'n-6', label: 'sets_target' },
  { id: 'e-7', source: 'n-3', target: 'n-5', label: 'guides' },
  { id: 'e-8', source: 'n-4', target: 'n-7', label: 'located_in' },
  { id: 'e-9', source: 'n-5', target: 'n-7', label: 'enacted_in' },
  { id: 'e-10', source: 'n-8', target: 'n-2', label: 'links_hi_en' },
];


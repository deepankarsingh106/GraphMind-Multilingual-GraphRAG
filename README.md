# GraphMind – Multilingual GraphRAG Knowledge Discovery System

**GraphMind** is an AI-powered knowledge discovery application that combines Retrieval-Augmented Generation (RAG), vector search, and knowledge graphs to help users explore information from their documents.

It enables users to upload documents, ask natural-language questions, retrieve relevant information, and explore connections between entities through an interactive knowledge graph. It also supports multilingual queries across English and Hindi content.

---

## ✨Features

- **Document Management:** Upload and manage PDF and TXT documents.
- **AI-Powered Assistant:** Ask questions and receive context-aware responses based on uploaded documents.
- **Semantic Search:** Generate multilingual embeddings and retrieve relevant document chunks using FAISS.
- **Knowledge Graph Generation:** Extract entities and relationships to construct an interconnected knowledge graph.
- **Interactive Graph Explorer:** Visualize entities and their relationships through an interactive graph interface.
- **Multilingual Support:** Work with English and Hindi documents and queries.
- **Graph-Based Retrieval:** Combine vector search and graph context to improve information discovery.
- **Source References:** Identify the documents used to generate AI responses.

---

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, Tailwind CSS |
| Backend | Python, FastAPI |
| AI Integration | Google Gemini API |
| Embeddings | Sentence Transformers |
| Vector Search | FAISS |
| Knowledge Graph | NetworkX |
| Database | SQLite |
| Graph Visualization | React Flow |
| Document Processing | PyPDF |
| Version Control | Git, GitHub |

---

## System Architecture

```text
                 USER
                  |
                  v
          REACT FRONTEND
                  |
                  v
           FASTAPI BACKEND
                  |
          DOCUMENT PROCESSING
                  |
          +-------+-------+
          |               |
          v               v
    TEXT CHUNKING    ENTITY EXTRACTION
          |               |
          v               v
    EMBEDDINGS       KNOWLEDGE GRAPH
          |               |
          v               v
        FAISS          NETWORKX
          |               |
          +-------+-------+
                  |
                  v
          HYBRID RETRIEVAL
          (VECTOR + GRAPH)
                  |
                  v
            GEMINI API
                  |
                  v
          CONTEXTUAL ANSWER
                  |
                  v
              USER
```

---

## 📂Project Structure & Layouts

GraphMind follows a modular architecture that separates frontend components, backend services, and application logic. Each file has a specific responsibility, making the project easier to understand, maintain, and extend.

- **`backend/`**: Contains the FastAPI backend, database operations, document retrieval pipeline, and knowledge graph construction logic.
- **`src/components/`**: Contains reusable React components for chat, document management, graph visualization, navigation, and UI elements.
- **`src/pages/`**: Contains the main application pages, including Dashboard, AI Assistant, Documents, Knowledge Graph, and Settings.
- **`src/services/`**: Handles communication between the frontend and backend through API services.
- **`src/data/`**: Contains sample data used by the frontend.
- **`README.md`**: Provides project documentation, installation instructions, and usage information.

This modular structure improves code organization, maintainability, and scalability while keeping the frontend and backend responsibilities clearly separated.

```text
GraphMind/
├── backend/
│   ├── .env.example
│   ├── database.py
│   ├── graph_builder.py
│   ├── main.py
│   ├── rag_pipeline.py
│   └── requirements.txt
│
├── src/
│   ├── components/
│   │   ├── ChatInput.jsx
│   │   ├── ChatMessage.jsx
│   │   ├── DocumentList.jsx
│   │   ├── GraphCanvas.jsx
│   │   ├── Navbar.jsx
│   │   ├── NodeDetails.jsx
│   │   ├── Sidebar.jsx
│   │   └── StatCard.jsx
│   │
│   ├── data/
│   │   └── sampleData.js
│   │
│   ├── pages/
│   │   ├── AssistantPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── DocumentsPage.jsx
│   │   ├── KnowledgeGraphPage.jsx
│   │   └── SettingsPage.jsx
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Python 3.10 or later
- Node.js and npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/deepankarsingh106/GraphMind-Multilingual-GraphRAG.git

cd GraphMind-Multilingual-GraphRAG
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

Add your Gemini API key:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder with your own API key.

**Important:** Never commit your `.env` file or expose your API key publicly.

### 4. Start the Backend

From the backend directory, run:

```bash
uvicorn main:app --reload
```

The FastAPI backend will start on:

```text
http://127.0.0.1:8000
```

### 5. Frontend Setup

Open a second terminal and navigate to the project root:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite, usually:

```text
http://localhost:5173
```

---

## How It Works

1. **Document Upload:** Users upload PDF or TXT documents through the web interface.
2. **Text Extraction:** The backend extracts text and divides it into smaller chunks.
3. **Vector Embeddings:** Sentence Transformers generate semantic embeddings for document chunks.
4. **Vector Indexing:** FAISS stores and retrieves relevant document chunks.
5. **Knowledge Graph Construction:** Entities and their relationships are extracted and organized using NetworkX.
6. **Question Processing:** User questions are processed through the retrieval pipeline.
7. **Contextual Generation:** Relevant vector and graph context is used with Gemini to generate responses.
8. **Knowledge Exploration:** Users can explore connected entities and relationships through the graph interface.

---

## Future Improvements

- Improved entity extraction and relationship accuracy.
- Advanced graph-based retrieval and ranking.
- Support for additional languages.
- Enhanced document processing and file format support.
- Improved evaluation of retrieval quality and answer accuracy.

---

## Security

- API keys are managed through environment variables.
- Environment files are excluded from version control.
- Local database and uploaded document storage are excluded from Git.

---

## Author

**Deepankar Singh**

Computer Science and Engineering Undergraduate  
Malaviya National Institute of Technology (MNIT), Jaipur

- GitHub: [deepankarsingh106](https://github.com/deepankarsingh106)

---

⭐ If you find this project interesting, consider giving the repository a star!

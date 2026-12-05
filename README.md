# 🧠 GraphMind
### Multilingual GraphRAG – Intelligent Knowledge Discovery System

**GraphMind** is an AI-powered knowledge discovery system that helps users understand, search, and explore information across multiple documents.

It combines Retrieval-Augmented Generation (RAG), vector search, knowledge graphs, and multilingual question answering to provide context-aware answers and discover meaningful relationships between information.

The goal is to make document exploration more intelligent by combining traditional semantic retrieval with graph-based knowledge discovery.

---

## 🚀 Key Features

### 📄 1. Document Intelligence
- Upload PDF and TXT documents.
- Extract text from uploaded documents.
- Split documents into smaller chunks.
- Generate semantic embeddings.
- Retrieve relevant information using FAISS.

### 🤖 2. AI-Powered Assistant
- Ask natural-language questions about documents.
- Generate context-aware answers using Google Gemini.
- Retrieve relevant document passages.
- Display source references for answers.

### 🕸️ 3. Knowledge Graph Explorer
- Extract entities from documents.
- Identify relationships between entities.
- Construct knowledge graphs using NetworkX.
- Visualize relationships interactively using React Flow.
- Explore connected entities and their source documents.

### 🌐 4. Multilingual GraphRAG
- Support English and Hindi queries.
- Enable cross-language document retrieval.
- Combine vector search with graph-based retrieval.
- Generate multilingual, context-aware answers.
- Highlight relevant relationships in the knowledge graph.

*Note: Features are subject to implementation status. Refer to the development roadmap below for progress.*

---

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Backend | Python |
| API Framework | FastAPI |
| Large Language Model | Google Gemini API |
| Embedding Model | Sentence Transformers |
| Vector Search | FAISS |
| Knowledge Graph | NetworkX |
| Graph Visualization | React Flow |
| Database | SQLite |
| PDF Processing | PyPDF |
| Icons | Lucide React |

---

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
             REACT FRONTEND
                   |
                   v
               FASTAPI
                   |
          +--------+--------+
          |                 |
          v                 v
    DOCUMENT UPLOAD     AI ASSISTANT
          |                 |
          v                 v
     TEXT EXTRACTION   QUERY PROCESSING
          |                 |
          v                 v
     TEXT CHUNKING     QUERY EMBEDDING
          |                 |
          v                 v
     EMBEDDINGS        FAISS SEARCH
          |                 |
          v                 |
     VECTOR STORE           |
          |                 |
          +--------+--------+
                   |
                   v
             KNOWLEDGE GRAPH
                   |
                   v
          GRAPH-BASED RETRIEVAL
                   |
                   v
          CONTEXT GENERATION
                   |
                   v
              GEMINI API
                   |
                   v
             FINAL ANSWER
                   |
                   v
                 USER
```

*This represents the intended high-level architecture. Individual processing paths may differ in the current implementation.*

---

## 📁 Project Structure

```text
GraphMind-Multilingual-GraphRAG/
│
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

## ⚙️ Installation and Setup

Follow these instructions to run GraphMind locally.

### Prerequisites

Make sure you have installed:

- Python 3.10+
- Node.js
- npm
- Git
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/deepankarsingh106/GraphMind-Multilingual-GraphRAG.git
```

Navigate to the project directory:

```bash
cd GraphMind-Multilingual-GraphRAG
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell:**

```powershell
.venv\Scripts\Activate.ps1
```

**Linux/macOS:**

```bash
source .venv/bin/activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

Create a `.env` file inside the backend directory.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux/macOS:**

```bash
cp .env.example .env
```

Add your Gemini API key and other required configuration to the `.env` file.

Use the exact environment variable names expected by your backend code.

Example:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

**Important:** Never upload your actual API key or `.env` file to GitHub.

### 4. Start the Backend

From the backend directory, execute:

```bash
uvicorn main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

### 5. Frontend Setup

Open a new terminal in the project root.

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Keep both frontend and backend servers running while using the application.

---

## 🔄 Development Roadmap

GraphMind is being developed in three major stages.

### Stage 1 – Document Intelligence and Basic RAG

- [ ] PDF and TXT document upload.
- [ ] Text extraction.
- [ ] Document chunking.
- [ ] Semantic embedding generation.
- [ ] FAISS vector indexing.
- [ ] Semantic document retrieval.
- [ ] Gemini-powered question answering.
- [ ] Source document references.

### Stage 2 – Knowledge Graph Explorer

- [ ] Entity extraction.
- [ ] Relationship extraction.
- [ ] Knowledge graph construction using NetworkX.
- [ ] Interactive graph visualization.
- [ ] Entity search and filtering.
- [ ] Connected entity exploration.
- [ ] Source document mapping.

### Stage 3 – Multilingual GraphRAG

- [ ] English and Hindi query support.
- [ ] Multilingual embedding model integration.
- [ ] Cross-language document retrieval.
- [ ] Query entity identification.
- [ ] Graph-based retrieval.
- [ ] Combined vector and graph retrieval.
- [ ] Context-aware answer generation.
- [ ] Relationship path highlighting.

### Final Phase – Testing and Deployment

- [ ] End-to-end application testing.
- [ ] Backend API testing.
- [ ] Frontend responsiveness.
- [ ] Error handling and validation.
- [ ] Security review.
- [ ] Performance improvements.
- [ ] Production deployment.

---

## 🔐 Security Considerations

- Store API keys in environment variables.
- Never commit `.env` files.
- Keep `.env.example` free of real credentials.
- Do not expose Gemini API keys in frontend code.
- Exclude virtual environments and `node_modules` from Git.
- Validate uploaded files before processing.
- Handle uploaded documents securely.

---

## 🔮 Future Enhancements

Potential future improvements include:

- Support for additional languages.
- Improved entity and relationship extraction.
- Advanced knowledge graph exploration.
- Better document search and filtering.
- User authentication.
- Document management and sharing.
- Cloud deployment.
- Improved retrieval accuracy and response quality.

---

## 👨‍💻 Author

**Deepankar Singh**

GitHub: [@deepankarsingh106](https://github.com/deepankarsingh106)

---

## 📄 License

A license has not yet been selected for this project.

A suitable open-source license can be added when the repository is ready for public reuse and distribution.

---

## ⭐ Support

If you find GraphMind interesting, consider giving the repository a star!

Your feedback and suggestions are welcome.

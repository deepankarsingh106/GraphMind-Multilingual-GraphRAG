import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import DocumentsPage from './pages/DocumentsPage';
import AssistantPage from './pages/AssistantPage';
import KnowledgeGraphPage from './pages/KnowledgeGraphPage';
import SettingsPage from './pages/SettingsPage';
import {
  fetchHealth,
  fetchDashboardStats,
  fetchDocuments,
  uploadDocument,
  deleteDocument,
  fetchChatHistory,
  clearChatHistory,
  askQuestion,
  fetchKnowledgeGraph,
  rebuildKnowledgeGraph,
} from './services/api';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  documents: 'Documents',
  assistant: 'AI Assistant',
  graph: 'Knowledge Graph',
  settings: 'Settings',
};

const EMPTY_STATS = {
  total_documents: 0,
  total_chunks: 0,
  total_entities: 0,
  total_relationships: 0,
  questions_asked: 0,
  recent_questions: [],
};

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Global search state (shared with Documents & Knowledge Graph)
  const [searchQuery, setSearchQuery] = useState('');

  // Backend status
  const [backendStatus, setBackendStatus] = useState({
    connected: false,
    geminiConfigured: false,
    indexedVectors: 0,
  });

  // Real Stage 1 state from SQLite + FAISS backend
  const [documents, setDocuments] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(EMPTY_STATS);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  // Real Stage 2 & 3 Knowledge Graph state from NetworkX + SQLite
  const [graphNodes, setGraphNodes] = useState([]);
  const [graphEdges, setGraphEdges] = useState([]);
  const [highlightedGraphPath, setHighlightedGraphPath] = useState(null);
  const [isRebuildingGraph, setIsRebuildingGraph] = useState(false);

  // AI Assistant state
  const [language, setLanguage] = useState('English');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isAssistantLoading, setIsAssistantLoading] = useState(false);
  const [assistantError, setAssistantError] = useState('');

  const refreshBackendData = useCallback(async () => {
    try {
      const [health, stats, docs, history, graph] = await Promise.all([
        fetchHealth(),
        fetchDashboardStats(),
        fetchDocuments(),
        fetchChatHistory(),
        fetchKnowledgeGraph(),
      ]);

      setBackendStatus({
        connected: health.status === 'ok',
        geminiConfigured: Boolean(health.gemini_configured),
        indexedVectors: health.indexed_vectors || 0,
      });
      setDashboardStats(stats);
      setDocuments(docs);
      setChatMessages(history);
      setGraphNodes(graph.nodes || []);
      setGraphEdges(graph.edges || []);
    } catch {
      setBackendStatus({
        connected: false,
        geminiConfigured: false,
        indexedVectors: 0,
      });
    }
  }, []);

  useEffect(() => {
    refreshBackendData();
  }, [refreshBackendData]);

  const handleUploadFiles = async (files) => {
    setIsUploading(true);
    setUploadError('');
    try {
      for (const file of files) {
        await uploadDocument(file);
      }
      await refreshBackendData();
    } catch (err) {
      setUploadError(err.message || 'Failed to upload document.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    setUploadError('');
    try {
      await deleteDocument(docId);
      await refreshBackendData();
    } catch (err) {
      setUploadError(err.message || 'Failed to delete document.');
    }
  };

  const handleSendMessage = async (textToSend, overrideLanguage) => {
    const trimmed = (textToSend || '').trim();
    if (!trimmed || isAssistantLoading) return;

    const activeLang = overrideLanguage || language;
    const optimisticUserMsg = {
      id: `temp-${Date.now()}`,
      role: 'user',
      language: activeLang,
      text: trimmed,
      sources: [],
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setAssistantError('');
    setChatMessages((prev) => [...prev, optimisticUserMsg]);
    setChatInput('');
    setIsAssistantLoading(true);

    try {
      const result = await askQuestion({
        question: trimmed,
        language: activeLang,
      });

      setChatMessages((prev) => [
        ...prev.filter((m) => m.id !== optimisticUserMsg.id),
        result.userMessage,
        result.assistantMessage,
      ]);

      if (result.assistantMessage?.graphContext?.highlightedNodeIds?.length > 0) {
        setHighlightedGraphPath(result.assistantMessage.graphContext);
      }

      await refreshBackendData();
    } catch (err) {
      setChatMessages((prev) =>
        prev.filter((m) => m.id !== optimisticUserMsg.id)
      );
      setAssistantError(
        err.message || 'Failed to get response from backend.'
      );
    } finally {
      setIsAssistantLoading(false);
    }
  };

  const handleClearChat = async () => {
    setAssistantError('');
    try {
      await clearChatHistory();
      setChatMessages([]);
      setHighlightedGraphPath(null);
      await refreshBackendData();
    } catch (err) {
      setAssistantError(err.message || 'Failed to clear chat history.');
    }
  };

  const handleInspectGraphPath = (graphContext) => {
    setHighlightedGraphPath(graphContext);
    setActivePage('graph');
  };

  const handleRebuildGraph = async () => {
    setIsRebuildingGraph(true);
    try {
      const graph = await rebuildKnowledgeGraph();
      setGraphNodes(graph.nodes || []);
      setGraphEdges(graph.edges || []);
      await refreshBackendData();
    } finally {
      setIsRebuildingGraph(false);
    }
  };

  const handleAskFromDashboard = (question, questionLanguage) => {
    if (questionLanguage) {
      setLanguage(questionLanguage);
    }
    setActivePage('assistant');
    handleSendMessage(question, questionLanguage || language);
  };

  const handleNavbarSearchSubmit = (query) => {
    const q = query.trim().toLowerCase();
    if (!q) return;

    if (activePage === 'documents' || activePage === 'graph') {
      return;
    }

    const matchesGraph = graphNodes.some((node) =>
      node.data.label.toLowerCase().includes(q)
    );
    setActivePage(matchesGraph ? 'graph' : 'documents');
  };

  return (
    <div className="min-h-screen bg-[#0B1120] text-[#F1F5F9]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        backendStatus={backendStatus}
      />

      {/* Main layout shifted right on desktop for fixed sidebar */}
      <div className="lg:pl-60 flex min-h-screen flex-col">
        <Navbar
          title={PAGE_TITLES[activePage]}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSearchSubmit={handleNavbarSearchSubmit}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            {activePage === 'dashboard' && (
              <DashboardPage
                documents={documents}
                stats={dashboardStats}
                graphNodes={graphNodes}
                graphEdges={graphEdges}
                onNavigate={setActivePage}
                onAskFromDashboard={handleAskFromDashboard}
              />
            )}

            {activePage === 'documents' && (
              <DocumentsPage
                documents={documents}
                onUploadFiles={handleUploadFiles}
                onDeleteDocument={handleDeleteDocument}
                isUploading={isUploading}
                uploadError={uploadError}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
              />
            )}

            {activePage === 'assistant' && (
              <AssistantPage
                messages={chatMessages}
                inputValue={chatInput}
                onInputChange={setChatInput}
                language={language}
                onLanguageChange={setLanguage}
                isLoading={isAssistantLoading}
                errorMessage={assistantError}
                onSendMessage={handleSendMessage}
                onClearChat={handleClearChat}
                onInspectGraphPath={handleInspectGraphPath}
              />
            )}

            {activePage === 'graph' && (
              <KnowledgeGraphPage
                nodes={graphNodes}
                edges={graphEdges}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onRebuildGraph={handleRebuildGraph}
                isRebuilding={isRebuildingGraph}
                hasDocuments={documents.length > 0}
                highlightedPath={highlightedGraphPath}
                onClearHighlightedPath={() => setHighlightedGraphPath(null)}
              />
            )}

            {activePage === 'settings' && (
              <SettingsPage
                defaultLanguage={language}
                onDefaultLanguageChange={setLanguage}
                backendStatus={backendStatus}
                onRefreshConnection={refreshBackendData}
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

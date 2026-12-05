/**
 * API SERVICE LAYER (Stage 1 FastAPI Integration)
 * -----------------------------------------------
 * Connects the GraphMind React frontend to the FastAPI + FAISS + SQLite + Gemini backend.
 */

const DEFAULT_API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

export function getApiBaseUrl() {
  return localStorage.getItem('graphmind_api_url') || DEFAULT_API_BASE_URL;
}

export function setApiBaseUrl(url) {
  const cleaned = url.trim().replace(/\/+$/, '');
  localStorage.setItem('graphmind_api_url', cleaned);
  return cleaned;
}

async function requestJson(path, options = {}) {
  const response = await fetch(`${getApiBaseUrl()}${path}`, options);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data?.detail || `Request failed with status ${response.status}`;
    throw new Error(message);
  }
  return data;
}

export async function fetchHealth() {
  return requestJson('/health');
}

export async function fetchDashboardStats() {
  return requestJson('/dashboard/stats');
}

export async function fetchDocuments() {
  const data = await requestJson('/documents');
  return data.documents || [];
}

export async function uploadDocument(file) {
  const formData = new FormData();
  formData.append('file', file);

  return requestJson('/documents/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function deleteDocument(docId) {
  return requestJson(`/documents/${encodeURIComponent(docId)}`, {
    method: 'DELETE',
  });
}

export async function fetchChatHistory() {
  const data = await requestJson('/assistant/history');
  return data.messages || [];
}

export async function clearChatHistory() {
  return requestJson('/assistant/history', {
    method: 'DELETE',
  });
}

export async function askQuestion({ question, language = 'English' }) {
  return requestJson('/assistant/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, language }),
  });
}

export async function fetchKnowledgeGraph() {
  return requestJson('/graph');
}

export async function rebuildKnowledgeGraph() {
  return requestJson('/graph/rebuild', {
    method: 'POST',
  });
}

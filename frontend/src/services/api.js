
const API_URL = "https://marketai-kwq2.onrender.com";

// ==========================================
// COMMON API HELPER
// ==========================================

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || `API request failed: ${response.status}`
    );
  }

  return data;
}

// ==========================================
// AI CONTENT GENERATION - GROQ
// ==========================================

export async function generateAIContent(prompt) {
  return apiRequest("/api/generate", {
    method: "POST",
    body: JSON.stringify({ prompt }),
  });
}

// ==========================================
// LEADS
// ==========================================

export async function getLeads() {
  return apiRequest("/api/leads");
}

export async function addLead(lead) {
  return apiRequest("/api/leads", {
    method: "POST",
    body: JSON.stringify(lead),
  });
}

export async function updateLead(id, status) {
  return apiRequest(`/api/leads/${id}`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });
}

export async function deleteLead(id) {
  return apiRequest(`/api/leads/${id}`, {
    method: "DELETE",
  });
}

// ==========================================
// SALES PITCHES
// ==========================================

export async function getSalesPitches() {
  return apiRequest("/api/sales-pitches");
}

export async function saveSalesPitch(pitchData) {
  return apiRequest("/api/sales-pitches", {
    method: "POST",
    body: JSON.stringify(pitchData),
  });
}

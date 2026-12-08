
const API_URL = "https://marketai-kwq2.onrender.com";

// LEADS
export async function getLeads() {
  const response = await fetch(`${API_URL}/api/leads`);
  if (!response.ok) throw new Error("Failed to fetch leads");
  return response.json();
}

export async function addLead(lead) {
  const response = await fetch(`${API_URL}/api/leads`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lead),
  });

  if (!response.ok) throw new Error("Failed to add lead");
  return response.json();
}

export async function updateLead(id, status) {
  const response = await fetch(`${API_URL}/api/leads/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) throw new Error("Failed to update lead");
  return response.json();
}

export async function deleteLead(id) {
  const response = await fetch(`${API_URL}/api/leads/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) throw new Error("Failed to delete lead");
  return response.json();
}

// SALES PITCHES
export async function getSalesPitches() {
  const response = await fetch(`${API_URL}/api/sales-pitches`);

  if (!response.ok) {
    throw new Error("Failed to fetch sales pitches");
  }

  return response.json();
}

export async function saveSalesPitch(pitchData) {
  const response = await fetch(`${API_URL}/api/sales-pitches`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(pitchData),
  });

  if (!response.ok) {
    throw new Error("Failed to save sales pitch");
  }

  return response.json();
}

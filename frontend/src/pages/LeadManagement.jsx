
import { useEffect, useState } from "react";
import {
  Search,
  Plus,
  Trash2,
  Users,
  RefreshCw,
} from "lucide-react";

import {
  getLeads,
  addLead,
  updateLead,
  deleteLead,
} from "../services/api";

export default function LeadManagement() {
  const [leads, setLeads] = useState([]);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [source, setSource] = useState("Website");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const inputStyle =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-black placeholder:text-gray-500 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500";

  async function loadLeads() {
    try {
      setError("");
      const data = await getLeads();
      setLeads(data);
    } catch {
      setError("Unable to connect to backend. Check whether it is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

  async function handleAddLead(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      setError("Please enter both name and email.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await addLead({
        name: name.trim(),
        email: email.trim(),
        source,
        status: "New",
      });

      setName("");
      setEmail("");
      setSource("Website");

      await loadLeads();
    } catch {
      setError("Could not add lead. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(id, status) {
    try {
      await updateLead(id, status);
      await loadLeads();
    } catch {
      setError("Could not update lead status.");
    }
  }

  async function handleDelete(id) {
    try {
      await deleteLead(id);
      await loadLeads();
    } catch {
      setError("Could not delete lead.");
    }
  }

  const filteredLeads = leads.filter((lead) =>
    `${lead.name} ${lead.email} ${lead.source} ${lead.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const statusStyle = (status) => {
    if (status === "Converted") return "bg-green-100 text-green-700";
    if (status === "Contacted") return "bg-blue-100 text-blue-700";
    return "bg-yellow-100 text-yellow-700";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Lead Management
        </h1>
        <p className="mt-1 text-gray-500">
          Manage and track your potential customers.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-1">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-gray-800">
            <Plus size={19} />
            Add New Lead
          </h2>

          <form onSubmit={handleAddLead} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm text-gray-600">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter name"
                className={inputStyle}
                style={{ color: "#000000", WebkitTextFillColor: "#000000" }}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email"
                className={inputStyle}
                style={{ color: "#000000", WebkitTextFillColor: "#000000" }}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm text-gray-600">
                Lead Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value)}
                className={inputStyle}
                style={{ color: "#000000", WebkitTextFillColor: "#000000" }}
              >
                <option>Website</option>
                <option>Social Media</option>
                <option>Email Marketing</option>
                <option>Referral</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Plus size={18} />
              {saving ? "Adding..." : "Add Lead"}
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 font-semibold text-gray-800">
                <Users size={19} />
                All Leads
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {leads.length} leads stored in database
              </p>
            </div>

            <button
              onClick={loadLeads}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50"
              title="Refresh leads"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads..."
              className={`${inputStyle} pl-10 pr-3`}
              style={{ color: "#000000", WebkitTextFillColor: "#000000" }}
            />
          </div>

          {loading ? (
            <p className="py-10 text-center text-gray-500">
              Loading leads...
            </p>
          ) : filteredLeads.length === 0 ? (
            <p className="py-10 text-center text-gray-500">
              No leads found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500">
                    <th className="px-3 py-3 font-medium">Name</th>
                    <th className="px-3 py-3 font-medium">Source</th>
                    <th className="px-3 py-3 font-medium">Status</th>
                    <th className="px-3 py-3 font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredLeads.map((lead) => (
                    <tr key={lead.id} className="border-b border-gray-100">
                      <td className="px-3 py-4">
                        <p className="font-medium text-gray-800">
                          {lead.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {lead.email}
                        </p>
                      </td>

                      <td className="px-3 py-4 text-gray-600">
                        {lead.source}
                      </td>

                      <td className="px-3 py-4">
                        <select
                          value={lead.status}
                          onChange={(e) =>
                            handleStatusChange(lead.id, e.target.value)
                          }
                          className={`rounded-full px-3 py-1 text-xs font-medium outline-none ${statusStyle(
                            lead.status
                          )}`}
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Converted">Converted</option>
                        </select>
                      </td>

                      <td className="px-3 py-4">
                        <button
                          onClick={() => handleDelete(lead.id)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          title="Delete lead"
                        >
                          <Trash2 size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


import { useEffect, useMemo, useState } from "react";
import {
  Users, RefreshCw, Search, Crown, Sparkles,
  UserCheck, Clock, AlertCircle, TrendingUp
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

export default function CustomerSegments() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeSegment, setActiveSegment] = useState("All");

  async function fetchLeads() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/leads`);
      if (!response.ok) throw new Error("Unable to load leads");
      const data = await response.json();
      setLeads(Array.isArray(data) ? data : data.leads || []);
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeads();
  }, []);

  const getSegment = (lead) => {
    const status = String(lead.status || "new").toLowerCase();
    const source = String(lead.source || "").toLowerCase();

    if (status.includes("converted")) return "High Value";
    if (status.includes("contacted")) return "Engaged";
    if (source.includes("website") || source.includes("social")) return "Potential";
    if (status.includes("new")) return "New";
    return "Inactive";
  };

  const segmentedLeads = useMemo(
    () => leads.map((lead) => ({ ...lead, segment: getSegment(lead) })),
    [leads]
  );

  const segments = [
    { name: "All", icon: Users, color: "text-slate-300", description: "Every lead" },
    { name: "High Value", icon: Crown, color: "text-amber-400", description: "Converted leads" },
    { name: "Engaged", icon: UserCheck, color: "text-emerald-400", description: "Contacted leads" },
    { name: "Potential", icon: TrendingUp, color: "text-violet-400", description: "Website and social leads" },
    { name: "New", icon: Sparkles, color: "text-blue-400", description: "Recently added leads" },
    { name: "Inactive", icon: Clock, color: "text-rose-400", description: "Other leads" }
  ];

  const filteredLeads = segmentedLeads.filter((lead) => {
    const matchesSegment = activeSegment === "All" || lead.segment === activeSegment;
    const query = search.toLowerCase();
    const matchesSearch =
      String(lead.name || "").toLowerCase().includes(query) ||
      String(lead.email || "").toLowerCase().includes(query);
    return matchesSegment && matchesSearch;
  });

  const countFor = (name) =>
    name === "All"
      ? leads.length
      : segmentedLeads.filter((lead) => lead.segment === name).length;

  return (
    <div className="min-h-screen space-y-6 bg-[#0b1020] p-4 text-white sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
            CUSTOMER INTELLIGENCE
          </p>
          <h1 className="text-3xl font-bold">Customer Segmentation</h1>
          <p className="mt-2 text-sm text-slate-400">
            Automatically organize your leads into meaningful customer groups.
          </p>
        </div>
        <button
          onClick={fetchLeads}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Leads
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {segments.map((segment) => {
          const Icon = segment.icon;
          return (
            <button
              key={segment.name}
              onClick={() => setActiveSegment(segment.name)}
              className={`rounded-2xl border p-5 text-left transition ${
                activeSegment === segment.name
                  ? "border-violet-400/60 bg-violet-500/10"
                  : "border-white/10 bg-[#141b2e] hover:border-white/20"
              }`}
            >
              <div className="flex items-center justify-between">
                <Icon className={segment.color} size={22} />
                <span className="text-2xl font-bold">{countFor(segment.name)}</span>
              </div>
              <h3 className="mt-4 font-semibold">{segment.name}</h3>
              <p className="mt-1 text-xs text-slate-400">{segment.description}</p>
            </button>
          );
        })}
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Segmented Customers</h2>
            <p className="mt-1 text-sm text-slate-400">
              {filteredLeads.length} customers displayed
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-3 text-slate-500" size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="w-full rounded-xl border border-white/10 bg-[#0b1020] py-2.5 pl-10 pr-3 text-sm outline-none focus:border-violet-400"
            />
          </div>
        </div>

        {loading ? (
          <p className="py-10 text-center text-slate-400">Loading customers...</p>
        ) : filteredLeads.length === 0 ? (
          <div className="py-12 text-center">
            <AlertCircle className="mx-auto mb-3 text-slate-500" size={30} />
            <p className="font-medium">No customers found</p>
            <p className="mt-2 text-sm text-slate-400">
              Add leads in Lead Management or select another segment.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="text-xs uppercase text-slate-500">
                <tr className="border-b border-white/10">
                  <th className="py-3 pr-4">Customer</th>
                  <th className="py-3 pr-4">Source</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3">Segment</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead, index) => (
                  <tr key={lead.id || index} className="border-b border-white/5">
                    <td className="py-4 pr-4">
                      <p className="font-medium">{lead.name || "Unnamed"}</p>
                      <p className="mt-1 text-xs text-slate-500">{lead.email || "No email"}</p>
                    </td>
                    <td className="py-4 pr-4 text-slate-300">{lead.source || "Unknown"}</td>
                    <td className="py-4 pr-4 capitalize text-slate-300">{lead.status || "New"}</td>
                    <td className="py-4">
                      <span className="rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-xs text-violet-300">
                        {lead.segment}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
        <h2 className="font-semibold">How Segmentation Works</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Customers are grouped using their existing lead status and source.
          Converted leads are High Value, contacted leads are Engaged, website
          and social media leads are Potential, new leads are New, and remaining
          leads are Inactive. These are rule-based groups, not AI predictions.
        </p>
      </section>
    </div>
  );
}

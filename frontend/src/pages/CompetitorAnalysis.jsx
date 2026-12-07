
import { useEffect, useMemo, useState } from "react";
import {
  Swords, Plus, Search, Globe, Building2, Package, DollarSign,
  Pencil, Trash2, X, Sparkles, BrainCircuit, Target, ShieldCheck,
  TrendingUp, AlertTriangle, RefreshCw, ChevronDown, Users,
  Lightbulb, CheckCircle2, LoaderCircle, BarChart3, FileText
} from "lucide-react";

const API = "https://marketai-kwq2.onrender.com";

const emptyForm = {
  name: "",
  website: "",
  industry: "",
  products: "",
  pricing: "",
  strengths: "",
  weaknesses: "",
  notes: "",
};

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    throw new Error(data.detail || data.message || `Request failed (${response.status})`);
  }

  return data;
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#14182A] p-5">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
        <Icon size={19} />
      </div>
      <p className="text-xs text-slate-500 mt-4">{label}</p>
      <h3 className="text-3xl font-bold text-white mt-1">{value}</h3>
    </div>
  );
}

function ResultSection({ title, children }) {
  return (
    <section className="rounded-2xl border border-white/[0.08] bg-[#14182A] p-5">
      <h3 className="text-lg font-semibold text-white mb-4">{title}</h3>
      <div className="text-sm text-slate-300 leading-7">{children}</div>
    </section>
  );
}

function ResultList({ items }) {
  if (!Array.isArray(items) || items.length === 0) {
    return <p className="text-slate-500">No information available.</p>;
  }

  return (
    <ul className="list-disc pl-5 space-y-1">
      {items.map((item, index) => (
        <li key={index}>
          {typeof item === "object" && item !== null
            ? Object.entries(item).map(([key, value]) => `${key}: ${String(value)}`).join(" | ")
            : String(item)}
        </li>
      ))}
    </ul>
  );
}

function AnalysisResult({ data }) {
  if (!data) return null;

  if (typeof data === "string") {
    return (
      <ResultSection title="AI Analysis">
        <p className="whitespace-pre-wrap">{data}</p>
      </ResultSection>
    );
  }

  if (typeof data !== "object") {
    return <p className="text-slate-400">No analysis available.</p>;
  }

  const swot = data.swot_analysis || {};
  const action = data.action_plan || {};
  const profiles = Array.isArray(data.competitor_profiles)
    ? data.competitor_profiles
    : [];

  return (
    <div className="space-y-4">
      <ResultSection title="Executive Summary">
        {data.executive_summary || "No summary available."}
      </ResultSection>

      <ResultSection title="SWOT Analysis">
        <div className="grid sm:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-emerald-400 mb-2">Strengths</h4>
            <ResultList items={swot.strengths} />
          </div>
          <div>
            <h4 className="font-semibold text-red-400 mb-2">Weaknesses</h4>
            <ResultList items={swot.weaknesses} />
          </div>
          <div>
            <h4 className="font-semibold text-blue-400 mb-2">Opportunities</h4>
            <ResultList items={swot.opportunities} />
          </div>
          <div>
            <h4 className="font-semibold text-amber-400 mb-2">Threats</h4>
            <ResultList items={swot.threats} />
          </div>
        </div>
      </ResultSection>

      <ResultSection title="Competitor Profiles">
        {profiles.length === 0 ? (
          <p className="text-slate-500">No competitor profiles available.</p>
        ) : profiles.map((item, index) => (
          <div key={index} className="border-b border-white/10 last:border-0 py-4">
            <h4 className="font-semibold text-violet-300 mb-2">
              {item.name || `Competitor ${index + 1}`}
            </h4>
            <p>{item.positioning || "Positioning information unavailable."}</p>
            <div className="grid sm:grid-cols-2 gap-4 mt-3">
              <div>
                <p className="font-medium text-emerald-400">Strengths</p>
                <ResultList items={item.strengths} />
              </div>
              <div>
                <p className="font-medium text-red-400">Weaknesses</p>
                <ResultList items={item.weaknesses} />
              </div>
            </div>
          </div>
        ))}
      </ResultSection>

      <ResultSection title="Competitive Advantages">
        <ResultList items={data.competitive_advantages} />
      </ResultSection>

      <ResultSection title="Market Gaps">
        <ResultList items={data.market_gaps} />
      </ResultSection>

      <ResultSection title="Pricing and Product Strategy">
        {data.pricing_and_product_strategy || "No strategy available."}
      </ResultSection>

      <ResultSection title="Marketing Strategy">
        <ResultList items={data.marketing_strategy} />
      </ResultSection>

      <ResultSection title="Action Plan">
        <div className="space-y-5">
          <div>
            <h4 className="font-semibold text-emerald-400 mb-2">Immediate Actions</h4>
            <ResultList items={action.immediate} />
          </div>
          <div>
            <h4 className="font-semibold text-blue-400 mb-2">Short-Term Actions</h4>
            <ResultList items={action.short_term} />
          </div>
          <div>
            <h4 className="font-semibold text-violet-400 mb-2">Long-Term Actions</h4>
            <ResultList items={action.long_term} />
          </div>
        </div>
      </ResultSection>

      <ResultSection title="Research Limitations">
        <ResultList items={data.research_limitations} />
      </ResultSection>

      {data.mode && (
        <p className="text-xs text-slate-500">
          Generated using: {String(data.mode)}
        </p>
      )}
    </div>
  );
}

export default function CompetitorAnalysis() {
  const [competitors, setCompetitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [search, setSearch] = useState("");
  const [industryFilter, setIndustryFilter] = useState("All Industries");
  const [selectedIds, setSelectedIds] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [businessName, setBusinessName] = useState("MarketAI");
  const [businessDescription, setBusinessDescription] = useState(
    "MarketAI is an AI-powered sales and marketing assistant that helps businesses generate campaigns, create personalized sales pitches, manage leads, analyze competitors and gain actionable business insights using Generative AI."
  );

  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCompetitors = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/api/competitors");
      setCompetitors(Array.isArray(data) ? data : data.competitors || []);
    } catch (err) {
      setError(err.message || "Unable to load competitors.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompetitors();
  }, []);

  const industries = useMemo(
    () => ["All Industries", ...new Set(competitors.map(c => c.industry).filter(Boolean))],
    [competitors]
  );

  const filteredCompetitors = useMemo(() => {
    return competitors.filter(c => {
      const matchesSearch =
        `${c.name} ${c.industry} ${c.products}`.toLowerCase().includes(search.toLowerCase());

      const matchesIndustry =
        industryFilter === "All Industries" || c.industry === industryFilter;

      return matchesSearch && matchesIndustry;
    });
  }, [competitors, search, industryFilter]);

  const toggleSelection = (id) => {
    setSelectedIds(previous =>
      previous.some(value => Number(value) === Number(id))
        ? previous.filter(value => Number(value) !== Number(id))
        : [...previous, id]
    );
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (competitor) => {
    setEditingId(competitor.id);
    setForm({
      name: competitor.name || "",
      website: competitor.website || "",
      industry: competitor.industry || "",
      products: competitor.products || "",
      pricing: competitor.pricing || "",
      strengths: competitor.strengths || "",
      weaknesses: competitor.weaknesses || "",
      notes: competitor.notes || "",
    });
    setShowForm(true);
  };

  const saveCompetitor = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const path = editingId
        ? `/api/competitors/${editingId}`
        : "/api/competitors";

      await apiRequest(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(form),
      });

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      setSuccess(editingId ? "Competitor updated successfully." : "Competitor added successfully.");
      await loadCompetitors();
    } catch (err) {
      setError(err.message || "Unable to save competitor.");
    } finally {
      setSaving(false);
    }
  };

  const deleteCompetitor = async (id) => {
    if (!window.confirm("Are you sure you want to delete this competitor?")) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(`/api/competitors/${id}`, { method: "DELETE" });
      setSelectedIds(previous => previous.filter(value => Number(value) !== Number(id)));
      setSuccess("Competitor deleted successfully.");
      await loadCompetitors();
    } catch (err) {
      setError(err.message || "Unable to delete competitor.");
    }
  };

  const runAnalysis = async () => {
    if (selectedIds.length === 0) {
      setError("Please select at least one competitor from the directory.");
      return;
    }

    if (!businessName.trim() || !businessDescription.trim()) {
      setError("Please enter your business name and description.");
      return;
    }

    setAnalyzing(true);
    setError("");
    setSuccess("");
    setAnalysis(null);

    try {
      const response = await apiRequest("/api/competitor-analysis", {
        method: "POST",
        body: JSON.stringify({
          business_name: businessName,
          business_description: businessDescription,
          competitor_ids: selectedIds.map(Number),
        }),
      });

      if (!response.analysis) {
        throw new Error("The server did not return an analysis result.");
      }

      setAnalysis(response.analysis);
      setSuccess("AI competitor analysis generated successfully.");
    } catch (err) {
      setError(err.message || "AI analysis failed. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0E19] text-white p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">

        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
                <Swords size={25} />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold">Competitor Analysis</h1>
                <p className="text-sm text-slate-400">AI-powered competitive intelligence workspace</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadCompetitors}
              disabled={loading}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10 flex items-center gap-2"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              onClick={openAddForm}
              className="rounded-xl bg-violet-600 hover:bg-violet-500 px-5 py-3 text-sm font-semibold flex items-center gap-2"
            >
              <Plus size={17} /> Add Competitor
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-300 text-sm flex items-start gap-2">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <span>{error}</span>
            <button onClick={() => setError("")} className="ml-auto"><X size={17} /></button>
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 size={18} /> {success}
            <button onClick={() => setSuccess("")} className="ml-auto"><X size={17} /></button>
          </div>
        )}

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard icon={Building2} label="Tracked Competitors" value={competitors.length} color="bg-violet-500/15 text-violet-400" />
          <StatCard icon={Target} label="Selected for Analysis" value={selectedIds.length} color="bg-blue-500/15 text-blue-400" />
          <StatCard icon={Globe} label="Industries Covered" value={industries.length - 1} color="bg-cyan-500/15 text-cyan-400" />
          <StatCard icon={BrainCircuit} label="Analysis Status" value={analysis ? "Complete" : analyzing ? "Running" : "Pending"} color="bg-emerald-500/15 text-emerald-400" />
        </div>

        <section className="rounded-2xl border border-white/[0.07] bg-[#111525] p-5 md:p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Building2 className="text-violet-400" size={21} /> Competitor Directory
              </h2>
              <p className="text-sm text-slate-400 mt-1">Manage and select businesses for competitive research.</p>
            </div>
            <span className="text-xs text-slate-400">{filteredCompetitors.length} competitors displayed</span>
          </div>

          <div className="flex flex-col md:flex-row gap-3 mb-5">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 text-slate-500" size={17} />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search competitors..."
                className="w-full rounded-xl bg-[#0B0E19] border border-white/10 pl-10 pr-4 py-3 text-sm outline-none focus:border-violet-500"
              />
            </div>

            <select
              value={industryFilter}
              onChange={e => setIndustryFilter(e.target.value)}
              className="rounded-xl bg-[#0B0E19] border border-white/10 px-4 py-3 text-sm text-slate-300 outline-none"
            >
              {industries.map(item => <option key={item}>{item}</option>)}
            </select>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <LoaderCircle className="animate-spin mx-auto mb-3" />
              Loading competitors...
            </div>
          ) : filteredCompetitors.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
              <Building2 size={32} className="mx-auto text-slate-600 mb-3" />
              <p className="text-slate-300 font-medium">No competitors found</p>
              <p className="text-sm text-slate-500 mt-1">Add a competitor to start your analysis.</p>
              <button onClick={openAddForm} className="mt-4 text-violet-400 text-sm font-semibold">
                + Add your first competitor
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredCompetitors.map(competitor => {
                const selected = selectedIds.some(value => Number(value) === Number(competitor.id));

                return (
                  <div
                    key={competitor.id}
                    className={`rounded-2xl border p-5 transition ${
                      selected
                        ? "border-violet-500/60 bg-violet-500/[0.08]"
                        : "border-white/[0.08] bg-[#0B0E19]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <label className="flex items-start gap-3 cursor-pointer min-w-0">
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() => toggleSelection(competitor.id)}
                          className="mt-1 w-4 h-4 accent-violet-500"
                        />
                        <div className="min-w-0">
                          <h3 className="font-semibold text-white break-words">{competitor.name}</h3>
                          <p className="text-xs text-violet-300 mt-1">{competitor.industry || "Industry not specified"}</p>
                        </div>
                      </label>
                      <div className="flex gap-2 shrink-0">
                        <button onClick={() => openEditForm(competitor)} className="text-slate-500 hover:text-violet-400" title="Edit">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => deleteCompetitor(competitor.id)} className="text-slate-500 hover:text-red-400" title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-slate-400">
                      {competitor.website && (
                        <p className="flex items-center gap-2 break-all"><Globe size={14} /> {competitor.website}</p>
                      )}
                      {competitor.products && (
                        <p className="flex items-start gap-2"><Package size={14} className="shrink-0 mt-0.5" /> {competitor.products}</p>
                      )}
                      {competitor.pricing && (
                        <p className="flex items-center gap-2"><DollarSign size={14} /> {competitor.pricing}</p>
                      )}
                      {competitor.strengths && (
                        <p className="pt-2 border-t border-white/5">Strengths: {competitor.strengths}</p>
                      )}
                      {competitor.notes && <p>Notes: {competitor.notes}</p>}
                    </div>

                    <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center">
                      <span className="text-[11px] text-slate-500">ID #{competitor.id}</span>
                      <span className={`text-xs ${selected ? "text-violet-300" : "text-slate-500"}`}>
                        {selected ? "Selected" : "Not selected"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#17152B] to-[#111525] p-5 md:p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-violet-500/15 text-violet-300 flex items-center justify-center">
              <BrainCircuit size={22} />
            </div>
            <div>
              <h2 className="text-xl font-bold">AI Competitive Intelligence</h2>
              <p className="text-sm text-slate-400">Generate strategic insights using Groq AI.</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-5">
            <div>
              <label className="text-sm text-slate-300 block mb-2">Your Business Name</label>
              <input
                value={businessName}
                onChange={e => setBusinessName(e.target.value)}
                placeholder="Enter your business name"
                className="w-full rounded-xl bg-[#0B0E19] border border-white/10 px-4 py-3 text-sm outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="text-sm text-slate-300 block mb-2">Selected Competitors</label>
              <div className="rounded-xl bg-[#0B0E19] border border-white/10 px-4 py-3 text-sm text-violet-300">
                {selectedIds.length} competitor(s) selected
              </div>
            </div>
          </div>

          <div className="mb-5">
            <label className="text-sm text-slate-300 block mb-2">Describe Your Business</label>
            <textarea
              value={businessDescription}
              onChange={e => setBusinessDescription(e.target.value)}
              rows={4}
              placeholder="Describe your business, products, target audience and goals..."
              className="w-full rounded-xl bg-[#0B0E19] border border-white/10 px-4 py-3 text-sm outline-none focus:border-violet-500 resize-y"
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-xs text-slate-500">
              Select competitors above before starting the AI analysis.
            </p>
            <button
              onClick={runAnalysis}
              disabled={analyzing || selectedIds.length === 0}
              className="rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed px-6 py-3 font-semibold text-sm flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <><LoaderCircle size={17} className="animate-spin" /> Analyzing...</>
              ) : (
                <><Sparkles size={17} /> Generate AI Analysis</>
              )}
            </button>
          </div>
        </section>

        {analysis && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-2xl font-bold flex items-center gap-2">
                  <BarChart3 className="text-violet-400" /> Competitive Intelligence Report
                </h2>
                <p className="text-sm text-slate-400 mt-1">Your AI-generated strategic analysis.</p>
              </div>
              <button
                onClick={() => window.print()}
                className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm hover:bg-white/10 flex items-center gap-2"
              >
                <FileText size={16} /> Print Report
              </button>
            </div>

            <AnalysisResult data={analysis} />
          </section>
        )}

        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <form
              onSubmit={saveCompetitor}
              className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#14182A] p-6 my-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold">{editingId ? "Edit Competitor" : "Add Competitor"}</h2>
                  <p className="text-sm text-slate-400 mt-1">Enter competitor information.</p>
                </div>
                <button type="button" onClick={() => setShowForm(false)} className="text-slate-400 hover:text-white">
                  <X size={21} />
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {[
                  ["name", "Competitor Name", "Enter company name"],
                  ["website", "Website", "https://example.com"],
                  ["industry", "Industry", "Ecommerce, SaaS, Retail..."],
                  ["products", "Products / Services", "What do they offer?"],
                  ["pricing", "Pricing Information", "Known prices or plans"],
                  ["strengths", "Known Strengths", "Their major strengths"],
                  ["weaknesses", "Known Weaknesses", "Their weaknesses"],
                ].map(([key, label, placeholder]) => (
                  <div key={key}>
                    <label className="block text-xs text-slate-400 mb-2">{label}</label>
                    <input
                      required={key === "name"}
                      value={form[key]}
                      onChange={e => setForm({ ...form, [key]: e.target.value })}
                      placeholder={placeholder}
                      className="w-full rounded-xl bg-[#0B0E19] border border-white/10 px-3 py-3 text-sm outline-none focus:border-violet-500"
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-2">Additional Notes</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    placeholder="Additional competitor information..."
                    className="w-full rounded-xl bg-[#0B0E19] border border-white/10 px-3 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 px-5 py-3 text-sm font-semibold flex items-center gap-2"
                >
                  {saving && <LoaderCircle size={16} className="animate-spin" />}
                  {saving ? "Saving..." : editingId ? "Update Competitor" : "Save Competitor"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

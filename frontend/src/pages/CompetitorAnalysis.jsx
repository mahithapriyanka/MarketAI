
import { useEffect, useMemo, useState } from "react";
import {
  Swords,
  Plus,
  Search,
  Globe,
  Building2,
  Package,
  DollarSign,
  Pencil,
  Trash2,
  X,
  Sparkles,
  BrainCircuit,
  Target,
  ShieldCheck,
  TrendingUp,
  AlertTriangle,
  RefreshCw,
  ChevronDown,
  Users,
  Lightbulb,
  CheckCircle2,
  LoaderCircle,
  BarChart3,
  FileText,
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

function CompetitorAnalysis() {
  const [competitors, setCompetitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);

  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");

  const [analysis, setAnalysis] = useState("");
  const [analysisMode, setAnalysisMode] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [filter, setFilter] = useState("All");

  const selectedCompetitors = useMemo(
    () => competitors.filter((item) => selectedIds.includes(item.id)),
    [competitors, selectedIds]
  );

  const filteredCompetitors = useMemo(() => {
    return competitors.filter((item) => {
      const matchesSearch =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.industry || "").toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" || item.industry === filter;

      return matchesSearch && matchesFilter;
    });
  }, [competitors, search, filter]);

  const industries = [
    ...new Set(competitors.map((item) => item.industry).filter(Boolean)),
  ];

  const loadCompetitors = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API}/api/competitors`);

      if (!response.ok) {
        throw new Error("Unable to load competitor profiles.");
      }

      const data = await response.json();

      setCompetitors(data);
      setSelectedIds((previous) =>
        previous.filter((id) => data.some((item) => item.id === id))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompetitors();
  }, []);

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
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
    setError("");
  };

  const saveCompetitor = async (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a competitor name.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const url = editingId
        ? `${API}/api/competitors/${editingId}`
        : `${API}/api/competitors`;

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to save competitor.");
      }

      setSuccess(
        editingId
          ? "Competitor profile updated successfully."
          : "Competitor added successfully."
      );

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadCompetitors();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteCompetitor = async (id) => {
    if (!window.confirm("Are you sure you want to delete this competitor?")) {
      return;
    }

    try {
      const response = await fetch(`${API}/api/competitors/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to delete competitor.");
      }

      setSelectedIds((previous) => previous.filter((item) => item !== id));
      setSuccess("Competitor deleted successfully.");
      await loadCompetitors();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleSelection = (id) => {
    setSelectedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const runAnalysis = async () => {
    if (!businessName.trim() || !businessDescription.trim()) {
      setError("Enter your business name and description first.");
      return;
    }

    if (selectedIds.length === 0) {
      setError("Select at least one competitor to analyze.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setSuccess("");
      setAnalysis("");

      const response = await fetch(`${API}/api/competitor-analysis`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          business_name: businessName,
          business_description: businessDescription,
          competitor_ids: selectedIds,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "AI analysis failed.");
      }

      setAnalysis(result.analysis);
      setAnalysisMode(result.mode || "AI Analysis");
      setSuccess("Competitor analysis generated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const inputClass =
    "w-full bg-[#0D1120] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-600 outline-none focus:border-violet-500 transition";

  const labelClass =
    "block text-xs font-medium text-slate-400 mb-2";

  return (
    <div className="min-h-screen bg-[#0B0D19] text-white p-5 md:p-8 space-y-7">

      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-violet-400 text-xs font-semibold mb-3">
            <Sparkles size={15} />
            MARKET INTELLIGENCE
            <span className="text-slate-600">/</span>
            COMPETITOR RESEARCH
          </div>

          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            Competitor Analysis
          </h1>

          <p className="text-slate-400 text-sm mt-2 max-w-2xl">
            Understand your competitive landscape, uncover market gaps
            and build smarter business strategies with AI.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 transition font-semibold text-sm shadow-lg shadow-violet-950/30"
        >
          <Plus size={18} />
          Add Competitor
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm">
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <span>{error}</span>
          <button onClick={() => setError("")} className="ml-auto">
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-sm">
          <CheckCircle2 size={18} />
          {success}
          <button onClick={() => setSuccess("")} className="ml-auto">
            <X size={16} />
          </button>
        </div>
      )}

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Swords}
          label="Tracked Competitors"
          value={competitors.length}
          color="bg-violet-500/15 text-violet-400"
        />
        <StatCard
          icon={Target}
          label="Selected for Analysis"
          value={selectedIds.length}
          color="bg-blue-500/15 text-blue-400"
        />
        <StatCard
          icon={Building2}
          label="Industries Covered"
          value={industries.length}
          color="bg-cyan-500/15 text-cyan-400"
        />
        <StatCard
          icon={BrainCircuit}
          label="Analysis Status"
          value={analysis ? "Ready" : "Pending"}
          color="bg-emerald-500/15 text-emerald-400"
        />
      </div>

      {/* COMPETITOR DIRECTORY */}
      <section className="rounded-2xl border border-white/[0.07] bg-[#14182A] p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Building2 className="text-violet-400" size={20} />
              Competitor Directory
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Manage and organize your competitor profiles.
            </p>
          </div>

          <button
            onClick={loadCompetitors}
            className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 text-xs"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3 mb-5">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search competitors or industries..."
              className={`${inputClass} pl-10`}
            />
          </div>

          <div className="relative">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={`${inputClass} md:w-52 appearance-none pr-9`}
            >
              <option value="All">All industries</option>
              {industries.map((industry) => (
                <option key={industry} value={industry}>
                  {industry}
                </option>
              ))}
            </select>
            <ChevronDown
              size={15}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-400">
            <LoaderCircle size={30} className="animate-spin mx-auto mb-3 text-violet-400" />
            Loading competitor profiles...
          </div>
        ) : filteredCompetitors.length === 0 ? (
          <div className="py-14 text-center border border-dashed border-white/10 rounded-xl">
            <Swords size={36} className="mx-auto text-slate-600 mb-3" />
            <h3 className="font-semibold text-white">
              No competitor profiles found
            </h3>
            <p className="text-xs text-slate-500 mt-2">
              Add your first competitor to begin market research.
            </p>
            <button
              onClick={openAddForm}
              className="mt-5 text-sm text-violet-400 hover:text-violet-300 font-semibold"
            >
              + Add your first competitor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredCompetitors.map((competitor) => {
              const selected = selectedIds.includes(competitor.id);

              return (
                <div
                  key={competitor.id}
                  className={`rounded-xl border p-5 transition ${
                    selected
                      ? "border-violet-500/50 bg-violet-500/[0.06]"
                      : "border-white/[0.07] bg-[#0E1221] hover:border-white/15"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleSelection(competitor.id)}
                      className="w-4 h-4 mt-1 accent-violet-500 cursor-pointer"
                    />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="font-bold text-white truncate">
                          {competitor.name}
                        </h3>

                        <span className="text-[10px] px-2 py-1 rounded-md bg-violet-500/10 text-violet-300 shrink-0">
                          {competitor.industry || "Industry not specified"}
                        </span>
                      </div>

                      <div className="mt-3 space-y-2 text-xs text-slate-400">
                        {competitor.website && (
                          <p className="flex items-center gap-2 break-all">
                            <Globe size={13} className="text-slate-500 shrink-0" />
                            {competitor.website}
                          </p>
                        )}

                        {competitor.products && (
                          <p className="flex items-start gap-2">
                            <Package size={13} className="text-slate-500 shrink-0 mt-0.5" />
                            {competitor.products}
                          </p>
                        )}

                        {competitor.pricing && (
                          <p className="flex items-start gap-2">
                            <DollarSign size={13} className="text-slate-500 shrink-0" />
                            {competitor.pricing}
                          </p>
                        )}
                      </div>

                      {competitor.strengths && (
                        <div className="mt-4 p-3 rounded-lg bg-emerald-500/[0.06] border border-emerald-500/10">
                          <p className="text-[10px] text-emerald-400 font-semibold mb-1">
                            KNOWN STRENGTHS
                          </p>
                          <p className="text-xs text-slate-400">
                            {competitor.strengths}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center gap-2 mt-4 pt-3 border-t border-white/[0.06]">
                        <button
                          onClick={() => openEditForm(competitor)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5"
                        >
                          <Pencil size={13} />
                          Edit
                        </button>

                        <button
                          onClick={() => deleteCompetitor(competitor.id)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>

                        <span className="ml-auto text-[10px] text-slate-600">
                          ID #{competitor.id}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* AI ANALYSIS SECTION */}
      <section className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#1A1732] via-[#15182B] to-[#111629] p-5 md:p-7">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-7">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/15 flex items-center justify-center text-violet-300">
            <BrainCircuit size={25} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold">AI Competitive Intelligence</h2>
              <span className="text-[9px] uppercase tracking-wider px-2 py-1 rounded-md bg-violet-500/15 text-violet-300">
                Groq AI
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Generate a business-specific competitive strategy from your saved profiles.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Your Business Name *</label>
            <input
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder="e.g. MarketAI Solutions"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Selected Competitors</label>
            <div className="h-[46px] px-4 flex items-center rounded-xl border border-white/10 bg-[#0D1120] text-sm text-slate-300">
              <Users size={16} className="mr-2 text-violet-400" />
              {selectedIds.length} competitor(s) selected
            </div>
          </div>
        </div>

        <div className="mt-5">
          <label className={labelClass}>Describe Your Business *</label>
          <textarea
            rows={4}
            value={businessDescription}
            onChange={(e) => setBusinessDescription(e.target.value)}
            placeholder="Describe your products, services, target audience, business model and unique value proposition..."
            className={`${inputClass} resize-y`}
          />
        </div>

        <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-[11px] text-slate-500">
            Select competitors from the directory above before generating analysis.
          </p>

          <button
            onClick={runAnalysis}
            disabled={analyzing}
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 font-semibold text-sm shadow-lg shadow-violet-950/30"
          >
            {analyzing ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Sparkles size={17} />
            )}
            {analyzing ? "Analyzing..." : "Generate AI Analysis"}
          </button>
        </div>
      </section>

      {/* AI ANALYSIS RESULT */}
      {analysis && (
        <section className="rounded-2xl border border-white/[0.08] bg-[#14182A] overflow-hidden">
          <div className="p-5 md:p-6 border-b border-white/[0.07] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BarChart3 className="text-violet-400" size={21} />
                Competitive Intelligence Report
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Generated from your submitted business and competitor information.
              </p>
            </div>

            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-3 py-2 rounded-lg">
              {analysisMode}
            </span>
          </div>

          <div className="p-5 md:p-7">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
              {[
                { label: "SWOT Analysis", icon: ShieldCheck },
                { label: "Market Gaps", icon: Lightbulb },
                { label: "Competitive Edge", icon: TrendingUp },
                { label: "Action Plan", icon: Target },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-xl bg-[#0D1120] border border-white/[0.06]"
                >
                  <item.icon size={18} className="text-violet-400 mb-2" />
                  <p className="text-[10px] text-slate-400">{item.label}</p>
                </div>
              ))}
            </div>

            <div className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
              {analysis}
            </div>

            <div className="mt-7 pt-5 border-t border-white/[0.07] flex justify-end">
              <button
                onClick={() =>
                  navigator.clipboard.writeText(analysis)
                }
                className="flex items-center gap-2 text-xs text-violet-400 hover:text-violet-300"
              >
                <FileText size={15} />
                Copy Analysis
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ADD / EDIT MODAL */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-[#15192B] border border-white/10 shadow-2xl">

            <div className="sticky top-0 z-10 bg-[#15192B] p-5 border-b border-white/[0.07] flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">
                  {editingId ? "Edit Competitor" : "Add New Competitor"}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Enter the information you know about this competitor.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 rounded-lg hover:bg-white/10 text-slate-400"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={saveCompetitor} className="p-5 space-y-4">
              <div>
                <label className={labelClass}>Competitor Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  placeholder="Enter competitor name"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Website</label>
                  <input
                    value={form.website}
                    onChange={(e) => updateField("website", e.target.value)}
                    placeholder="https://example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className={labelClass}>Industry</label>
                  <input
                    value={form.industry}
                    onChange={(e) => updateField("industry", e.target.value)}
                    placeholder="e.g. E-commerce"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Products / Services</label>
                <textarea
                  rows={2}
                  value={form.products}
                  onChange={(e) => updateField("products", e.target.value)}
                  placeholder="Describe their products or services..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div>
                <label className={labelClass}>Pricing Information</label>
                <input
                  value={form.pricing}
                  onChange={(e) => updateField("pricing", e.target.value)}
                  placeholder="Known prices or pricing model..."
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Known Strengths</label>
                  <textarea
                    rows={3}
                    value={form.strengths}
                    onChange={(e) => updateField("strengths", e.target.value)}
                    placeholder="What are they good at?"
                    className={`${inputClass} resize-y`}
                  />
                </div>

                <div>
                  <label className={labelClass}>Known Weaknesses</label>
                  <textarea
                    rows={3}
                    value={form.weaknesses}
                    onChange={(e) => updateField("weaknesses", e.target.value)}
                    placeholder="What could they improve?"
                    className={`${inputClass} resize-y`}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Additional Research Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateField("notes", e.target.value)}
                  placeholder="Any additional observations or research..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white text-sm"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-semibold text-sm flex items-center justify-center gap-2"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Competitor"
                      : "Save Competitor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompetitorAnalysis;

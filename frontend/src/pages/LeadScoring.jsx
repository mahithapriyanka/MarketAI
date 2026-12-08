import { useEffect, useMemo, useState } from "react";
import {
  Target,
  Search,
  RefreshCw,
  Flame,
  Thermometer,
  Snowflake,
  TrendingUp,
  Mail,
  Globe,
  Users,
  AlertCircle,
  CheckCircle2,
  Filter,
  ArrowUpDown,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

function calculateLeadScore(lead) {
  let score = 35;
  const reasons = [];

  const source = String(lead.source || "").toLowerCase();
  const status = String(lead.status || "").toLowerCase();

  if (source.includes("website")) {
    score += 25;
    reasons.push("Website-generated lead");
  } else if (source.includes("social")) {
    score += 15;
    reasons.push("Social media discovery");
  } else {
    score += 10;
    reasons.push("Lead source recorded");
  }

  if (status.includes("converted")) {
    score += 30;
    reasons.push("Already converted");
  } else if (status.includes("contacted")) {
    score += 20;
    reasons.push("Contact has been made");
  } else {
    score += 10;
    reasons.push("New lead");
  }

  score = Math.min(score, 100);

  let category = "Cold";
  if (score >= 75) category = "Hot";
  else if (score >= 50) category = "Warm";

  return { score, category, reasons };
}

function ScoreBadge({ category }) {
  const styles = {
    Hot: "bg-red-500/15 text-red-400 border-red-500/20",
    Warm: "bg-amber-500/15 text-amber-400 border-amber-500/20",
    Cold: "bg-blue-500/15 text-blue-400 border-blue-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${styles[category]}`}
    >
      {category === "Hot" && <Flame size={13} className="mr-1.5" />}
      {category === "Warm" && <Thermometer size={13} className="mr-1.5" />}
      {category === "Cold" && <Snowflake size={13} className="mr-1.5" />}
      {category}
    </span>
  );
}

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#14182A] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h2 className="mt-4 text-3xl font-bold text-white">{value}</h2>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

export default function LeadScoring() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [sortOrder, setSortOrder] = useState("highest");

  const fetchLeads = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/leads`);

      if (!response.ok) {
        throw new Error("Unable to fetch leads from the server.");
      }

      const data = await response.json();
      const leadList = Array.isArray(data) ? data : data.leads || [];

      setLeads(leadList);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const scoredLeads = useMemo(() => {
    return leads.map((lead) => ({
      ...lead,
      ...calculateLeadScore(lead),
    }));
  }, [leads]);

  const stats = useMemo(() => {
    const hot = scoredLeads.filter((lead) => lead.category === "Hot").length;
    const warm = scoredLeads.filter((lead) => lead.category === "Warm").length;
    const cold = scoredLeads.filter((lead) => lead.category === "Cold").length;

    const average = scoredLeads.length
      ? Math.round(
          scoredLeads.reduce((sum, lead) => sum + lead.score, 0) /
            scoredLeads.length
        )
      : 0;

    return {
      total: scoredLeads.length,
      hot,
      warm,
      cold,
      average,
    };
  }, [scoredLeads]);

  const filteredLeads = useMemo(() => {
    let result = scoredLeads.filter((lead) => {
      const query = search.toLowerCase();

      const matchesSearch =
        String(lead.name || "").toLowerCase().includes(query) ||
        String(lead.email || "").toLowerCase().includes(query) ||
        String(lead.source || "").toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "All" || lead.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });

    result.sort((a, b) =>
      sortOrder === "highest"
        ? b.score - a.score
        : a.score - b.score
    );

    return result;
  }, [scoredLeads, search, categoryFilter, sortOrder]);

  return (
    <div className="min-h-screen space-y-7 bg-[#0B1020] p-4 text-white sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-violet-400">
            <Target size={21} />
            <span className="text-sm font-semibold">CUSTOMER INTELLIGENCE</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Lead Scoring
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Prioritize your leads using scores calculated from your existing lead data.
          </p>
        </div>

        <button
          onClick={fetchLeads}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#171D32] px-4 py-3 text-sm font-medium transition hover:bg-[#202943] disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh Leads
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={stats.total}
          subtitle="Leads from your database"
          icon={Users}
          color="bg-violet-500/15 text-violet-400"
        />

        <StatCard
          title="Hot Leads"
          value={stats.hot}
          subtitle="High-priority leads"
          icon={Flame}
          color="bg-red-500/15 text-red-400"
        />

        <StatCard
          title="Warm Leads"
          value={stats.warm}
          subtitle="Potential opportunities"
          icon={Thermometer}
          color="bg-amber-500/15 text-amber-400"
        />

        <StatCard
          title="Average Lead Score"
          value={`${stats.average}/100`}
          subtitle="Average across all leads"
          icon={TrendingUp}
          color="bg-emerald-500/15 text-emerald-400"
        />
      </div>

      {/* Score distribution */}
      <section className="rounded-2xl border border-white/10 bg-[#14182A] p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold">Lead Score Distribution</h2>
          <p className="mt-1 text-sm text-slate-400">
            Overview of your lead priority categories
          </p>
        </div>

        <div className="space-y-5">
          {[
            {
              label: "Hot Leads",
              value: stats.hot,
              color: "bg-red-400",
              text: "text-red-400",
            },
            {
              label: "Warm Leads",
              value: stats.warm,
              color: "bg-amber-400",
              text: "text-amber-400",
            },
            {
              label: "Cold Leads",
              value: stats.cold,
              color: "bg-blue-400",
              text: "text-blue-400",
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="mb-2 flex justify-between text-sm">
                <span className="text-slate-300">{item.label}</span>
                <span className={`font-semibold ${item.text}`}>
                  {item.value} leads
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-white/5">
                <div
                  className={`h-full rounded-full transition-all ${item.color}`}
                  style={{
                    width: `${
                      stats.total
                        ? (item.value / stats.total) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Lead list */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#14182A]">
        <div className="border-b border-white/10 p-5">
          <h2 className="text-lg font-semibold">Scored Leads</h2>
          <p className="mt-1 text-sm text-slate-400">
            View individual scores and the reasons behind them.
          </p>

          <div className="mt-5 flex flex-col gap-3 lg:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, email or source..."
                className="w-full rounded-xl border border-white/10 bg-[#0B1020] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-violet-500"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Filter
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-white/10 bg-[#0B1020] py-3 pl-9 pr-8 text-sm text-slate-300 outline-none focus:border-violet-500"
                >
                  <option value="All">All Categories</option>
                  <option value="Hot">Hot Leads</option>
                  <option value="Warm">Warm Leads</option>
                  <option value="Cold">Cold Leads</option>
                </select>
              </div>

              <button
                onClick={() =>
                  setSortOrder((current) =>
                    current === "highest" ? "lowest" : "highest"
                  )
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-slate-300 hover:bg-white/5"
              >
                <ArrowUpDown size={15} />
                {sortOrder === "highest" ? "Highest Score" : "Lowest Score"}
              </button>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12 text-slate-400">
            <RefreshCw size={19} className="animate-spin" />
            Loading lead scores...
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <AlertCircle className="mx-auto mb-3 text-red-400" size={28} />
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={fetchLeads}
              className="mt-4 rounded-lg bg-violet-600 px-4 py-2 text-sm hover:bg-violet-500"
            >
              Try Again
            </button>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center">
            <Target className="mx-auto mb-3 text-slate-500" size={32} />
            <p className="font-medium text-slate-300">No leads found</p>
            <p className="mt-1 text-sm text-slate-500">
              Add leads in Lead Management or change your filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-white/[0.03] text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-medium">Lead</th>
                  <th className="px-5 py-4 font-medium">Source</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Score</th>
                  <th className="px-5 py-4 font-medium">Priority</th>
                  <th className="px-5 py-4 font-medium">Score Reasons</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/5">
                {filteredLeads.map((lead) => (
                  <tr
                    key={lead.id}
                    className="transition hover:bg-white/[0.025]"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">
                        {lead.name || "Unnamed Lead"}
                      </p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <Mail size={12} />
                        {lead.email || "No email"}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-sm text-slate-300">
                        <Globe size={14} className="text-slate-500" />
                        {lead.source || "Unknown"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-300">
                        {lead.status || "New"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-8 font-bold text-white">
                          {lead.score}
                        </span>
                        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-violet-500"
                            style={{ width: `${lead.score}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <ScoreBadge category={lead.category} />
                    </td>

                    <td className="max-w-xs px-5 py-4">
                      <div className="flex flex-wrap gap-1.5">
                        {lead.reasons.map((reason) => (
                          <span
                            key={reason}
                            className="inline-flex items-center gap-1 rounded-md bg-white/5 px-2 py-1 text-[11px] text-slate-400"
                          >
                            <CheckCircle2 size={11} />
                            {reason}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-white/10 px-5 py-4 text-xs text-slate-500">
          Showing {filteredLeads.length} of {leads.length} leads
        </div>
      </section>

      {/* Scoring explanation */}
      <section className="rounded-2xl border border-violet-500/20 bg-violet-500/[0.06] p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <Target className="mt-1 shrink-0 text-violet-400" size={21} />
          <div>
            <h3 className="font-semibold text-white">How Lead Scoring Works</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Scores are calculated from the source and status fields currently
              stored in your leads database. Website leads receive 25 source
              points, social media leads 15, and other sources 10. New leads
              receive 10 status points, contacted leads 20, and converted
              leads 30, in addition to a base score of 35.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Hot: 75–100 · Warm: 50–74 · Cold: below 50. This is a
              transparent rule-based score, not a Groq-generated prediction.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
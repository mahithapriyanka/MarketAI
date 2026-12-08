
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Megaphone,
  Users,
  TrendingUp,
  MessageSquare,
  ArrowUpRight,
  Sparkles,
  Target,
  Activity,
  BarChart3,
  RefreshCw,
  ArrowRight,
  BrainCircuit,
  CalendarDays,
  Search,
  Bell,
  CircleCheck,
  Clock3,
  Zap,
  Lightbulb,
  ChevronRight,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

const ranges = [
  { label: "All time", value: "all" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 7 days", value: "7d" },
];

function isWithinRange(item, range) {
  if (range === "all") return true;

  const dateValue =
    item.created_at ||
    item.createdAt ||
    item.timestamp ||
    item.date;

  if (!dateValue) return true;

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return true;

  const days = range === "7d" ? 7 : 30;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  return date >= cutoff;
}

function Dashboard() {
  const [stats, setStats] = useState({
    campaigns: 0,
    leads: 0,
    pitches: 0,
    conversion: 0,
  });

  const [leads, setLeads] = useState([]);
  const [history, setHistory] = useState([]);
  const [salesPitches, setSalesPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [range, setRange] = useState("all");
  const [search, setSearch] = useState("");

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    setError("");

    try {
      const [leadsResponse, analyticsResponse, pitchesResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/leads`),
          fetch(`${API_URL}/api/analytics`),
          fetch(`${API_URL}/api/sales-pitches`).catch(() => null),
        ]);

      let leadData = [];
      let pitchData = [];
      let conversion = 0;
      let backendAvailable = false;

      if (leadsResponse.ok) {
        const data = await leadsResponse.json();
        leadData = Array.isArray(data) ? data : data.leads || [];
        backendAvailable = true;
      }

      if (analyticsResponse.ok) {
        const data = await analyticsResponse.json();

        conversion = Number(
          data.conversion_rate ??
          data.conversionRate ??
          data.conversion ??
          0
        );

        backendAvailable = true;
      }

      if (pitchesResponse?.ok) {
        const data = await pitchesResponse.json();

        pitchData = Array.isArray(data)
          ? data
          : data.sales_pitches || data.pitches || [];

        backendAvailable = true;
      }

      let savedHistory = [];

      try {
        savedHistory = JSON.parse(
          localStorage.getItem("marketai_history") || "[]"
        );

        if (!Array.isArray(savedHistory)) {
          savedHistory = [];
        }
      } catch {
        savedHistory = [];
      }

      setLeads(leadData);
      setHistory(savedHistory);
      setSalesPitches(pitchData);

      setStats({
        campaigns: savedHistory.filter(
          (item) => item.type === "Campaign"
        ).length,
        leads: leadData.length,
        pitches: pitchData.length,
        conversion,
      });

      if (!pitchesResponse?.ok) {
        setError(
          "Sales pitch data could not be loaded. Please refresh in a moment."
        );
      } else if (!backendAvailable) {
        setError("Live business data is unavailable. Please try again.");
      }
    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError("Backend connection unavailable. Please refresh in a moment.");

      let savedHistory = [];

      try {
        savedHistory = JSON.parse(
          localStorage.getItem("marketai_history") || "[]"
        );

        if (!Array.isArray(savedHistory)) {
          savedHistory = [];
        }
      } catch {
        savedHistory = [];
      }

      setHistory(savedHistory);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const filteredHistory = useMemo(
    () => history.filter((item) => isWithinRange(item, range)),
    [history, range]
  );

  const filteredLeads = useMemo(
    () => leads.filter((item) => isWithinRange(item, range)),
    [leads, range]
  );

  const filteredSalesPitches = useMemo(
    () => salesPitches.filter((item) => isWithinRange(item, range)),
    [salesPitches, range]
  );

  const campaigns = filteredHistory.filter(
    (item) => item.type === "Campaign"
  ).length;

  const pitches = filteredSalesPitches.length;

  const totalContent = campaigns + pitches;

  const pitchActivities = filteredSalesPitches.map((item) => ({
    id: `sales-pitch-${item.id}`,
    title: `${item.product || "Sales Pitch"} - Sales Pitch`,
    type: "Sales Pitch",
    created_at: item.created_at || item.createdAt,
  }));

  const recentActivities = [...filteredHistory, ...pitchActivities]
    .filter((item) =>
      String(item.title || item.type || "Generated Content")
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => {
      const dateA = new Date(
        a.created_at || a.createdAt || a.timestamp || a.date || 0
      ).getTime();

      const dateB = new Date(
        b.created_at || b.createdAt || b.timestamp || b.date || 0
      ).getTime();

      return dateB - dateA;
    })
    .slice(0, 5);

  const convertedLeads = filteredLeads.filter((lead) =>
    ["converted", "closed", "won"].includes(
      String(lead.status || "").toLowerCase()
    )
  ).length;

  const newLeads = filteredLeads.filter((lead) =>
    ["new", ""].includes(String(lead.status || "").toLowerCase())
  ).length;

  const contactedLeads = filteredLeads.filter((lead) =>
    ["contacted", "follow-up", "follow up", "in progress"].includes(
      String(lead.status || "").toLowerCase()
    )
  ).length;

  const campaignPercentage = totalContent
    ? (campaigns / totalContent) * 100
    : 0;

  const pitchPercentage = totalContent
    ? (pitches / totalContent) * 100
    : 0;

  const cards = [
    {
      label: "Total Leads",
      value: filteredLeads.length,
      detail: "Customer records",
      icon: Users,
      color: "text-cyan-300",
      bg: "bg-cyan-400/10",
      border: "border-cyan-400/20",
    },
    {
      label: "Campaigns Created",
      value: campaigns,
      detail: "Generated campaigns",
      icon: Megaphone,
      color: "text-violet-300",
      bg: "bg-violet-400/10",
      border: "border-violet-400/20",
    },
    {
      label: "Sales Pitches",
      value: pitches,
      detail: "AI-generated pitches",
      icon: MessageSquare,
      color: "text-amber-300",
      bg: "bg-amber-400/10",
      border: "border-amber-400/20",
    },
    {
      label: "Conversion Rate",
      value: `${stats.conversion}%`,
      detail: "Backend analytics",
      icon: TrendingUp,
      color: "text-emerald-300",
      bg: "bg-emerald-400/10",
      border: "border-emerald-400/20",
    },
  ];

  const guidance =
    filteredLeads.length === 0
      ? {
          title: "Build your customer database",
          description:
            "Start by adding leads. Your AI workspace can then help organize and understand your customer opportunities.",
          action: "Open Lead Management",
          href: "/leads",
        }
      : convertedLeads === 0
      ? {
          title: "Turn opportunities into customers",
          description:
            "Review your lead pipeline, understand customer needs and create personalized sales pitches.",
          action: "Create a Sales Pitch",
          href: "/sales-pitch",
        }
      : {
          title: "Explore your business performance",
          description:
            "Review your customer records and use AI-generated campaigns to improve your marketing strategy.",
          action: "Explore Analytics",
          href: "/analytics",
        };

  const quickActions = [
    {
      title: "Create Campaign",
      description: "Generate AI marketing content",
      icon: Megaphone,
      href: "/campaign-generator",
      color: "text-violet-300",
      bg: "bg-violet-400/10",
    },
    {
      title: "Generate Sales Pitch",
      description: "Create personalized pitches",
      icon: MessageSquare,
      href: "/sales-pitch",
      color: "text-cyan-300",
      bg: "bg-cyan-400/10",
    },
    {
      title: "Manage Leads",
      description: "Review your customer database",
      icon: Users,
      href: "/leads",
      color: "text-emerald-300",
      bg: "bg-emerald-400/10",
    },
    {
      title: "View Analytics",
      description: "Explore business performance",
      icon: BarChart3,
      href: "/analytics",
      color: "text-amber-300",
      bg: "bg-amber-400/10",
    },
  ];

  return (
    <main className="min-h-screen bg-[#080d19] px-4 py-6 text-slate-100 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* HEADER */}
        <header className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-violet-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
              MarketAI Workspace
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Dashboard Overview
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Your intelligent command center for sales and marketing.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[190px] flex-1 sm:flex-none">
              <CalendarDays
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <select
                value={range}
                onChange={(e) => setRange(e.target.value)}
                className="w-full appearance-none rounded-xl border border-white/10 bg-[#111a2b] py-3 pl-10 pr-4 text-sm font-medium text-slate-200 outline-none transition focus:border-violet-400"
              >
                {ranges.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#111a2b] px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-400/50 hover:bg-[#19243a] disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-[#111a2b] text-slate-300">
              <Bell size={18} />
            </div>
          </div>
        </header>

        {/* PREMIUM AI HERO */}
        <section className="relative isolate overflow-hidden rounded-[28px] border border-violet-400/20 bg-[#0d1028] p-7 shadow-2xl shadow-violet-950/30 sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_15%_20%,rgba(124,58,237,0.38),transparent_45%),radial-gradient(ellipse_at_85%_80%,rgba(6,182,212,0.25),transparent_45%),linear-gradient(120deg,#17113b,#10172f,#091d32)]" />

          <div className="pointer-events-none absolute inset-0 opacity-[0.13] [background-image:linear-gradient(rgba(255,255,255,0.16)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.16)_1px,transparent_1px)] [background-size:38px_38px]" />

          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[55px] border-violet-300/10 shadow-[0_0_100px_rgba(139,92,246,0.22)]" />

          <div className="pointer-events-none absolute -right-10 top-10 h-56 w-56 rounded-full bg-violet-500/20 blur-[85px]" />

          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-cyan-400/15 blur-[90px]" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-300/30 bg-violet-300/10 px-4 py-2 text-[11px] font-bold tracking-[0.2em] text-violet-200">
              <Sparkles size={14} />
              THE FUTURE OF SMARTER MARKETING
            </div>

            <h2 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-5xl lg:text-6xl">
              Think Smarter.
              <span className="block bg-gradient-to-r from-violet-300 via-fuchsia-200 to-cyan-300 bg-clip-text text-transparent">
                Market Better.
              </span>
              <span className="block text-white">
                Grow Faster.
              </span>
            </h2>

            <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
              One intelligent platform to discover opportunities,
              create high-impact campaigns, understand customers
              and accelerate business growth with the power of AI.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="/campaign-generator"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-900/40 transition hover:-translate-y-1 hover:from-violet-500 hover:to-indigo-400"
              >
                <Sparkles size={17} />
                Launch AI Campaign
                <ArrowUpRight size={17} />
              </a>

              <a
                href="/analytics"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.07] px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-cyan-300/40 hover:bg-white/10"
              >
                Explore Intelligence
                <ArrowRight size={17} />
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-6 text-xs font-medium text-slate-300">
              <span className="flex items-center gap-2">
                <BrainCircuit size={16} className="text-violet-300" />
                Generative AI
              </span>

              <span className="flex items-center gap-2">
                <Target size={16} className="text-cyan-300" />
                Smart Lead Intelligence
              </span>

              <span className="flex items-center gap-2">
                <TrendingUp size={16} className="text-emerald-300" />
                Growth Insights
              </span>
            </div>
          </div>

          {/* DECORATIVE AI VISUAL */}
          <div className="pointer-events-none absolute right-12 top-1/2 hidden -translate-y-1/2 lg:block">
            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border border-violet-300/20 bg-white/[0.025] shadow-[0_0_90px_rgba(139,92,246,0.15)] backdrop-blur-sm">
              <div className="absolute inset-5 rounded-full border border-cyan-300/20" />
              <div className="absolute inset-10 rounded-full border border-violet-300/20" />

              <div className="flex h-28 w-28 items-center justify-center rounded-3xl border border-violet-200/30 bg-gradient-to-br from-violet-500/30 to-cyan-400/20 text-violet-100 shadow-[0_0_55px_rgba(139,92,246,0.35)]">
                <BrainCircuit size={58} strokeWidth={1.2} />
              </div>

              <Sparkles
                className="absolute right-7 top-10 text-cyan-200"
                size={23}
              />

              <Zap
                className="absolute bottom-9 left-8 text-violet-200"
                size={22}
              />

              <div className="absolute -right-2 bottom-16 h-3 w-3 rounded-full bg-cyan-300 shadow-[0_0_20px_#67e8f9]" />
            </div>
          </div>
        </section>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/10 px-4 py-3 text-sm text-amber-200">
            <Activity size={17} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {/* KPI CARDS */}
        <section>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-white">
                Business Performance
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your workspace metrics and activity.
              </p>
            </div>

            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-600">
              Live workspace data
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;

              return (
                <article
                  key={card.label}
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111a2b] p-5 transition duration-300 hover:-translate-y-1 hover:border-violet-300/30 hover:bg-[#151f33]"
                >
                  <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-violet-500/[0.04] blur-2xl transition group-hover:bg-violet-500/10" />

                  <div className="relative flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-400">
                      {card.label}
                    </span>

                    <div className={`rounded-xl border p-3 ${card.bg} ${card.color} ${card.border}`}>
                      <Icon size={19} />
                    </div>
                  </div>

                  <div className="relative mt-6">
                    <p className="text-3xl font-bold tracking-tight text-white">
                      {loading ? "—" : card.value}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                      {card.detail}
                    </p>
                  </div>

                  <div className="mt-5 h-px bg-gradient-to-r from-violet-400/30 to-transparent" />

                  <p className="mt-3 text-[11px] font-medium uppercase tracking-wider text-slate-600">
                    MarketAI Intelligence
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* ANALYTICS */}
        <section className="grid grid-cols-1 gap-5 2xl:grid-cols-5">
          {/* CONTENT ANALYTICS */}
          <article className="rounded-2xl border border-white/[0.08] bg-[#111a2b] p-6 2xl:col-span-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="rounded-lg bg-violet-400/10 p-2 text-violet-300">
                    <BarChart3 size={19} />
                  </div>

                  <h2 className="text-lg font-bold text-white">
                    Content Analytics
                  </h2>
                </div>

                <p className="mt-2 text-sm text-slate-500">
                  Breakdown of your generated AI content.
                </p>
              </div>

              <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400">
                {range === "all"
                  ? "All time"
                  : range === "7d"
                  ? "Last 7 days"
                  : "Last 30 days"}
              </span>
            </div>

            <div className="mt-8 grid grid-cols-1 items-center gap-8 md:grid-cols-2">
              <div
                className="mx-auto flex h-48 w-48 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#a78bfa 0% ${campaignPercentage}%, #22d3ee ${campaignPercentage}% 100%)`,
                }}
              >
                <div className="flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#111a2b]">
                  <span className="text-3xl font-bold text-white">
                    {loading ? "—" : totalContent}
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    Total content
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-violet-400" />
                      Campaigns
                    </span>

                    <span className="font-bold text-white">
                      {loading ? "—" : campaigns}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-violet-400 transition-all duration-700"
                      style={{ width: `${campaignPercentage}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
                      Sales Pitches
                    </span>

                    <span className="font-bold text-white">
                      {loading ? "—" : pitches}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                    <div
                      className="h-full rounded-full bg-cyan-400 transition-all duration-700"
                      style={{ width: `${pitchPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <p className="text-xs text-slate-500">
                    Total generated content
                  </p>

                  <p className="mt-1 text-2xl font-bold text-white">
                    {loading ? "—" : totalContent}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Campaigns and sales pitches in your history
                  </p>
                </div>
              </div>
            </div>
          </article>

          {/* LEAD PIPELINE */}
          <article className="rounded-2xl border border-white/[0.08] bg-[#111a2b] p-6 2xl:col-span-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-cyan-400/10 p-2 text-cyan-300">
                <Users size={19} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">
                  Lead Pipeline
                </h2>

                <p className="text-xs text-slate-500">
                  Current lead status breakdown
                </p>
              </div>
            </div>

            <div className="mt-7 space-y-5">
              {[
                {
                  label: "New Leads",
                  value: newLeads,
                  color: "bg-cyan-400",
                },
                {
                  label: "Contacted",
                  value: contactedLeads,
                  color: "bg-violet-400",
                },
                {
                  label: "Converted",
                  value: convertedLeads,
                  color: "bg-emerald-400",
                },
              ].map((item) => {
                const percentage = filteredLeads.length
                  ? (item.value / filteredLeads.length) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm text-slate-400">
                        {item.label}
                      </span>

                      <span className="text-sm font-bold text-white">
                        {loading ? "—" : item.value}
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-700`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/[0.07] pt-5">
              <div>
                <p className="text-xs text-slate-500">Total records</p>
                <p className="mt-1 text-2xl font-bold text-white">
                  {loading ? "—" : filteredLeads.length}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Converted records</p>
                <p className="mt-1 text-2xl font-bold text-emerald-300">
                  {loading ? "—" : convertedLeads}
                </p>
              </div>
            </div>

            <a
              href="/leads"
              className="mt-5 flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm font-semibold text-slate-300 transition hover:border-cyan-300/30 hover:text-cyan-200"
            >
              Manage all leads
              <ChevronRight size={17} />
            </a>
          </article>
        </section>

        {/* QUICK ACTIONS */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-bold text-white">
              Quick Actions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Access your most-used workspace tools.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            {quickActions.map((action) => {
              const Icon = action.icon;

              return (
                <a
                  key={action.title}
                  href={action.href}
                  className="group flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#111a2b] p-5 transition duration-200 hover:-translate-y-1 hover:border-violet-300/30 hover:bg-[#151f33]"
                >
                  <div className={`rounded-xl p-3 ${action.bg} ${action.color}`}>
                    <Icon size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-bold text-white">
                      {action.title}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      {action.description}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="shrink-0 text-slate-600 transition group-hover:text-violet-300"
                  />
                </a>
              );
            })}
          </div>
        </section>

        {/* AI GUIDANCE AND BUSINESS SNAPSHOT */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <article className="relative overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-[#201a42] to-[#151b30] p-6">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-400/[0.08] blur-3xl" />

            <div className="relative">
              <div className="flex items-center gap-2 text-violet-300">
                <BrainCircuit size={19} />

                <span className="text-xs font-bold uppercase tracking-[0.18em]">
                  Workspace Guidance
                </span>
              </div>

              <h2 className="mt-4 text-xl font-bold text-white">
                {guidance.title}
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-300">
                {guidance.description}
              </p>

              <a
                href={guidance.href}
                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-violet-300 transition hover:text-white"
              >
                {guidance.action}
                <ArrowRight size={16} />
              </a>
            </div>
          </article>

          <article className="rounded-2xl border border-white/[0.08] bg-[#111a2b] p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-400/10 p-3 text-amber-300">
                <Lightbulb size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-white">
                  Business Snapshot
                </h2>

                <p className="text-xs text-slate-500">
                  Based on currently available workspace data
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <CircleCheck size={15} className="text-emerald-300" />
                  <span className="text-xs">Converted leads</span>
                </div>

                <p className="mt-3 text-2xl font-bold text-white">
                  {loading ? "—" : convertedLeads}
                </p>
              </div>

              <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <Clock3 size={15} className="text-amber-300" />
                  <span className="text-xs">Pending leads</span>
                </div>

                <p className="mt-3 text-2xl font-bold text-white">
                  {loading
                    ? "—"
                    : filteredLeads.length - convertedLeads}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs leading-5 text-slate-500">
              These figures summarize your available lead records.
              They are not predictions of future sales.
            </p>
          </article>
        </section>

        {/* RECENT ACTIVITY */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#111a2b] p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Activity size={19} className="text-violet-300" />

                <h2 className="text-lg font-bold text-white">
                  Recent Activity
                </h2>
              </div>

              <p className="mt-1 text-sm text-slate-500">
                Your latest generated marketing content.
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search activities..."
                className="w-full rounded-xl border border-white/10 bg-[#0b1220] py-2.5 pl-9 pr-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-violet-400"
              />
            </div>
          </div>

          <div className="mt-5 divide-y divide-white/[0.06]">
            {recentActivities.length > 0 ? (
              recentActivities.map((item, index) => {
                const isCampaign = item.type === "Campaign";

                return (
                  <div
                    key={item.id || index}
                    className="flex items-center gap-4 py-4 first:pt-2 last:pb-2"
                  >
                    <div
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        isCampaign
                          ? "bg-violet-400/10 text-violet-300"
                          : "bg-cyan-400/10 text-cyan-300"
                      }`}
                    >
                      {isCampaign ? (
                        <Megaphone size={19} />
                      ) : (
                        <MessageSquare size={19} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-200">
                        {item.title || item.type || "Generated Content"}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.type || "Workspace activity"}
                      </p>
                    </div>

                    <span className="hidden rounded-full border border-emerald-400/15 bg-emerald-400/[0.07] px-3 py-1 text-xs font-semibold text-emerald-300 sm:inline-flex">
                      Generated
                    </span>

                    <ArrowUpRight
                      size={17}
                      className="shrink-0 text-slate-600"
                    />
                  </div>
                );
              })
            ) : (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.04] text-slate-500">
                  <Sparkles size={22} />
                </div>

                <p className="mt-3 text-sm font-semibold text-slate-300">
                  {search ? "No matching activities" : "No activity yet"}
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Your generated campaigns and sales pitches will appear here.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] pt-5 text-xs text-slate-600 sm:flex-row">
          <p>MarketAI · AI Sales & Marketing Intelligence</p>

          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>Workspace dashboard</span>
          </div>
        </footer>

      </div>
    </main>
  );
}

export default Dashboard;

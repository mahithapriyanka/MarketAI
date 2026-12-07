
import { useEffect, useMemo, useState } from "react";
import {
  Users,
  TrendingUp,
  UserCheck,
  Target,
  RefreshCw,
  BrainCircuit,
  Sparkles,
  ArrowUpRight,
  BarChart3,
  Activity,
  MousePointerClick,
  CheckCircle2,
  Clock3,
  Layers3,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

function GlassCard({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-white/[0.08] bg-[#15172A] p-5 shadow-lg shadow-black/10 ${className}`}>
      {children}
    </div>
  );
}

function MetricCard({ title, value, description, icon: Icon, color }) {
  return (
    <GlassCard className="relative overflow-hidden transition hover:-translate-y-1 hover:border-violet-400/30">
      <div
        className="absolute -right-8 -top-8 h-28 w-28 rounded-full opacity-10 blur-2xl"
        style={{ background: color }}
      />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{title}</p>
          <h2 className="mt-3 text-3xl font-bold text-white">{value}</h2>
        </div>
        <div
          className="rounded-xl p-3"
          style={{ background: `${color}20`, color }}
        >
          <Icon size={22} />
        </div>
      </div>
      <p className="mt-4 text-xs text-slate-500">{description}</p>
    </GlassCard>
  );
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);

  async function fetchAnalytics() {
    try {
      setError("");
      setLoading(true);

      const response = await fetch(`${API_URL}/api/analytics`);

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const result = await response.json();
      setData(result);
      setLastUpdated(new Date());
    } catch {
      setError("Unable to load analytics. Check your backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const sourcePerformance = useMemo(
    () => data?.source_performance || [],
    [data]
  );

  const maxTotal = Math.max(
    1,
    ...sourcePerformance.map((item) => Number(item.total || 0))
  );

  const totalLeads = Number(data?.total_leads || 0);
  const newLeads = Number(data?.new_leads || 0);
  const contactedLeads = Number(data?.contacted_leads || 0);
  const convertedLeads = Number(data?.converted_leads || 0);
  const conversionRate = Number(data?.conversion_rate || 0);

  const funnel = [
    { label: "New Leads", value: newLeads, color: "#A78BFA" },
    { label: "Contacted Leads", value: contactedLeads, color: "#42D9E8" },
    { label: "Converted Leads", value: convertedLeads, color: "#34D399" },
  ];

  if (loading && !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#0B0D19] text-slate-300">
        <div className="text-center">
          <RefreshCw className="mx-auto mb-4 animate-spin text-violet-400" size={30} />
          <p>Preparing your intelligence dashboard...</p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="min-h-screen bg-[#0B0D19] p-6 text-white">
        <GlassCard>
          <p className="text-rose-300">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="mt-4 rounded-xl bg-violet-600 px-5 py-2 text-sm font-semibold hover:bg-violet-500"
          >
            Try Again
          </button>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="min-h-screen space-y-8 bg-[#0B0D19] p-4 text-white sm:p-6 lg:p-8">

      {/* HEADER */}
      <div className="relative overflow-hidden rounded-3xl border border-violet-400/20 bg-[#15152C] p-6 sm:p-8">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(124,87,255,0.25),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(48,207,224,0.13),transparent_45%)]" />

        <div className="relative">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs text-violet-200">
                <Sparkles size={14} />
                MARKETAI INTELLIGENCE
              </div>

              <h1 className="text-3xl font-bold sm:text-4xl">
                Analytics &{" "}
                <span className="bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent">
                  Performance Center
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
                Explore lead performance, understand customer acquisition
                and discover meaningful business insights from your data.
              </p>
            </div>

            <button
              onClick={fetchAnalytics}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-4 py-3 text-sm font-medium transition hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh Data
            </button>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 text-xs text-slate-400">
            <span className="flex items-center gap-2 text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Database Connected
            </span>
            <span>•</span>
            <span>
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString()}`
                : "Live database information"}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-3 text-sm text-rose-300">
          {error} Showing the last successfully loaded data.
        </div>
      )}

      {/* KPI CARDS */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-400">
            Performance Metrics
          </p>
          <h2 className="mt-2 text-xl font-bold">Business at a Glance</h2>
          <p className="mt-1 text-sm text-slate-400">
            Key indicators calculated from your lead database.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Total Leads"
            value={totalLeads.toLocaleString("en-IN")}
            description="Total leads in your database"
            icon={Users}
            color="#A78BFA"
          />
          <MetricCard
            title="New Leads"
            value={newLeads.toLocaleString("en-IN")}
            description="Leads with new status"
            icon={UserCheck}
            color="#42D9E8"
          />
          <MetricCard
            title="Converted Leads"
            value={convertedLeads.toLocaleString("en-IN")}
            description="Successfully converted leads"
            icon={TrendingUp}
            color="#34D399"
          />
          <MetricCard
            title="Conversion Rate"
            value={`${conversionRate}%`}
            description="Converted leads as a share of total leads"
            icon={Target}
            color="#FBBF75"
          />
        </div>
      </section>

      {/* SOURCE PERFORMANCE */}
      <section className="grid gap-5 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Lead Source Intelligence</h2>
              <p className="mt-1 text-sm text-slate-400">
                Compare lead volume and conversions by source.
              </p>
            </div>
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
              <BarChart3 size={21} />
            </div>
          </div>

          {sourcePerformance.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              No source performance data available yet.
            </p>
          ) : (
            <div className="space-y-6">
              {sourcePerformance.map((item) => {
                const total = Number(item.total || 0);
                const converted = Number(item.converted || 0);
                const rate = Number(item.conversion_rate || 0);

                return (
                  <div key={item.source}>
                    <div className="mb-2 flex flex-wrap justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-200">{item.source}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {converted} converted out of {total} leads
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-white">{rate}%</p>
                        <p className="text-xs text-slate-500">Conversion</p>
                      </div>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-700"
                        style={{ width: `${(total / maxTotal) * 100}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>

        {/* CONVERSION RATE */}
        <GlassCard className="flex flex-col items-center justify-center text-center">
          <div className="mb-4 rounded-2xl bg-emerald-400/10 p-4 text-emerald-300">
            <Target size={27} />
          </div>
          <p className="text-sm text-slate-400">Overall Conversion Rate</p>
          <h2 className="mt-3 text-5xl font-bold text-white">
            {conversionRate}%
          </h2>
          <p className="mt-3 max-w-xs text-xs leading-5 text-slate-500">
            Calculated using converted leads divided by total leads.
          </p>

          <div className="mt-6 w-full border-t border-white/[0.07] pt-5">
            <div className="flex justify-between text-sm">
              <span className="text-slate-400">Converted</span>
              <span className="font-semibold text-emerald-300">
                {convertedLeads}
              </span>
            </div>
            <div className="mt-3 flex justify-between text-sm">
              <span className="text-slate-400">Not converted</span>
              <span className="font-semibold text-slate-200">
                {Math.max(0, totalLeads - convertedLeads)}
              </span>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* LEAD FUNNEL */}
      <section>
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400">
            Customer Journey
          </p>
          <h2 className="mt-2 text-xl font-bold">Lead Status Breakdown</h2>
          <p className="mt-1 text-sm text-slate-400">
            Understand the current distribution of your leads.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {funnel.map((item, index) => (
            <GlassCard key={item.label}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-400">{item.label}</p>
                  <h3 className="mt-3 text-3xl font-bold text-white">
                    {item.value}
                  </h3>
                </div>
                <div
                  className="rounded-xl p-3"
                  style={{
                    color: item.color,
                    background: `${item.color}20`,
                  }}
                >
                  {index === 0 ? (
                    <Users size={22} />
                  ) : index === 1 ? (
                    <MousePointerClick size={22} />
                  ) : (
                    <CheckCircle2 size={22} />
                  )}
                </div>
              </div>
              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full"
                  style={{
                    background: item.color,
                    width: `${totalLeads ? (item.value / totalLeads) * 100 : 0}%`,
                  }}
                />
              </div>
              <p className="mt-2 text-xs text-slate-500">
                {totalLeads
                  ? `${((item.value / totalLeads) * 100).toFixed(1)}% of total leads`
                  : "No lead data"}
              </p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* PERFORMANCE SUMMARY */}
      <section>
        <div className="mb-5">
          <h2 className="text-xl font-bold">Performance Summary</h2>
          <p className="mt-1 text-sm text-slate-400">
            A detailed snapshot of your current lead pipeline.
          </p>
        </div>

        <GlassCard className="overflow-hidden p-0">
          <div className="grid divide-y divide-white/[0.07] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <div className="flex items-center gap-2 text-violet-300">
                <Layers3 size={18} />
                <span className="text-sm">New Leads</span>
              </div>
              <p className="mt-3 text-3xl font-bold">{newLeads}</p>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-cyan-300">
                <Activity size={18} />
                <span className="text-sm">Contacted Leads</span>
              </div>
              <p className="mt-3 text-3xl font-bold">{contactedLeads}</p>
            </div>
            <div className="p-5">
              <div className="flex items-center gap-2 text-emerald-300">
                <CheckCircle2 size={18} />
                <span className="text-sm">Converted Leads</span>
              </div>
              <p className="mt-3 text-3xl font-bold">{convertedLeads}</p>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* AI INSIGHTS */}
      <section>
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3 text-violet-300">
            <BrainCircuit size={23} />
          </div>
          <div>
            <h2 className="text-xl font-bold">Business Intelligence Insights</h2>
            <p className="text-sm text-slate-400">
              Observations generated from your available database metrics.
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <GlassCard>
            <div className="flex items-center gap-2 text-violet-300">
              <Sparkles size={19} />
              <h3 className="font-semibold text-white">Lead Performance</h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {totalLeads
                ? `Your database contains ${totalLeads} leads, with ${convertedLeads} currently marked as converted. Review lead status regularly to identify follow-up opportunities.`
                : "Add leads to your database to begin analyzing your sales performance."}
            </p>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center gap-2 text-cyan-300">
              <TrendingUp size={19} />
              <h3 className="font-semibold text-white">Acquisition Insights</h3>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              {sourcePerformance.length
                ? `Your data contains ${sourcePerformance.length} lead sources. ${
                    sourcePerformance.reduce(
                      (best, current) =>
                        Number(current.total || 0) > Number(best.total || 0)
                          ? current
                          : best,
                      sourcePerformance[0]
                    ).source
                  } currently contributes the highest number of leads.`
                : "Lead source information will help identify your strongest acquisition channels."}
            </p>
          </GlassCard>
        </div>
      </section>

      {/* FOOTER */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] py-5 text-xs text-slate-500">
        <span>MarketAI · Analytics & Intelligence</span>
        <span className="flex items-center gap-2">
          <Clock3 size={13} />
          Data retrieved from your backend
        </span>
      </div>
    </div>
  );
}

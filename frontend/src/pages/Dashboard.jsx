
import { useEffect, useState } from "react";
import {
  Megaphone,
  Users,
  TrendingUp,
  MessageSquare,
  ArrowUpRight,
  Sparkles,
  Target,
  Activity,
  Lightbulb,
  BarChart3,
  Zap,
  RefreshCw
} from "lucide-react";

function Dashboard() {
  const [stats, setStats] = useState({
    campaigns: 0,
    leads: 0,
    pitches: 0,
    conversion: 0
  });

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [leadsResponse, analyticsResponse] = await Promise.all([
          fetch("https://marketai-kwq2.onrender.com/api/leads"),
          fetch("https://marketai-kwq2.onrender.com/api/analytics")
        ]);

        let leads = [];
        let conversion = 0;

        if (leadsResponse.ok) {
          const data = await leadsResponse.json();
          leads = Array.isArray(data) ? data : data.leads || [];
        }

        if (analyticsResponse.ok) {
          const data = await analyticsResponse.json();
          conversion = Number(
            data.conversion_rate ??
            data.conversionRate ??
            data.conversion ??
            0
          );
        }

        const savedHistory = JSON.parse(
          localStorage.getItem("marketai_history") || "[]"
        );

        setHistory(savedHistory);

        setStats({
          campaigns: savedHistory.filter(
            item => item.type === "Campaign"
          ).length,
          leads: leads.length,
          pitches: savedHistory.filter(
            item => item.type === "Sales Pitch"
          ).length,
          conversion
        });
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  const statCards = [
    {
      title: "Total Campaigns",
      value: stats.campaigns,
      icon: Megaphone,
      color: "bg-violet-100 text-violet-600",
      description: "Campaigns generated"
    },
    {
      title: "Total Leads",
      value: stats.leads,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
      description: "Leads in your database"
    },
    {
      title: "Sales Pitches",
      value: stats.pitches,
      icon: MessageSquare,
      color: "bg-orange-100 text-orange-600",
      description: "Pitches generated"
    },
    {
      title: "Conversion Rate",
      value: `${stats.conversion}%`,
      icon: TrendingUp,
      color: "bg-green-100 text-green-600",
      description: "Lead conversion performance"
    }
  ];

  const totalActivities = stats.campaigns + stats.pitches;

  const campaignPercentage = totalActivities
    ? (stats.campaigns / totalActivities) * 100
    : 0;

  const pitchPercentage = totalActivities
    ? (stats.pitches / totalActivities) * 100
    : 0;

  const recentActivities = history.slice(-5).reverse();

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 space-y-8">

      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-indigo-700 to-blue-700 p-7 sm:p-10 text-white shadow-xl">
        <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 h-32 w-32 rounded-full bg-purple-300/20 blur-2xl" />

        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
            <Sparkles size={15} />
            AI POWERED BUSINESS INTELLIGENCE
          </div>

          <h1 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight">
            Welcome to MarketAI
          </h1>

          <p className="mt-3 max-w-xl text-sm sm:text-base leading-7 text-indigo-100">
            Your intelligent sales and marketing workspace.
            Generate campaigns, understand leads and discover
            smarter business opportunities.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 shadow-lg">
            <Zap size={17} />
            Your business growth starts here
          </div>
        </div>
      </div>

      {/* Section Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800">
            Business Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your sales and marketing performance.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-green-600 bg-green-50 px-4 py-2 rounded-full w-fit">
          <Activity size={15} />
          Live dashboard data
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-violet-200"
            >
              <div className="flex items-center justify-between">
                <div className={`rounded-xl p-3 ${stat.color}`}>
                  <Icon size={24} />
                </div>

                <ArrowUpRight
                  size={19}
                  className="text-slate-300 group-hover:text-violet-600 transition"
                />
              </div>

              <h3 className="mt-5 text-3xl font-bold text-slate-800">
                {loading ? "..." : stat.value}
              </h3>

              <p className="mt-1 text-sm font-semibold text-slate-600">
                {stat.title}
              </p>

              <p className="mt-2 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

        <div className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Marketing Activity
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your AI-generated marketing content.
              </p>
            </div>

            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <BarChart3 size={22} />
            </div>
          </div>

          <div className="mt-8 space-y-7">

            <div>
              <div className="mb-3 flex justify-between text-sm">
                <span className="font-medium text-slate-600">
                  Campaigns
                </span>
                <span className="font-bold text-slate-800">
                  {loading ? "..." : stats.campaigns}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 transition-all duration-700"
                  style={{ width: `${campaignPercentage}%` }}
                />
              </div>
            </div>

            <div>
              <div className="mb-3 flex justify-between text-sm">
                <span className="font-medium text-slate-600">
                  Sales Pitches
                </span>
                <span className="font-bold text-slate-800">
                  {loading ? "..." : stats.pitches}
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-700"
                  style={{ width: `${pitchPercentage}%` }}
                />
              </div>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-violet-50 p-4">
              <p className="text-xs text-violet-600 font-medium">
                Total AI Content
              </p>
              <p className="mt-2 text-2xl font-bold text-violet-800">
                {loading ? "..." : totalActivities}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-4">
              <p className="text-xs text-blue-600 font-medium">
                Total Leads
              </p>
              <p className="mt-2 text-2xl font-bold text-blue-800">
                {loading ? "..." : stats.leads}
              </p>
            </div>
          </div>
        </div>

        {/* AI Recommendation Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 p-6 text-white shadow-lg">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-500/20 blur-3xl" />

          <div className="relative">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
              <Sparkles size={25} className="text-violet-300" />
            </div>

            <h2 className="mt-6 text-xl font-bold">
              AI Business Insights
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-300">
              Use your MarketAI tools to discover customer
              opportunities, generate targeted campaigns and
              improve your sales strategy.
            </p>

            <div className="mt-7 space-y-4">
              <div className="flex items-start gap-3">
                <Target size={19} className="mt-1 text-violet-300" />
                <p className="text-sm text-slate-200">
                  Focus on high-potential leads.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <Lightbulb size={19} className="mt-1 text-yellow-300" />
                <p className="text-sm text-slate-200">
                  Create campaigns for your target audience.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <TrendingUp size={19} className="mt-1 text-green-300" />
                <p className="text-sm text-slate-200">
                  Monitor conversion performance.
                </p>
              </div>
            </div>

            <div className="mt-7 rounded-xl border border-white/10 bg-white/10 p-4">
              <p className="text-xs font-semibold text-violet-200">
                MARKETAI SMART WORKSPACE
              </p>
              <p className="mt-2 text-sm text-slate-300">
                Make data-driven marketing decisions with AI.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Recent Activity
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Your recently generated AI content.
            </p>
          </div>

          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <RefreshCw size={20} />
          </div>
        </div>

        <div className="mt-6 space-y-3">
          {recentActivities.length > 0 ? (
            recentActivities.map((item, index) => (
              <div
                key={item.id || index}
                className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition hover:bg-slate-50"
              >
                <div className={`rounded-xl p-3 ${
                  item.type === "Campaign"
                    ? "bg-violet-100 text-violet-600"
                    : "bg-blue-100 text-blue-600"
                }`}>
                  {item.type === "Campaign"
                    ? <Megaphone size={20} />
                    : <MessageSquare size={20} />
                  }
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-800">
                    {item.title || item.type || "AI Generated Content"}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.type || "Activity"}
                  </p>
                </div>

                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-600">
                  Generated
                </span>
              </div>
            ))
          ) : (
            <div className="rounded-xl bg-slate-50 py-10 text-center">
              <Sparkles size={28} className="mx-auto text-slate-300" />
              <p className="mt-3 text-sm font-semibold text-slate-600">
                No recent activities yet
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Start generating campaigns and sales pitches to see them here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-slate-200 pt-5 text-center">
        <p className="text-xs text-slate-400">
          MarketAI • AI-Powered Sales & Marketing Intelligence Platform
        </p>
      </div>

    </div>
  );
}

export default Dashboard;


import { useEffect, useState } from "react";
import {
  Megaphone,
  Users,
  TrendingUp,
  MessageSquare,
  ArrowUpRight,
  Sparkles
} from "lucide-react";

function Dashboard() {
  const [stats, setStats] = useState({
    campaigns: 0,
    leads: 0,
    pitches: 0,
    conversion: 0
  });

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

        const history = JSON.parse(
          localStorage.getItem("marketai_history") || "[]"
        );

        setStats({
          campaigns: history.filter(item => item.type === "Campaign").length,
          leads: leads.length,
          pitches: history.filter(item => item.type === "Sales Pitch").length,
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
      color: "bg-violet-100 text-violet-600"
    },
    {
      title: "Total Leads",
      value: stats.leads,
      icon: Users,
      color: "bg-blue-100 text-blue-600"
    },
    {
      title: "Sales Pitches",
      value: stats.pitches,
      icon: MessageSquare,
      color: "bg-orange-100 text-orange-600"
    },
    {
      title: "Conversion Rate",
      value: `${stats.conversion}%`,
      icon: TrendingUp,
      color: "bg-green-100 text-green-600"
    }
  ];

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Dashboard Overview
        </h1>
        <p className="text-slate-500 mt-1">
          Monitor your sales and marketing activities.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="flex justify-between items-center">
                <div className={`p-3 rounded-xl ${stat.color}`}>
                  <Icon size={23} />
                </div>
              </div>

              <h2 className="text-2xl font-bold text-slate-800 mt-5">
                {loading ? "..." : stat.value}
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                {stat.title}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200">
          <h2 className="font-bold text-lg text-slate-800">
            Marketing Activity
          </h2>

          <p className="text-sm text-slate-500 mt-1">
            Your generated campaigns and sales pitches
          </p>

          <div className="mt-8 space-y-6">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Campaigns</span>
                <span className="font-semibold">{stats.campaigns}</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full"
                  style={{
                    width: `${stats.campaigns + stats.pitches === 0 ? 0 : stats.campaigns / (stats.campaigns + stats.pitches) * 100}%`
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-600">Sales Pitches</span>
                <span className="font-semibold">{stats.pitches}</span>
              </div>
              <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{
                    width: `${stats.campaigns + stats.pitches === 0 ? 0 : stats.pitches / (stats.campaigns + stats.pitches) * 100}%`
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-2xl p-6 text-white">
          <Sparkles size={30} />

          <h2 className="text-xl font-bold mt-5">
            AI Marketing Assistant
          </h2>

          <p className="text-sm text-violet-100 mt-3">
            Generate campaigns, create sales pitches and discover valuable customer insights with AI.
          </p>

          <div className="mt-6 bg-white/20 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2">
            Explore your AI tools
            <ArrowUpRight size={17} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;

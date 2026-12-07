
import { useEffect, useState } from "react";
import {
  Users,
  TrendingUp,
  UserCheck,
  Target,
  RefreshCw,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchAnalytics() {
    try {
      setError("");
      const response = await fetch(`${API_URL}/api/analytics`);

      if (!response.ok) {
        throw new Error("Failed to fetch analytics");
      }

      const result = await response.json();
      setData(result);
    } catch {
      setError("Unable to load analytics. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return <p className="p-6 text-gray-500">Loading analytics...</p>;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Leads",
      value: data.total_leads,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "New Leads",
      value: data.new_leads,
      icon: UserCheck,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Converted Leads",
      value: data.converted_leads,
      icon: TrendingUp,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Conversion Rate",
      value: `${data.conversion_rate}%`,
      icon: Target,
      color: "bg-orange-100 text-orange-600",
    },
  ];

  const maxTotal = Math.max(
    ...data.source_performance.map((item) => item.total),
    1
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Predictive Analytics
          </h1>
          <p className="mt-1 text-gray-500">
            Analyze lead performance using your database records.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{stat.title}</p>
                <div className={`rounded-lg p-3 ${stat.color}`}>
                  <Icon size={21} />
                </div>
              </div>

              <h2 className="mt-4 text-3xl font-bold text-gray-900">
                {stat.value}
              </h2>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-5 text-lg font-semibold text-gray-800">
          Lead Source Performance
        </h2>

        {data.source_performance.length === 0 ? (
          <p className="text-sm text-gray-500">No source data available.</p>
        ) : (
          <div className="space-y-6">
            {data.source_performance.map((item) => (
              <div key={item.source}>
                <div className="mb-2 flex flex-wrap justify-between gap-2">
                  <span className="font-medium text-gray-700">
                    {item.source}
                  </span>
                  <span className="text-sm text-gray-600">
                    {item.total} leads · {item.converted} converted ·{" "}
                    {item.conversion_rate}% conversion
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{
                      width: `${(item.total / maxTotal) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">
          Performance Summary
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">New Leads</p>
            <p className="mt-2 text-2xl font-bold text-gray-800">
              {data.new_leads}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Contacted Leads</p>
            <p className="mt-2 text-2xl font-bold text-gray-800">
              {data.contacted_leads}
            </p>
          </div>

          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-500">Converted Leads</p>
            <p className="mt-2 text-2xl font-bold text-gray-800">
              {data.converted_leads}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
        <h2 className="font-semibold text-indigo-900">
          Analytics Insight
        </h2>
        <p className="mt-2 text-sm text-indigo-800">
          Your database contains {data.total_leads} leads.
          Currently, {data.converted_leads} have converted.
          Track lead status regularly to monitor sales performance.
        </p>
      </div>
    </div>
  );
}

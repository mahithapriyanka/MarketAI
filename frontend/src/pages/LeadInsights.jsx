
import { useEffect, useState } from "react";
import {
  Users,
  UserCheck,
  TrendingUp,
  Target,
  RefreshCw,
  Sparkles,
  Brain,
  Lightbulb,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

export default function LeadInsights() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  async function fetchInsights() {
    try {
      setError("");

      const response = await fetch(`${API_URL}/api/lead-insights`);

      if (!response.ok) {
        throw new Error("Failed to fetch insights");
      }

      const result = await response.json();
      setData(result);
    } catch {
      setError("Unable to load lead insights. Check backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInsights();
  }, []);

  async function analyzeLeads() {
    try {
      setAiLoading(true);
      setAiError("");
      setAiResult(null);

      const response = await fetch(`${API_URL}/api/lead-analysis`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question:
            "Analyze my actual lead data. Explain lead performance, conversion problems, source performance, and provide practical recommendations to improve sales conversions.",
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "AI analysis failed.");
      }

      setAiResult(result);
    } catch (err) {
      setAiError(err.message || "Unable to generate AI analysis.");
    } finally {
      setAiLoading(false);
    }
  }

  if (loading) {
    return <p className="p-6 text-gray-500">Loading lead insights...</p>;
  }

  if (error) {
    return (
      <div className="space-y-4">
        <p className="text-red-600">{error}</p>
        <button
          onClick={fetchInsights}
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

  const sourceEntries = Object.entries(data.source_distribution || {});

  const maxSource = Math.max(
    ...sourceEntries.map(([, count]) => count),
    1
  );

  const statusEntries = Object.entries(data.status_distribution || {});

  const analysis = aiResult?.analysis;

  function copyAnalysis() {
    const text = JSON.stringify(aiResult, null, 2);
    navigator.clipboard.writeText(text);
  }

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Lead Insights
          </h1>
          <p className="mt-1 text-gray-500">
            Understand your customers and discover business opportunities.
          </p>
        </div>

        <button
          onClick={fetchInsights}
          className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}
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

      {/* Lead Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">

        {/* Lead Sources */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-800">
            Lead Sources
          </h2>

          {sourceEntries.length === 0 ? (
            <p className="text-sm text-gray-500">
              No lead source data available.
            </p>
          ) : (
            <div className="space-y-5">
              {sourceEntries.map(([source, count]) => (
                <div key={source}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-gray-600">{source}</span>
                    <span className="font-semibold text-gray-800">
                      {count}
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-indigo-500"
                      style={{
                        width: `${(count / maxSource) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Lead Status */}
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-gray-800">
            Lead Status Distribution
          </h2>

          {statusEntries.length === 0 ? (
            <p className="text-sm text-gray-500">
              No lead status data available.
            </p>
          ) : (
            <div className="space-y-4">
              {statusEntries.map(([status, count]) => (
                <div
                  key={status}
                  className="flex items-center justify-between rounded-lg bg-gray-50 p-4"
                >
                  <span className="font-medium text-gray-700">
                    {status}
                  </span>

                  <span className="text-xl font-bold text-indigo-600">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Lead Overview */}
      <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-5">
        <h2 className="font-semibold text-indigo-900">
          Lead Overview
        </h2>

        <p className="mt-2 text-sm text-indigo-800">
          Your database currently contains {data.total_leads} leads.
          {data.converted_leads} leads have been converted.
          Keep tracking lead status to understand your sales progress.
        </p>
      </div>

      {/* AI Lead Analysis */}
      <div className="overflow-hidden rounded-xl border border-purple-200 bg-white shadow-sm">

        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 text-white">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/20 p-3">
              <Brain size={28} />
            </div>

            <div>
              <h2 className="text-xl font-bold">
                AI-Powered Lead Analysis
              </h2>

              <p className="mt-1 text-sm text-indigo-100">
                Discover customer opportunities using Groq AI and RAG.
              </p>
            </div>
          </div>

          <button
            onClick={analyzeLeads}
            disabled={aiLoading}
            className="mt-5 flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-indigo-700 shadow hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {aiLoading ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Analyzing Leads...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Analyze My Leads
              </>
            )}
          </button>
        </div>

        <div className="p-6">

          {aiError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {aiError}
            </div>
          )}

          {!aiResult && !aiLoading && !aiError && (
            <div className="py-5 text-center">
              <Lightbulb
                size={35}
                className="mx-auto mb-3 text-purple-500"
              />

              <h3 className="font-semibold text-gray-800">
                Get intelligent business recommendations
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Click Analyze My Leads to generate an AI report based on
                your actual lead database.
              </p>
            </div>
          )}

          {aiLoading && (
            <div className="py-8 text-center">
              <RefreshCw
                size={30}
                className="mx-auto mb-3 animate-spin text-indigo-600"
              />

              <p className="font-medium text-gray-700">
                Groq AI is analyzing your leads...
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Retrieving marketing knowledge and preparing recommendations.
              </p>
            </div>
          )}

          {aiResult && (
            <div className="space-y-5">

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-gray-900">
                    AI Business Analysis
                  </h3>

                  <p className="mt-1 text-xs font-medium text-green-700">
                    {aiResult.mode}
                  </p>
                </div>

                <button
                  onClick={copyAnalysis}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Copy Analysis
                </button>
              </div>

              {aiResult.lead_statistics && (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-lg bg-blue-50 p-4">
                    <p className="text-xs text-gray-500">Total Leads</p>
                    <p className="mt-1 text-2xl font-bold text-blue-700">
                      {aiResult.lead_statistics.total_leads}
                    </p>
                  </div>

                  <div className="rounded-lg bg-green-50 p-4">
                    <p className="text-xs text-gray-500">Conversion Rate</p>
                    <p className="mt-1 text-2xl font-bold text-green-700">
                      {aiResult.lead_statistics.conversion_rate}%
                    </p>
                  </div>
                </div>
              )}

              {analysis && (
                <div className="space-y-4">

                  {Object.entries(analysis).map(([key, value]) => {
                    if (
                      key === "mode" ||
                      key === "lead_statistics"
                    ) {
                      return null;
                    }

                    const heading = key
                      .replace(/_/g, " ")
                      .replace(/\b\w/g, (char) => char.toUpperCase());

                    return (
                      <div
                        key={key}
                        className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                      >
                        <h4 className="mb-2 font-semibold text-gray-800">
                          {heading}
                        </h4>

                        <p className="whitespace-pre-line text-sm leading-7 text-gray-600">
                          {typeof value === "string"
                            ? value
                            : JSON.stringify(value, null, 2)}
                        </p>
                      </div>
                    );
                  })}

                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

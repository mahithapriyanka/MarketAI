
import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Megaphone,
  MessageSquareText,
  BrainCircuit,
  Clock,
  Trash2,
  History as HistoryIcon,
  RefreshCw,
} from "lucide-react";

// Local testing: use the same backend as CompetitorAnalysis.jsx
const API_URL = "http://127.0.0.1:8000";

function formatDate(value) {
  if (!value) return "Date unavailable";

  let dateValue = value;

  if (
    typeof dateValue === "string" &&
    !dateValue.endsWith("Z") &&
    !/[+-]\d{2}:\d{2}$/.test(dateValue)
  ) {
    dateValue = dateValue.replace(" ", "T") + "Z";
  }

  const date = new Date(dateValue);

  return Number.isNaN(date.getTime())
    ? "Date unavailable"
    : date.toLocaleString();
}

function parseValue(value, fallback = {}) {
  if (!value) return fallback;

  if (typeof value === "object") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function readableReport(value) {
  const report = parseValue(value, "");

  if (typeof report === "string") return report;

  if (Array.isArray(report)) {
    return report.map((item) =>
      typeof item === "string" ? item : JSON.stringify(item, null, 2)
    ).join("\n\n");
  }

  if (report && typeof report === "object") {
    return Object.entries(report)
      .map(([key, section]) => {
        const heading = key
          .replace(/_/g, " ")
          .replace(/\b\w/g, (letter) => letter.toUpperCase());

        const content =
          typeof section === "string"
            ? section
            : JSON.stringify(section, null, 2);

        return `${heading}\n${content}`;
      })
      .join("\n\n");
  }

  return String(report || "No analysis details available.");
}

export default function History() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [
        campaignResponse,
        pitchResponse,
        competitorResponse,
      ] = await Promise.all([
        fetch(`${API_URL}/api/campaigns`),
        fetch(`${API_URL}/api/sales-pitches`),
        fetch(`${API_URL}/api/competitor-analysis-history`),
      ]);

      if (!campaignResponse.ok) {
        throw new Error("Unable to fetch campaigns from database.");
      }

      if (!pitchResponse.ok) {
        throw new Error("Unable to fetch sales pitches from database.");
      }

      if (!competitorResponse.ok) {
        throw new Error("Unable to fetch competitor analysis history.");
      }

      const [campaignData, pitchData, competitorData] =
        await Promise.all([
          campaignResponse.json(),
          pitchResponse.json(),
          competitorResponse.json(),
        ]);

      const campaigns = Array.isArray(campaignData)
        ? campaignData
        : campaignData.campaigns || [];

      const pitches = Array.isArray(pitchData)
        ? pitchData
        : pitchData.sales_pitches || pitchData.pitches || [];

      const competitorHistory = Array.isArray(competitorData)
        ? competitorData
        : competitorData.history || [];

      const formattedCampaigns = campaigns.map((campaign) => {
        const details = parseValue(campaign.campaign_data, {});

        const description = [
          `Product: ${campaign.product || details.product || "N/A"}`,
          `Audience: ${campaign.audience || details.audience || "N/A"}`,
          `Platform: ${campaign.platform || details.platform || "N/A"}`,
          `Goal: ${campaign.goal || details.goal || "N/A"}`,
          `Tone: ${details.tone || "N/A"}`,
          `Campaign Type: ${details.campaign_type || "N/A"}`,
          "",
          "TAGLINE",
          details.tagline || "",
          "",
          "CONTENT IDEA",
          details.content_idea || "",
          "",
          "CAPTION",
          details.caption || "",
          "",
          "CALL TO ACTION",
          details.call_to_action || "",
        ].join("\n");

        return {
          id: `campaign-${campaign.id}`,
          databaseId: campaign.id,
          type: "Campaign",
          title: campaign.campaign_title || "Marketing Campaign",
          description,
          date: formatDate(campaign.created_at),
          created_at: campaign.created_at,
        };
      });

      const formattedPitches = pitches.map((pitch) => ({
        id: `pitch-${pitch.id}`,
        databaseId: pitch.id,
        type: "Sales Pitch",
        title: pitch.product || "Sales Pitch",
        description: [
          `Customer: ${pitch.customer || "N/A"}`,
          `Benefits: ${pitch.benefits || "N/A"}`,
          `Tone: ${pitch.tone || "N/A"}`,
          "",
          "GENERATED SALES PITCH",
          pitch.pitch || "",
        ].join("\n"),
        date: formatDate(pitch.created_at),
        created_at: pitch.created_at,
      }));

      const formattedCompetitorHistory = competitorHistory.map((item) => {
        const competitors = parseValue(item.competitors, []);
        const competitorNames = Array.isArray(competitors)
          ? competitors.map((competitor) =>
              typeof competitor === "string"
                ? competitor
                : competitor.name || "Unnamed competitor"
            )
          : [];

        const description = [
          `Business: ${item.business_name || "N/A"}`,
          `Business Description: ${item.business_description || "N/A"}`,
          `Competitors: ${competitorNames.join(", ") || "N/A"}`,
          `Mode: ${item.mode || "N/A"}`,
          "",
          "GENERATED COMPETITOR ANALYSIS",
          readableReport(item.analysis),
        ].join("\n");

        return {
          id: `competitor-${item.id}`,
          databaseId: item.id,
          type: "Competitor Analysis",
          title: `Competitor Analysis - ${item.business_name || "Business"}`,
          description,
          date: formatDate(item.created_at),
          created_at: item.created_at,
        };
      });

      const combinedHistory = [
        ...formattedCampaigns,
        ...formattedPitches,
        ...formattedCompetitorHistory,
      ];

      combinedHistory.sort((a, b) => {
        const dateA = new Date(
          a.created_at?.replace(" ", "T") + "Z"
        ).getTime();

        const dateB = new Date(
          b.created_at?.replace(" ", "T") + "Z"
        ).getTime();

        return (dateB || 0) - (dateA || 0);
      });

      setHistory(combinedHistory);
    } catch (err) {
      console.error("History loading error:", err);
      setError(
        err.message || "Unable to load history. Please refresh."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const deleteItem = async (id) => {
    const item = history.find((entry) => entry.id === id);

    if (!item) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete this ${item.type}?`
    );

    if (!confirmed) return;

    setDeletingId(id);
    setError("");

    try {
      let endpoint = "";

      if (item.type === "Campaign") {
        endpoint = `/api/campaigns/${item.databaseId}`;
      } else if (item.type === "Sales Pitch") {
        endpoint = `/api/sales-pitches/${item.databaseId}`;
      } else {
        endpoint = `/api/competitor-analysis-history/${item.databaseId}`;
      }

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.detail || `Failed to delete ${item.type}.`
        );
      }

      setHistory((previous) =>
        previous.filter((entry) => entry.id !== id)
      );
    } catch (err) {
      console.error("Delete error:", err);
      setError(err.message || "Unable to delete this item.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredHistory = history.filter((item) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      item.title?.toLowerCase().includes(searchText) ||
      item.description?.toLowerCase().includes(searchText);

    const matchesFilter =
      filter === "All" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            History
          </h1>
          <p className="text-slate-500 mt-1">
            View your previously generated campaigns, sales pitches
            and competitor analysis reports.
          </p>
        </div>

        <button
          onClick={loadHistory}
          disabled={loading}
          className="flex items-center justify-center gap-2 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search history..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-4 py-2.5 text-slate-700"
        >
          <option>All</option>
          <option>Campaign</option>
          <option>Sales Pitch</option>
          <option>Competitor Analysis</option>
        </select>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex justify-between items-center mb-6 gap-3">
          <h2 className="text-lg font-bold text-slate-800">
            Recent Activities
          </h2>

          <span className="text-sm text-slate-500">
            {filteredHistory.length} items
          </span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400">
            <RefreshCw
              size={30}
              className="mx-auto mb-3 animate-spin"
            />
            <p>Loading history...</p>
          </div>
        ) : filteredHistory.length > 0 ? (
          <div className="space-y-4">
            {filteredHistory.map((item) => {
              const Icon =
                item.type === "Campaign"
                  ? Megaphone
                  : item.type === "Sales Pitch"
                    ? MessageSquareText
                    : BrainCircuit;

              return (
                <div
                  key={item.id}
                  className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 hover:bg-slate-50"
                >
                  <div className="p-3 bg-blue-50 rounded-xl">
                    <Icon size={22} className="text-blue-600" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-2">
                      <h3 className="font-semibold text-slate-800">
                        {item.title}
                      </h3>

                      <span className="text-xs text-slate-400 flex items-center gap-1 shrink-0">
                        <Clock size={13} />
                        {item.date}
                      </span>
                    </div>

                    <p className="text-sm text-slate-500 mt-2 whitespace-pre-wrap break-words">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className="inline-block text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                        {item.type}
                      </span>

                      <span className="inline-block text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">
                        Database Saved
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => deleteItem(item.id)}
                    disabled={deletingId === item.id}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg disabled:opacity-50"
                    title="Delete"
                  >
                    {deletingId === item.id ? (
                      <RefreshCw
                        size={18}
                        className="animate-spin"
                      />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <HistoryIcon
              size={40}
              className="mx-auto mb-3 opacity-50"
            />
            <p className="font-semibold">No history found.</p>
            <p className="text-sm mt-2">
              Generate a campaign, sales pitch or competitor analysis
              to see it here.
            </p>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Campaigns, sales pitches and competitor analysis reports
        are loaded from the MarketAI backend database.
      </p>
    </div>
  );
}

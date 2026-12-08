
import { useState, useEffect, useCallback } from "react";
import {
  Search,
  Megaphone,
  MessageSquareText,
  Clock,
  Trash2,
  History as HistoryIcon,
  RefreshCw,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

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
      let savedHistory = [];

      try {
        savedHistory = JSON.parse(
          localStorage.getItem("marketai_history") || "[]"
        );

        if (!Array.isArray(savedHistory)) savedHistory = [];
      } catch {
        savedHistory = [];
      }

      const response = await fetch(`${API_URL}/api/sales-pitches`);

      if (!response.ok) {
        throw new Error("Unable to fetch sales pitch history.");
      }

      const data = await response.json();

      const salesPitches = Array.isArray(data)
        ? data
        : data.sales_pitches || data.pitches || [];

      const formattedPitches = salesPitches.map((pitch) => ({
        id: `database-pitch-${pitch.id}`,
        databaseId: pitch.id,
        source: "database",
        type: "Sales Pitch",
        title: pitch.product || "Sales Pitch",
        description: [
          `Customer: ${pitch.customer || "N/A"}`,
          `Benefits: ${pitch.benefits || "N/A"}`,
          `Tone: ${pitch.tone || "N/A"}`,
          "",
          "Generated Pitch:",
          pitch.pitch || "",
        ].join("\n"),
        date: pitch.created_at
          ? new Date(
              pitch.created_at.replace(" ", "T") + "Z"
            ).toLocaleString()
          : "Date unavailable",
        created_at: pitch.created_at,
      }));

      const combinedHistory = [
        ...savedHistory.map((item) => ({
          ...item,
          source: "local",
        })),
        ...formattedPitches,
      ];

      combinedHistory.sort((a, b) => {
        const dateA = new Date(
          a.created_at || a.timestamp || a.date || 0
        ).getTime();

        const dateB = new Date(
          b.created_at || b.timestamp || b.date || 0
        ).getTime();

        return dateB - dateA;
      });

      setHistory(combinedHistory);
    } catch (err) {
      console.error("History loading error:", err);
      setError("Unable to load database sales pitches. Please refresh.");

      try {
        const savedHistory = JSON.parse(
          localStorage.getItem("marketai_history") || "[]"
        );

        setHistory(
          Array.isArray(savedHistory)
            ? savedHistory.map((item) => ({
                ...item,
                source: "local",
              }))
            : []
        );
      } catch {
        setHistory([]);
      }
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
      if (item.source === "database") {
        const response = await fetch(
          `${API_URL}/api/sales-pitches/${item.databaseId}`,
          {
            method: "DELETE",
          }
        );

        if (!response.ok) {
          const result = await response.json().catch(() => ({}));
          throw new Error(
            result.detail || "Failed to delete sales pitch."
          );
        }
      } else {
        const updatedHistory = history.filter(
          (entry) => entry.id !== id
        );

        const localItems = updatedHistory
          .filter((entry) => entry.source !== "database")
          .map(({ source, ...entry }) => entry);

        localStorage.setItem(
          "marketai_history",
          JSON.stringify(localItems)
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

  const clearHistory = () => {
    const confirmed = window.confirm(
      "Clear all locally saved campaign history? Database sales pitches will remain saved."
    );

    if (!confirmed) return;

    localStorage.removeItem("marketai_history");

    setHistory((previous) =>
      previous.filter((item) => item.source === "database")
    );
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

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
            View your previously generated marketing content.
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

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">
              {filteredHistory.length} items
            </span>

            {history.some((item) => item.source !== "database") && (
              <button
                onClick={clearHistory}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Clear All
              </button>
            )}
          </div>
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
                  : MessageSquareText;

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

                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock size={13} />
                        {item.date}
                      </span>
                    </div>

                    <p className="text-sm text-slate-500 mt-1 whitespace-pre-wrap break-words">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      <span className="inline-block text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                        {item.type}
                      </span>

                      {item.source === "database" && (
                        <span className="inline-block text-xs bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full">
                          Database Saved
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => deleteItem(item.id)}
                    disabled={deletingId === item.id}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg disabled:opacity-50"
                    title="Delete"
                  >
                    {deletingId === item.id ? (
                      <RefreshCw size={18} className="animate-spin" />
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
              Generate a campaign or sales pitch to see it here.
            </p>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Campaigns are loaded from browser storage. Sales pitches are loaded from the MarketAI database.
      </p>
    </div>
  );
}

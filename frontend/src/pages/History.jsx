
import { useState, useEffect } from "react";
import {
  Search,
  Megaphone,
  MessageSquareText,
  Clock,
  Trash2,
  History as HistoryIcon,
} from "lucide-react";

export default function History() {
  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const savedHistory = JSON.parse(
      localStorage.getItem("marketai_history") || "[]"
    );
    setHistory(savedHistory);
  }, []);

  const deleteItem = (id) => {
    const updatedHistory = history.filter((item) => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem("marketai_history", JSON.stringify(updatedHistory));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem("marketai_history");
  };

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === "All" || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">History</h1>
        <p className="text-slate-500 mt-1">
          View your previously generated marketing content.
        </p>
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

      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <div className="flex justify-between items-center mb-6 gap-3">
          <h2 className="text-lg font-bold text-slate-800">
            Recent Activities
          </h2>

          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-500">
              {filteredHistory.length} items
            </span>

            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Clear All
              </button>
            )}
          </div>
        </div>

        {filteredHistory.length > 0 ? (
          <div className="space-y-4">
            {filteredHistory.map((item) => {
              const Icon =
                item.type === "Campaign" ? Megaphone : MessageSquareText;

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

                    <span className="inline-block mt-3 text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                      {item.type}
                    </span>
                  </div>

                  <button
                    onClick={() => deleteItem(item.id)}
                    className="text-red-500 hover:text-red-700 p-2"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-slate-400">
            <HistoryIcon size={40} className="mx-auto mb-3 opacity-50" />

            <p className="font-semibold">No history found.</p>

            <p className="text-sm mt-2">
              Generate a campaign or sales pitch to see it here.
            </p>
          </div>
        )}
      </div>

      <p className="text-xs text-slate-400">
        Generated campaigns and sales pitches are saved in browser storage.
      </p>
    </div>
  );
}

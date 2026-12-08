
import { useEffect, useState } from "react";
import {
  MessageSquare,
  RefreshCw,
  Trash2,
  Mail,
  User,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

// Local backend URL
const API_URL = "http://127.0.0.1:8000";

export default function SupportMessages() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMessages = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/support-messages`
      );

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid response from backend.");
      }

      setMessages(data);
    } catch (err) {
      setError(
        "Unable to load support messages. Check whether your backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/support-messages/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Status update failed.");
      }

      setMessages((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status } : item
        )
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const deleteMessage = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this message?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${API_URL}/api/support-messages/${id}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete message.");
      }

      setMessages((previous) =>
        previous.filter((item) => item.id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  const pending = messages.filter(
    (item) => item.status === "Pending"
  ).length;

  const progress = messages.filter(
    (item) => item.status === "In Progress"
  ).length;

  const resolved = messages.filter(
    (item) => item.status === "Resolved"
  ).length;

  return (
    <main className="min-h-screen space-y-7 bg-[#0B0D19] p-4 text-white sm:p-6 lg:p-8">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <MessageSquare
              className="text-violet-400"
              size={26}
            />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              Support Messages
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Manage customer questions and feedback.
            </p>
          </div>
        </div>

        <button
          onClick={fetchMessages}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-[#121629] px-4 py-2.5 text-sm transition hover:border-violet-500 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Total Messages",
            value: messages.length,
            color: "text-white",
          },
          {
            label: "Pending",
            value: pending,
            color: "text-amber-400",
          },
          {
            label: "In Progress",
            value: progress,
            color: "text-blue-400",
          },
          {
            label: "Resolved",
            value: resolved,
            color: "text-emerald-400",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-700/70 bg-[#121629] p-5"
          >
            <p className="text-sm text-slate-400">
              {item.label}
            </p>

            <h2
              className={`mt-2 text-3xl font-bold ${item.color}`}
            >
              {item.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Loading */}
      {loading && (
        <div className="rounded-2xl border border-slate-700 bg-[#121629] p-10 text-center text-slate-400">
          Loading support messages...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-red-300">
          <p className="font-semibold">{error}</p>
          <button
            onClick={fetchMessages}
            className="mt-3 rounded-lg bg-red-500/15 px-4 py-2 text-sm hover:bg-red-500/25"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && messages.length === 0 && (
        <div className="rounded-2xl border border-slate-700 bg-[#121629] p-12 text-center">
          <MessageSquare
            className="mx-auto mb-4 text-slate-500"
            size={42}
          />

          <h3 className="text-lg font-semibold">
            No Support Messages Yet
          </h3>

          <p className="mt-2 text-sm text-slate-400">
            Messages submitted through Contact Support will appear here.
          </p>
        </div>
      )}

      {/* Messages */}
      {!loading && !error && messages.length > 0 && (
        <div className="space-y-4">
          {messages.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-700/70 bg-[#121629] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {item.subject}
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-400">
                    <span className="flex items-center gap-2">
                      <User size={15} />
                      {item.name}
                    </span>

                    <span className="flex items-center gap-2">
                      <Mail size={15} />
                      {item.email}
                    </span>

                    <span className="flex items-center gap-2">
                      <Clock size={15} />
                      {item.created_at}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => deleteMessage(item.id)}
                  title="Delete message"
                  className="rounded-lg p-2 text-red-400 transition hover:bg-red-500/10"
                >
                  <Trash2 size={19} />
                </button>
              </div>

              <div className="my-5 rounded-xl bg-[#0B0D19] p-4">
                <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
                  {item.message}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm text-slate-400">
                  {item.status === "Resolved" ? (
                    <CheckCircle
                      size={17}
                      className="text-emerald-400"
                    />
                  ) : (
                    <AlertCircle
                      size={17}
                      className="text-amber-400"
                    />
                  )}
                  Message Status
                </span>

                <select
                  value={item.status}
                  onChange={(e) =>
                    updateStatus(item.id, e.target.value)
                  }
                  className="rounded-lg border border-slate-700 bg-[#0B0D19] px-3 py-2 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

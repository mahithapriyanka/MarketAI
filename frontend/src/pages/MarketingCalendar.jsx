
import { useEffect, useMemo, useState, useCallback } from "react";
import {
  CalendarDays, ChevronLeft, ChevronRight, Plus, Search,
  Camera, Users, BriefcaseBusiness, PlayCircle, Mail, Clock,
  Pencil, Trash2, X, CheckCircle2, Megaphone, CalendarCheck,
  RefreshCw,
} from "lucide-react";

// Local backend for testing
const API_URL = "https://marketai-kwq2.onrender.com";

const platforms = ["Instagram", "Facebook", "LinkedIn", "YouTube", "Email"];

const platformIcons = {
  Instagram: Camera,
  Facebook: Users,
  LinkedIn: BriefcaseBusiness,
  YouTube: PlayCircle,
  Email: Mail,
};

const emptyForm = {
  title: "",
  platform: "Instagram",
  date: "",
  time: "10:00",
  type: "Social Media Post",
  status: "Planned",
  description: "",
};

const pad = (number) => String(number).padStart(2, "0");

const dateKey = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#14182A] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{label}</p>
        <div className={`rounded-xl p-2 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
    </div>
  );
}

export default function MarketingCalendar() {
  const today = new Date();
  const todayKey = dateKey(today);

  const [events, setEvents] = useState([]);
  const [currentMonth, setCurrentMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showAllEvents, setShowAllEvents] = useState(true);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadEvents = useCallback(async () => {
    try {
      setError("");
      const response = await fetch(`${API_URL}/api/marketing-calendar`);

      if (!response.ok) {
        throw new Error("Could not load calendar activities.");
      }

      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Unable to connect to the backend.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const monthName = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const stats = useMemo(
    () => ({
      total: events.length,
      planned: events.filter((event) => event.status === "Planned").length,
      progress: events.filter((event) => event.status === "In Progress").length,
      completed: events.filter((event) => event.status === "Completed").length,
    }),
    [events]
  );

  const visibleEvents = useMemo(() => {
  return events
    .filter((event) => showAllEvents || event.date === selectedDate)
    .filter((event) => filter === "All" || event.platform === filter)
    .filter((event) =>
      event.title.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) =>
      `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
    );
}, [events, selectedDate, filter, search, showAllEvents]);

  const upcomingEvents = useMemo(() => {
    return [...events]
      .filter((event) => event.date >= todayKey)
      .sort((a, b) =>
        `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)
      )
      .slice(0, 5);
  }, [events, todayKey]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) {
      cells.push(new Date(year, month, day));
    }
    while (cells.length % 7 !== 0) cells.push(null);

    return cells;
  }, [currentMonth]);

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...emptyForm, date: selectedDate });
    setShowForm(true);
  };

  const openEditForm = (event) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      platform: event.platform,
      date: event.date,
      time: event.time,
      type: event.type,
      status: event.status,
      description: event.description || "",
    });
    setShowForm(true);
  };

  const saveEvent = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.date) return;

    try {
      setSaving(true);
      setError("");

      const isEditing = editingId !== null;
      const url = isEditing
        ? `${API_URL}/api/marketing-calendar/${editingId}`
        : `${API_URL}/api/marketing-calendar`;

      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          title: form.title.trim(),
        }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Unable to save campaign.");
      }

      await loadEvents();

      setSelectedDate(form.date);
      const parsedDate = new Date(`${form.date}T00:00:00`);
      setCurrentMonth(
        new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1)
      );

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
    } catch (err) {
      setError(err.message || "Unable to save campaign.");
    } finally {
      setSaving(false);
    }
  };

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this campaign?")) {
      return;
    }

    try {
      setError("");
      const response = await fetch(
        `${API_URL}/api/marketing-calendar/${id}`,
        { method: "DELETE" }
      );

      if (!response.ok) {
        throw new Error("Unable to delete campaign.");
      }

      await loadEvents();
    } catch (err) {
      setError(err.message || "Unable to delete campaign.");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      setError("");
      const response = await fetch(
        `${API_URL}/api/marketing-calendar/${id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to update campaign status.");
      }

      await loadEvents();
    } catch (err) {
      setError(err.message || "Unable to update status.");
    }
  };

  const statusStyle = {
    Planned: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    "In Progress": "bg-amber-500/10 text-amber-400 border-amber-500/20",
    Completed: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  };

  const changeMonth = (amount) => {
    setCurrentMonth(
      new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + amount,
        1
      )
    );
  };

  return (
    <div className="min-h-screen space-y-7 bg-[#0B1020] p-4 text-white sm:p-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400">
            <CalendarDays size={25} />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              Marketing Calendar
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Plan, schedule and manage your marketing activities.
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadEvents}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm hover:bg-white/5"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={openAddForm}
            className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold transition hover:bg-violet-500"
          >
            <Plus size={18} />
            Add Campaign
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Megaphone} label="Total Campaigns" value={stats.total} color="bg-violet-500/15 text-violet-400" />
        <StatCard icon={CalendarCheck} label="Planned" value={stats.planned} color="bg-blue-500/15 text-blue-400" />
        <StatCard icon={PlayCircle} label="In Progress" value={stats.progress} color="bg-amber-500/15 text-amber-400" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.completed} color="bg-emerald-500/15 text-emerald-400" />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.7fr_1fr]">
        <section className="rounded-2xl border border-white/10 bg-[#14182A] p-4 sm:p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">{monthName}</h2>
              <p className="mt-1 text-xs text-slate-500">
                Select a date to view scheduled campaigns
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setCurrentMonth(new Date(today.getFullYear(), today.getMonth(), 1));
                  setSelectedDate(todayKey);
                }}
                className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5"
              >
                Today
              </button>
              <button
                onClick={() => changeMonth(-1)}
                className="rounded-lg border border-white/10 p-2 hover:bg-white/5"
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => changeMonth(1)}
                className="rounded-lg border border-white/10 p-2 hover:bg-white/5"
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="py-3 text-xs font-medium text-slate-500">
                {day}
              </div>
            ))}

            {calendarDays.map((date, index) => {
              if (!date) {
                return <div key={`empty-${index}`} className="min-h-20 sm:min-h-24" />;
              }

              const key = dateKey(date);
              const dayEvents = events.filter((event) => event.date === key);
              const isSelected = key === selectedDate;
              const isToday = key === todayKey;

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  className={`min-h-20 rounded-xl border p-2 text-left transition sm:min-h-24 ${
                    isSelected
                      ? "border-violet-500 bg-violet-500/15"
                      : "border-transparent hover:border-white/10 hover:bg-white/5"
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs ${
                      isToday ? "bg-violet-600 font-semibold text-white" : "text-slate-300"
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <div className="mt-2 space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className="truncate rounded bg-violet-500/15 px-1 py-1 text-[9px] text-violet-300 sm:text-[10px]"
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <p className="text-[9px] text-slate-500">
                        +{dayEvents.length - 2} more
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#14182A] p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Scheduled Activities</h2>
              <p className="mt-1 text-xs text-slate-400">{formatDate(selectedDate)}</p>
            </div>
            <button
              onClick={openAddForm}
              className="rounded-lg bg-violet-500/15 p-2 text-violet-400 hover:bg-violet-500/25"
              aria-label="Add campaign"
            >
              <Plus size={19} />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0B1020] px-3 py-2 text-xs text-slate-300 outline-none"
            >
              <option value="All">All Platforms</option>
              {platforms.map((platform) => (
                <option key={platform} value={platform}>{platform}</option>
              ))}
            </select>

            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-[#0B1020] px-3">
              <Search size={14} className="shrink-0 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search..."
                className="w-full min-w-0 bg-transparent py-2 text-xs text-white outline-none"
              />
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-400">Loading calendar activities...</p>
            ) : visibleEvents.length === 0 ? (
              <div className="rounded-xl border border-dashed border-white/10 py-12 text-center">
                <CalendarDays size={30} className="mx-auto text-slate-600" />
                <p className="mt-3 text-sm text-slate-400">No campaigns scheduled</p>
                <p className="mt-1 text-xs text-slate-600">Add a campaign for this date.</p>
                <button
                  onClick={openAddForm}
                  className="mt-4 text-xs font-medium text-violet-400 hover:text-violet-300"
                >
                  + Add Campaign
                </button>
              </div>
            ) : (
              visibleEvents.map((event) => {
                const PlatformIcon = platformIcons[event.platform] || Megaphone;

                return (
                  <div key={event.id} className="rounded-xl border border-white/10 bg-[#0F1425] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 gap-3">
                        <div className="rounded-lg bg-violet-500/15 p-2 text-violet-400">
                          <PlatformIcon size={18} />
                        </div>
                        <div className="min-w-0">
                          <h3 className="break-words text-sm font-medium text-white">{event.title}</h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {event.platform} · {event.type}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          onClick={() => openEditForm(event)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                          aria-label="Edit campaign"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => deleteEvent(event.id)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400"
                          aria-label="Delete campaign"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {event.description && (
                      <p className="mt-3 text-xs leading-5 text-slate-400">{event.description}</p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock size={13} />
                        {event.time}
                      </span>
                      <select
                        value={event.status}
                        onChange={(e) => updateStatus(event.id, e.target.value)}
                        className={`rounded-full border px-3 py-1.5 text-[10px] outline-none ${
                          statusStyle[event.status] || statusStyle.Planned
                        }`}
                      >
                        <option value="Planned">Planned</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#14182A] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 p-2.5 text-cyan-400">
            <Clock size={19} />
          </div>
          <div>
            <h2 className="font-semibold">Upcoming Campaigns</h2>
            <p className="mt-1 text-xs text-slate-500">
              Your next scheduled marketing activities
            </p>
          </div>
        </div>

        {upcomingEvents.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No upcoming campaigns. Add your first campaign to get started.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {upcomingEvents.map((event) => {
              const PlatformIcon = platformIcons[event.platform] || Megaphone;
              return (
                <div key={event.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0F1425] p-4">
                  <div className="rounded-lg bg-cyan-500/10 p-2.5 text-cyan-400">
                    <PlatformIcon size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{event.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(event.date)} · {event.time}
                    </p>
                  </div>
                  <span className="rounded-full bg-violet-500/10 px-2 py-1 text-[10px] text-violet-300">
                    {event.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveEvent}
            className="my-auto w-full max-w-xl rounded-2xl border border-white/10 bg-[#14182A] p-5 shadow-2xl sm:p-7"
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  {editingId !== null ? "Edit Campaign" : "Add New Campaign"}
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Enter your marketing activity details.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-300">Campaign Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Summer Sale Promotion"
                  className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">Platform</label>
                  <select
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-3 py-3 text-sm text-white outline-none"
                  >
                    {platforms.map((platform) => <option key={platform}>{platform}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">Campaign Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-3 py-3 text-sm text-white outline-none"
                  >
                    {[
                      "Social Media Post", "Product Launch", "Email Marketing",
                      "Paid Advertisement", "Influencer Campaign",
                      "Content Marketing", "Promotion / Offer", "Other",
                    ].map((type) => <option key={type}>{type}</option>)}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">Date *</label>
                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-3 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">Time</label>
                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-3 py-3 text-sm text-white outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-medium text-slate-300">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B1020] px-3 py-3 text-sm text-white outline-none"
                  >
                    <option>Planned</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-medium text-slate-300">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Add campaign details or notes..."
                    className="w-full resize-none rounded-xl border border-white/10 bg-[#0B1020] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                  />
                </div>
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-slate-300 hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : editingId !== null ? "Save Changes" : "Create Campaign"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

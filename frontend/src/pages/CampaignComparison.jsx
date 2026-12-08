
import { useMemo, useState } from "react";
import {
  GitCompareArrows, Plus, Trash2, Trophy, TrendingUp,
  MousePointerClick, Users, Target, Wallet, BarChart3
} from "lucide-react";

const emptyCampaign = {
  name: "",
  platform: "Instagram",
  reach: "",
  engagement: "",
  clicks: "",
  conversions: "",
  budget: ""
};

const number = (value) => Math.max(0, Number(value) || 0);

function getMetrics(campaign) {
  const reach = number(campaign.reach);
  const engagement = number(campaign.engagement);
  const clicks = number(campaign.clicks);
  const conversions = number(campaign.conversions);
  const budget = number(campaign.budget);

  const engagementRate = reach ? (engagement / reach) * 100 : 0;
  const clickRate = reach ? (clicks / reach) * 100 : 0;
  const conversionRate = clicks ? (conversions / clicks) * 100 : 0;
  const costPerConversion = conversions ? budget / conversions : 0;

  const score = Math.min(
    100,
    Math.round(
      engagementRate * 3 +
      clickRate * 4 +
      conversionRate * 2 +
      (budget > 0 && conversions > 0 ? Math.min(20, 100 / costPerConversion) : 0)
    )
  );

  return { engagementRate, clickRate, conversionRate, costPerConversion, score };
}

function MetricCard({ icon: Icon, label, value, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-4">
      <Icon size={20} className={color} />
      <p className="mt-3 text-xs text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

export default function CampaignComparison() {
  const [campaigns, setCampaigns] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("marketai_comparison_campaigns") || "[]");
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState(emptyCampaign);
  const [showForm, setShowForm] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);

  const saveCampaigns = (updated) => {
    setCampaigns(updated);
    localStorage.setItem("marketai_comparison_campaigns", JSON.stringify(updated));
  };

  const addCampaign = (event) => {
    event.preventDefault();
    const campaign = {
      ...form,
      id: Date.now(),
      name: form.name.trim()
    };
    saveCampaigns([...campaigns, campaign]);
    setForm(emptyCampaign);
    setShowForm(false);
  };

  const selected = campaigns.filter((campaign) =>
    selectedIds.includes(campaign.id)
  );

  const comparisons = useMemo(
    () => selected.map((campaign) => ({
      ...campaign,
      metrics: getMetrics(campaign)
    })),
    [selected]
  );

  const winner = comparisons.length
    ? [...comparisons].sort((a, b) => b.metrics.score - a.metrics.score)[0]
    : null;

  const updateField = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const toggleSelection = (id) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : current.length < 2 ? [...current, id] : current
    );
  };

  const fields = [
    ["reach", "Reach"],
    ["engagement", "Engagements"],
    ["clicks", "Clicks"],
    ["conversions", "Conversions"],
    ["budget", "Budget spent (₹)"]
  ];

  return (
    <div className="min-h-screen space-y-6 bg-[#0b1020] p-4 text-white sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
            PERFORMANCE INTELLIGENCE
          </p>
          <h1 className="text-3xl font-bold">Campaign Comparison</h1>
          <p className="mt-2 text-sm text-slate-400">
            Compare campaign performance and identify what works best.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold hover:bg-violet-500"
        >
          <Plus size={17} /> Add Campaign
        </button>
      </div>

      {showForm && (
        <form onSubmit={addCampaign} className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
          <h2 className="mb-4 text-lg font-semibold">Add Campaign Performance</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              placeholder="Campaign name"
              className="rounded-xl border border-white/10 bg-[#0b1020] p-3 text-sm outline-none focus:border-violet-400"
            />
            <select
              value={form.platform}
              onChange={(e) => updateField("platform", e.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b1020] p-3 text-sm outline-none"
            >
              {["Instagram", "Facebook", "LinkedIn", "YouTube", "Email", "Other"].map((item) =>
                <option key={item}>{item}</option>
              )}
            </select>
            {fields.map(([field, label]) => (
              <input
                key={field}
                required
                min="0"
                type="number"
                step="any"
                value={form[field]}
                onChange={(e) => updateField(field, e.target.value)}
                placeholder={label}
                className="rounded-xl border border-white/10 bg-[#0b1020] p-3 text-sm outline-none focus:border-violet-400"
              />
            ))}
          </div>
          <div className="mt-5 flex gap-3">
            <button type="submit" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold">
              Save Campaign
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="rounded-xl border border-white/10 px-5 py-2.5 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
        <div className="mb-4 flex items-center gap-2">
          <GitCompareArrows className="text-violet-400" size={20} />
          <h2 className="font-semibold">Select campaigns to compare</h2>
        </div>
        {campaigns.length === 0 ? (
          <p className="text-sm text-slate-400">No campaign data yet. Add at least two campaigns to compare their performance.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {campaigns.map((campaign) => (
              <div key={campaign.id} className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${selectedIds.includes(campaign.id) ? "border-violet-400 bg-violet-500/10" : "border-white/10 bg-[#0b1020]"}`}>
                <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(campaign.id)}
                    onChange={() => toggleSelection(campaign.id)}
                    disabled={!selectedIds.includes(campaign.id) && selectedIds.length >= 2}
                    className="accent-violet-500"
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{campaign.name}</span>
                    <span className="text-xs text-slate-500">{campaign.platform}</span>
                  </span>
                </label>
                <button
                  onClick={() => {
                    saveCampaigns(campaigns.filter((item) => item.id !== campaign.id));
                    setSelectedIds((current) => current.filter((id) => id !== campaign.id));
                  }}
                  className="text-slate-500 hover:text-red-400"
                  title="Delete campaign"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-slate-500">Select up to two campaigns.</p>
      </div>

      {comparisons.length === 2 && (
        <>
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-400/5 p-5">
            <div className="flex items-center gap-3">
              <Trophy className="text-amber-400" size={25} />
              <div>
                <p className="text-xs text-slate-400">Higher calculated performance score</p>
                <h2 className="text-xl font-bold">{winner.name}</h2>
                <p className="text-sm text-slate-400">Score: {winner.metrics.score}/100</p>
              </div>
            </div>
          </div>

          <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
            <h2 className="mb-5 text-lg font-semibold">Performance Comparison</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {comparisons.map((campaign) => (
                <div key={campaign.id} className="rounded-xl border border-white/10 bg-[#0b1020] p-4">
                  <h3 className="font-semibold">{campaign.name}</h3>
                  <p className="mb-4 text-xs text-slate-500">{campaign.platform}</p>
                  <div className="mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Performance score</span>
                      <strong>{campaign.metrics.score}/100</strong>
                    </div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-violet-500" style={{ width: `${campaign.metrics.score}%` }} />
                    </div>
                  </div>
                  {[
                    ["Reach", number(campaign.reach).toLocaleString("en-IN")],
                    ["Engagements", number(campaign.engagement).toLocaleString("en-IN")],
                    ["Clicks", number(campaign.clicks).toLocaleString("en-IN")],
                    ["Conversions", number(campaign.conversions).toLocaleString("en-IN")],
                    ["Engagement rate", `${campaign.metrics.engagementRate.toFixed(2)}%`],
                    ["Click-through rate", `${campaign.metrics.clickRate.toFixed(2)}%`],
                    ["Conversion rate", `${campaign.metrics.conversionRate.toFixed(2)}%`],
                    ["Cost per conversion", `₹${campaign.metrics.costPerConversion.toFixed(2)}`],
                    ["Budget", `₹${number(campaign.budget).toLocaleString("en-IN")}`]
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-3 border-b border-white/5 py-2 text-sm">
                      <span className="text-slate-400">{label}</span>
                      <span className="font-medium">{value}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {comparisons.length === 1 && (
        <p className="rounded-xl border border-white/10 bg-[#141b2e] p-4 text-sm text-slate-400">
          Select one more campaign to see the comparison.
        </p>
      )}

      <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
        <h2 className="font-semibold">How comparison works</h2>
        <p className="mt-2 text-sm leading-6 text-slate-400">
          Enter your campaign's actual performance figures. Engagement rate,
          click-through rate, conversion rate and cost per conversion are
          calculated from the values you provide. The performance score is a
          simple indicative formula, not an AI prediction. Campaign entries
          are stored in this browser's local storage.
        </p>
      </div>
    </div>
  );
}

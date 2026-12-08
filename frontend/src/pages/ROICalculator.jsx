
import { useMemo, useState } from "react";
import {
  Calculator,
  TrendingUp,
  IndianRupee,
  Target,
  Wallet,
  RotateCcw,
  Info,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

export default function ROICalculator() {
  const [campaign, setCampaign] = useState("Instagram Campaign");
  const [spend, setSpend] = useState("10000");
  const [revenue, setRevenue] = useState("25000");
  const [conversions, setConversions] = useState("50");
  const [reach, setReach] = useState("10000");

  const results = useMemo(() => {
    const cost = Math.max(0, Number(spend) || 0);
    const income = Math.max(0, Number(revenue) || 0);
    const conversionCount = Math.max(0, Number(conversions) || 0);
    const reachCount = Math.max(0, Number(reach) || 0);

    const profit = income - cost;
    const roi = cost > 0 ? (profit / cost) * 100 : 0;
    const costPerConversion =
      conversionCount > 0 ? cost / conversionCount : 0;
    const conversionRate =
      reachCount > 0 ? (conversionCount / reachCount) * 100 : 0;

    return {
      profit,
      roi,
      costPerConversion,
      conversionRate,
      isProfit: profit >= 0,
    };
  }, [spend, revenue, conversions, reach]);

  const money = (value) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(value);

  const reset = () => {
    setCampaign("Instagram Campaign");
    setSpend("10000");
    setRevenue("25000");
    setConversions("50");
    setReach("10000");
  };

  const fields = [
    {
      label: "Campaign Spend (₹)",
      value: spend,
      setter: setSpend,
      icon: Wallet,
      placeholder: "Enter total campaign spend",
    },
    {
      label: "Revenue Generated (₹)",
      value: revenue,
      setter: setRevenue,
      icon: IndianRupee,
      placeholder: "Enter revenue generated",
    },
    {
      label: "Total Conversions",
      value: conversions,
      setter: setConversions,
      icon: Target,
      placeholder: "Enter conversions",
    },
    {
      label: "Total Reach",
      value: reach,
      setter: setReach,
      icon: TrendingUp,
      placeholder: "Enter total reach",
    },
  ];

  return (
    <div className="min-h-screen space-y-7 bg-[#0b1020] p-5 text-white sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
            PERFORMANCE & ANALYTICS
          </p>
          <h1 className="text-3xl font-bold tracking-tight">
            Marketing ROI Calculator
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Measure campaign profitability and understand your marketing returns.
          </p>
        </div>

        <button
          onClick={reset}
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/10"
        >
          <RotateCcw size={16} />
          Reset
        </button>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-xl bg-violet-500/15 p-3 text-violet-400">
              <Calculator size={22} />
            </div>
            <div>
              <h2 className="font-semibold">Campaign Details</h2>
              <p className="text-xs text-slate-400">
                Enter your campaign performance data
              </p>
            </div>
          </div>

          <label className="mb-2 block text-sm text-slate-300">
            Campaign Name
          </label>
          <input
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            placeholder="Enter campaign name"
            className="mb-5 w-full rounded-xl border border-white/10 bg-[#0b1020] px-4 py-3 text-sm outline-none focus:border-violet-500"
          />

          <div className="grid gap-5 sm:grid-cols-2">
            {fields.map((field) => {
              const Icon = field.icon;
              return (
                <div key={field.label}>
                  <label className="mb-2 block text-sm text-slate-300">
                    {field.label}
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b1020] px-3 focus-within:border-violet-500">
                    <Icon size={17} className="shrink-0 text-violet-400" />
                    <input
                      type="number"
                      min="0"
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      placeholder={field.placeholder}
                      className="w-full bg-transparent py-3 text-sm outline-none"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 flex items-start gap-2 rounded-xl border border-blue-400/10 bg-blue-400/5 p-3 text-xs leading-5 text-slate-400">
            <Info size={16} className="mt-0.5 shrink-0 text-blue-400" />
            Enter actual campaign spend and revenue in INR. Results update automatically.
          </div>
        </section>

        <section className="space-y-5">
          <div className="rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-[#141b2e] p-6">
            <p className="text-sm text-slate-400">Return on Investment</p>
            <div className="mt-3 flex items-center gap-3">
              <h2
                className={`text-5xl font-bold ${
                  results.isProfit ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {results.roi.toFixed(2)}%
              </h2>
              {results.isProfit ? (
                <ArrowUpRight className="text-emerald-400" size={28} />
              ) : (
                <ArrowDownRight className="text-red-400" size={28} />
              )}
            </div>
            <p className="mt-3 text-sm text-slate-400">
              {results.isProfit
                ? "Your campaign generated a positive return."
                : "Your campaign is currently operating at a loss."}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Metric
              title="Total Profit / Loss"
              value={money(results.profit)}
              color={results.isProfit ? "text-emerald-400" : "text-red-400"}
            />
            <Metric
              title="Campaign Spend"
              value={money(Math.max(0, Number(spend) || 0))}
              color="text-violet-300"
            />
            <Metric
              title="Cost Per Conversion"
              value={money(results.costPerConversion)}
              color="text-blue-300"
            />
            <Metric
              title="Conversion Rate"
              value={`${results.conversionRate.toFixed(2)}%`}
              color="text-amber-300"
            />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
            <h3 className="mb-4 font-semibold">Campaign Summary</h3>
            <div className="space-y-3 text-sm">
              <SummaryRow label="Campaign" value={campaign || "Untitled"} />
              <SummaryRow
                label="Revenue Generated"
                value={money(Math.max(0, Number(revenue) || 0))}
              />
              <SummaryRow
                label="Total Conversions"
                value={String(Math.max(0, Number(conversions) || 0))}
              />
              <SummaryRow
                label="Performance"
                value={results.isProfit ? "Profitable" : "Loss"}
                valueColor={
                  results.isProfit ? "text-emerald-400" : "text-red-400"
                }
              />
            </div>
          </div>
        </section>
      </div>

      <p className="text-center text-xs text-slate-500">
        ROI = ((Revenue − Campaign Spend) / Campaign Spend) × 100
      </p>
    </div>
  );
}

function Metric({ title, value, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
      <p className="text-xs text-slate-400">{title}</p>
      <p className={`mt-2 text-xl font-bold ${color}`}>{value}</p>
    </div>
  );
}

function SummaryRow({ label, value, valueColor = "text-white" }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0">
      <span className="text-slate-400">{label}</span>
      <span className={`text-right font-medium ${valueColor}`}>{value}</span>
    </div>
  );
}

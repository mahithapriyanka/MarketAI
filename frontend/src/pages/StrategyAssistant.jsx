
import { useState } from "react";
import {
  BrainCircuit, Sparkles, Target, Users, Wallet,
  TrendingUp, CalendarDays, Lightbulb, Copy, Check,
  LoaderCircle, RefreshCw
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

const initialForm = {
  business: "",
  product: "",
  industry: "Retail",
  audience: "",
  budget: "",
  duration: "30 days",
  goal: "Increase Sales",
  platform: "Instagram",
  tone: "Professional",
  details: ""
};

const sections = [
  { title: "Marketing Strategy", icon: BrainCircuit },
  { title: "Target Audience", icon: Users },
  { title: "Marketing Channels", icon: TrendingUp },
  { title: "Budget Allocation", icon: Wallet },
  { title: "Action Plan", icon: CalendarDays }
];

export default function StrategyAssistant() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const generateStrategy = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    const strategyPrompt = `
Create a comprehensive marketing strategy for this business.

Business: ${form.business}
Product or Service: ${form.product}
Industry: ${form.industry}
Target Audience: ${form.audience}
Marketing Budget: ${form.budget || "Not specified"}
Duration: ${form.duration}
Primary Goal: ${form.goal}
Preferred Platform: ${form.platform}
Tone: ${form.tone}
Additional Details: ${form.details || "None"}

Include:
1. Executive marketing strategy
2. Target audience profile and customer needs
3. Recommended marketing channels and reasons
4. Content and campaign recommendations
5. Suggested budget allocation
6. A practical week-by-week action plan
7. KPIs to measure success
8. Risks and improvement suggestions

Use clear headings, practical recommendations and realistic suggestions.
Do not invent business performance data.
`;

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product: `${form.business} - ${form.product}`,
          target_audience: form.audience,
          platform: form.platform,
          goal: form.goal,
          tone: form.tone,
          additional_details: strategyPrompt
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Strategy generation failed.");
      }

      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to connect to the AI service.");
    } finally {
      setLoading(false);
    }
  };

  const resultText = result
    ? Object.entries(result)
        .filter(([key]) => !["mode", "success"].includes(key))
        .map(([key, value]) => {
          const heading = key.replace(/_/g, " ").toUpperCase();
          const content = typeof value === "object"
            ? JSON.stringify(value, null, 2)
            : String(value ?? "");
          return `${heading}\n${content}`;
        })
        .join("\n\n")
    : "";

  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Unable to copy. Please select and copy the result manually.");
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#0b1020] p-4 text-white sm:p-6">

      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
          MARKET INTELLIGENCE
        </p>
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <BrainCircuit className="text-violet-400" size={27} />
          </div>
          <div>
            <h1 className="text-3xl font-bold">AI Strategy Assistant</h1>
            <p className="mt-1 text-sm text-slate-400">
              Build smarter marketing strategies with AI-powered recommendations.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {sections.map(({ title, icon: Icon }) => (
          <div key={title} className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#141b2e] p-3">
            <Icon size={18} className="shrink-0 text-violet-400" />
            <span className="text-xs font-medium text-slate-300">{title}</span>
          </div>
        ))}
      </div>

      <form
        onSubmit={generateStrategy}
        className="rounded-2xl border border-white/10 bg-[#141b2e] p-5 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-2">
          <Target className="text-violet-400" size={21} />
          <div>
            <h2 className="font-semibold">Business Information</h2>
            <p className="text-xs text-slate-500">Tell us about your business and marketing goals.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Business Name">
            <input required value={form.business} onChange={(e) => update("business", e.target.value)} placeholder="Enter business name" className={inputClass} />
          </Field>

          <Field label="Product / Service">
            <input required value={form.product} onChange={(e) => update("product", e.target.value)} placeholder="What are you promoting?" className={inputClass} />
          </Field>

          <Field label="Industry">
            <select value={form.industry} onChange={(e) => update("industry", e.target.value)} className={inputClass}>
              {["Retail", "E-commerce", "Technology", "Education", "Healthcare", "Food & Beverage", "Fashion & Beauty", "Finance", "Other"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>

          <Field label="Target Audience">
            <input required value={form.audience} onChange={(e) => update("audience", e.target.value)} placeholder="e.g. College students" className={inputClass} />
          </Field>

          <Field label="Marketing Budget (₹)">
            <input type="number" min="0" value={form.budget} onChange={(e) => update("budget", e.target.value)} placeholder="Enter available budget" className={inputClass} />
          </Field>

          <Field label="Strategy Duration">
            <select value={form.duration} onChange={(e) => update("duration", e.target.value)} className={inputClass}>
              {["7 days", "15 days", "30 days", "60 days", "90 days"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>

          <Field label="Primary Goal">
            <select value={form.goal} onChange={(e) => update("goal", e.target.value)} className={inputClass}>
              {["Increase Sales", "Brand Awareness", "Generate Leads", "Increase Engagement", "Website Traffic", "Customer Retention"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>

          <Field label="Preferred Platform">
            <select value={form.platform} onChange={(e) => update("platform", e.target.value)} className={inputClass}>
              {["Instagram", "Facebook", "LinkedIn", "YouTube", "Email", "Google Ads", "Multiple Platforms"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>

          <Field label="Strategy Tone">
            <select value={form.tone} onChange={(e) => update("tone", e.target.value)} className={inputClass}>
              {["Professional", "Creative", "Friendly", "Bold", "Premium"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Additional Business Details">
          <textarea
            rows={4}
            value={form.details}
            onChange={(e) => update("details", e.target.value)}
            placeholder="Describe competitors, challenges, product advantages or other requirements..."
            className={`${inputClass} resize-y`}
          />
        </Field>

        <button
          type="submit"
          disabled={loading}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3.5 font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? <LoaderCircle className="animate-spin" size={19} /> : <Sparkles size={19} />}
          {loading ? "Generating Strategy..." : "Generate Marketing Strategy"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          {error}
        </div>
      )}

      {result && (
        <section className="space-y-4 rounded-2xl border border-violet-400/20 bg-[#141b2e] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-widest text-violet-400">AI GENERATED RESULT</p>
              <h2 className="mt-1 text-xl font-bold">Your Marketing Strategy</h2>
              <p className="mt-1 text-xs text-slate-500">{result.mode || "Backend response"}</p>
            </div>
            <button type="button" onClick={copyResult} className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5">
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy Strategy"}
            </button>
          </div>

          <div className="whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#0b1020] p-5 text-sm leading-7 text-slate-300">
            {resultText || "The backend returned an empty result."}
          </div>

          <button type="button" onClick={generateStrategy} disabled={loading} className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm hover:bg-white/5 disabled:opacity-50">
            <RefreshCw size={16} /> Regenerate Strategy
          </button>
        </section>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#0b1020] px-3 py-3 text-sm text-white outline-none transition focus:border-violet-400";

function Field({ label, children }) {
  return (
    <label className="mb-4 block">
      <span className="mb-2 block text-xs font-medium text-slate-400">{label}</span>
      {children}
    </label>
  );
}

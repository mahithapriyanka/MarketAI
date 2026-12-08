
import { useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  Target,
  Users,
  Wallet,
  TrendingUp,
  CalendarDays,
  Copy,
  Check,
  LoaderCircle,
  RefreshCw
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

const inputClass =
  "w-full rounded-xl border border-slate-700 bg-[#0B1220] px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20";

function Field({ label, children }) {
  return (
    <label className="mb-4 block">
      <span className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </span>
      {children}
    </label>
  );
}

function getErrorMessage(error) {
  if (typeof error === "string") return error;

  if (Array.isArray(error)) {
    return error.map((item) => {
      if (typeof item === "string") return item;

      if (item && typeof item === "object") {
        const location = Array.isArray(item.loc)
          ? item.loc.join(" → ")
          : "";

        return `${location ? location + ": " : ""}${item.msg || item.message || JSON.stringify(item)}`;
      }

      return String(item);
    }).join("\n");
  }

  if (error && typeof error === "object") {
    return getErrorMessage(
      error.detail || error.message || error.error || JSON.stringify(error)
    );
  }

  return "Something went wrong. Please try again.";
}

function formatResult(value, heading = "") {
  if (value === null || value === undefined) return "";

  if (
    typeof value === "string" ||
    typeof value === "number" ||
    typeof value === "boolean"
  ) {
    return heading ? `${heading}\n${String(value)}` : String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item, index) => formatResult(item, `Item ${index + 1}`))
      .filter(Boolean)
      .join("\n\n");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .filter(
        ([key]) =>
          !["mode", "success", "status"].includes(key.toLowerCase())
      )
      .map(([key, item]) => {
        const title = key
          .replace(/_/g, " ")
          .replace(/\b\w/g, (char) => char.toUpperCase());

        return formatResult(item, title);
      })
      .filter(Boolean)
      .join("\n\n");
  }

  return String(value);
}

export default function StrategyAssistant() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const update = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value
    }));
  };

  const generateStrategy = async (event) => {
    event?.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    const strategyPrompt = `
You are an experienced marketing strategy consultant.

Create a detailed and practical marketing strategy for this business.

BUSINESS INFORMATION

Business Name: ${form.business}
Product or Service: ${form.product}
Industry: ${form.industry}
Target Audience: ${form.audience}
Marketing Budget: ${form.budget ? "₹" + form.budget : "Not specified"}
Strategy Duration: ${form.duration}
Primary Goal: ${form.goal}
Preferred Platform: ${form.platform}
Strategy Tone: ${form.tone}

Additional Business Details:
${form.details || "None provided"}

GENERATE THESE FIVE MAIN SECTIONS:

1. MARKETING STRATEGY
- Overall marketing approach
- Business positioning
- Recommended campaign ideas
- Competitive advantage

2. TARGET AUDIENCE
- Customer profile
- Age group and interests
- Customer needs and problems
- Buying behaviour

3. MARKETING CHANNELS
- Recommended marketing platforms
- Reasons for choosing each platform
- Content recommendations
- Promotion methods

4. BUDGET ALLOCATION
- Divide the available budget into suitable activities
- Give amounts in Indian Rupees
- Ensure allocation does not exceed the given budget
- Explain each allocation

5. ACTION PLAN
- Create a practical week-by-week plan
- Include activities and objectives
- Include measurable KPIs
- Add suggestions for improvement

IMPORTANT:
- Follow the selected strategy duration.
- Give practical and realistic recommendations.
- Do not invent business performance data.
- Use clear headings and readable formatting.
- Make the strategy specific to the supplied business.
- Make the response useful for a real business.
`;

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: strategyPrompt
        })
      });

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          `Invalid server response. HTTP status: ${response.status}`
        );
      }

      if (!response.ok) {
        throw new Error(
          getErrorMessage(
            data?.detail ||
            data?.message ||
            data?.error ||
            `Server error: ${response.status}`
          )
        );
      }

      if (data?.success === false) {
        throw new Error(
          getErrorMessage(data.detail || data.message || data.error)
        );
      }

      if (
        data === null ||
        data === undefined ||
        (typeof data === "object" && Object.keys(data).length === 0)
      ) {
        throw new Error("The server returned an empty result.");
      }

      setResult(data);
    } catch (err) {
      console.error("AI Strategy Error:", err);
      setError(getErrorMessage(err?.message || err));
    } finally {
      setLoading(false);
    }
  };

  const resultText = result
    ? typeof result === "string"
      ? result
      : formatResult(result)
    : "";

  const copyResult = async () => {
    if (!resultText) return;

    try {
      await navigator.clipboard.writeText(resultText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(
        "Unable to copy. Please select and copy the strategy manually."
      );
    }
  };

  return (
    <main className="min-h-screen space-y-6 bg-[#0B1220] p-4 text-white sm:p-6 lg:p-8">

      {/* Page Header */}
      <div>
        <p className="mb-3 text-xs font-bold tracking-[0.2em] text-violet-400">
          MARKET INTELLIGENCE
        </p>

        <div className="flex items-center gap-4">
          <div className="rounded-2xl border border-violet-400/20 bg-violet-500/10 p-3">
            <BrainCircuit className="text-violet-400" size={29} />
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              AI Strategy Assistant
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Build smarter marketing strategies with AI-powered recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* Strategy Categories */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {sections.map(({ title, icon: Icon }) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-xl border border-slate-700/70 bg-[#111C30] p-4 transition hover:border-violet-500/40"
          >
            <div className="rounded-lg bg-violet-500/10 p-2">
              <Icon size={19} className="text-violet-400" />
            </div>
            <span className="text-sm font-medium text-slate-200">
              {title}
            </span>
          </div>
        ))}
      </div>

      {/* Business Form */}
      <form
        onSubmit={generateStrategy}
        className="rounded-2xl border border-slate-700/70 bg-[#111C30] p-5 shadow-xl shadow-black/10 sm:p-7"
      >
        <div className="mb-7 flex items-center gap-3 border-b border-slate-700/70 pb-5">
          <div className="rounded-xl bg-violet-500/10 p-3">
            <Target size={22} className="text-violet-400" />
          </div>

          <div>
            <h2 className="text-lg font-semibold text-white">
              Business Information
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Tell us about your business and marketing goals.
            </p>
          </div>
        </div>

        <div className="grid gap-x-5 sm:grid-cols-2 lg:grid-cols-3">

          <Field label="Business Name">
            <input
              required
              value={form.business}
              onChange={(e) => update("business", e.target.value)}
              placeholder="Enter business name"
              className={inputClass}
            />
          </Field>

          <Field label="Product / Service">
            <input
              required
              value={form.product}
              onChange={(e) => update("product", e.target.value)}
              placeholder="What are you promoting?"
              className={inputClass}
            />
          </Field>

          <Field label="Industry">
            <select
              value={form.industry}
              onChange={(e) => update("industry", e.target.value)}
              className={inputClass}
            >
              {[
                "Retail",
                "E-commerce",
                "Technology",
                "Education",
                "Healthcare",
                "Food & Beverage",
                "Fashion & Beauty",
                "Finance",
                "Other"
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>

          <Field label="Target Audience">
            <input
              required
              value={form.audience}
              onChange={(e) => update("audience", e.target.value)}
              placeholder="e.g. College students"
              className={inputClass}
            />
          </Field>

          <Field label="Marketing Budget (₹)">
            <input
              type="number"
              min="0"
              value={form.budget}
              onChange={(e) => update("budget", e.target.value)}
              placeholder="Enter available budget"
              className={inputClass}
            />
          </Field>

          <Field label="Strategy Duration">
            <select
              value={form.duration}
              onChange={(e) => update("duration", e.target.value)}
              className={inputClass}
            >
              {["7 days", "15 days", "30 days", "60 days", "90 days"].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>

          <Field label="Primary Goal">
            <select
              value={form.goal}
              onChange={(e) => update("goal", e.target.value)}
              className={inputClass}
            >
              {[
                "Increase Sales",
                "Brand Awareness",
                "Generate Leads",
                "Increase Engagement",
                "Website Traffic",
                "Customer Retention"
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>

          <Field label="Preferred Platform">
            <select
              value={form.platform}
              onChange={(e) => update("platform", e.target.value)}
              className={inputClass}
            >
              {[
                "Instagram",
                "Facebook",
                "LinkedIn",
                "YouTube",
                "Email",
                "Google Ads",
                "Multiple Platforms"
              ].map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </Field>

          <Field label="Strategy Tone">
            <select
              value={form.tone}
              onChange={(e) => update("tone", e.target.value)}
              className={inputClass}
            >
              {["Professional", "Creative", "Friendly", "Bold", "Premium"].map((v) => (
                <option key={v}>{v}</option>
              ))}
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
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? (
            <LoaderCircle className="animate-spin" size={19} />
          ) : (
            <Sparkles size={19} />
          )}

          {loading ? "Generating Strategy..." : "Generate Marketing Strategy"}
        </button>
      </form>

      {/* Error */}
      {error && (
        <div className="whitespace-pre-wrap break-words rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
          <p className="mb-1 font-semibold">Strategy Generation Error</p>
          {error}
        </div>
      )}

      {/* Generated Result */}
      {result && (
        <section className="space-y-5 rounded-2xl border border-violet-500/30 bg-[#111C30] p-5 shadow-xl sm:p-7">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-widest text-violet-400">
                AI GENERATED RESULT
              </p>

              <h2 className="mt-2 text-xl font-bold text-white">
                Your Marketing Strategy
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {result?.mode || "Backend response"}
              </p>
            </div>

            <button
              type="button"
              onClick={copyResult}
              className="flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-violet-500 hover:bg-violet-500/10"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />}
              {copied ? "Copied" : "Copy Strategy"}
            </button>
          </div>

          <div className="whitespace-pre-wrap break-words rounded-xl border border-slate-700 bg-[#0B1220] p-5 text-sm leading-7 text-slate-200">
            {resultText || "The backend returned an empty result."}
          </div>

          <button
            type="button"
            onClick={() => generateStrategy()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-violet-500 hover:bg-violet-500/10 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Regenerate Strategy
          </button>
        </section>
      )}
    </main>
  );
}

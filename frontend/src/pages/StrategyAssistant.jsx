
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

// Convert backend errors into readable messages
function getErrorMessage(error) {
  if (typeof error === "string") {
    return error;
  }

  if (Array.isArray(error)) {
    return error
      .map((item) => {
        if (typeof item === "string") return item;

        if (item && typeof item === "object") {
          const location = Array.isArray(item.loc)
            ? item.loc.join(" → ")
            : "";

          return [
            location,
            item.msg || item.message || JSON.stringify(item)
          ]
            .filter(Boolean)
            .join(": ");
        }

        return String(item);
      })
      .join("\n");
  }

  if (error && typeof error === "object") {
    return (
      error.message ||
      error.msg ||
      error.error ||
      error.detail ||
      JSON.stringify(error, null, 2)
    );
  }

  return "Something went wrong. Please try again.";
}

// Convert nested API responses into readable text
function formatResult(value, heading = "") {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return heading
      ? `${heading}\n${String(value)}`
      : String(value);
  }

  if (Array.isArray(value)) {
    return value
      .map((item, index) => {
        return formatResult(item, `Item ${index + 1}`);
      })
      .filter(Boolean)
      .join("\n\n");
  }

  if (typeof value === "object") {
    return Object.entries(value)
      .filter(([key]) =>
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
    if (event?.preventDefault) {
      event.preventDefault();
    }

    if (loading) return;

    setLoading(true);
    setError("");
    setResult(null);
    setCopied(false);

    const strategyPrompt = `
You are an experienced marketing strategy consultant.

Create a detailed, practical marketing strategy for this business.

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
- Why each platform is suitable
- Content recommendations
- Promotion methods

4. BUDGET ALLOCATION
- Divide the available budget into suitable activities
- Give amounts in Indian Rupees
- Make sure the allocation does not exceed the given budget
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
- Keep the response useful for a real business.
`;

    try {
      const response = await fetch(`${API_URL}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          product: `${form.business} - ${form.product}`,
          target_audience: form.audience,
          platform: form.platform,
          goal: form.goal,
          tone: form.tone,
          additional_details: strategyPrompt
        })
      });

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "The server returned an invalid response. Please try again."
        );
      }

      if (!response.ok) {
        const message =
          data?.detail ||
          data?.message ||
          data?.error ||
          `Server error (${response.status})`;

        throw new Error(getErrorMessage(message));
      }

      if (
        data &&
        typeof data === "object" &&
        data.success === false
      ) {
        throw new Error(
          getErrorMessage(
            data.detail || data.message || data.error
          )
        );
      }

      setResult(data);
    } catch (err) {
      console.error("Strategy generation error:", err);

      setError(
        getErrorMessage(err?.message || err) ||
        "Unable to connect to the AI service."
      );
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

      setTimeout(() => {
        setCopied(false);
      }, 1800);
    } catch {
      setError(
        "Unable to copy. Please select and copy the strategy manually."
      );
    }
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#0b1020] p-4 text-white sm:p-6">

      {/* Page Header */}
      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
          MARKET INTELLIGENCE
        </p>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-500/15 p-3">
            <BrainCircuit className="text-violet-400" size={27} />
          </div>

          <div>
            <h1 className="text-3xl font-bold">
              AI Strategy Assistant
            </h1>

            <p className="mt-1 text-sm text-slate-400">
              Build smarter marketing strategies with AI-powered recommendations.
            </p>
          </div>
        </div>
      </div>

      {/* Strategy Sections */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {sections.map(({ title, icon: Icon }) => (
          <div
            key={title}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#141b2e] p-3"
          >
            <Icon size={18} className="shrink-0 text-violet-400" />
            <span className="text-xs font-medium text-slate-300">
              {title}
            </span>
          </div>
        ))}
      </div>

      {/* Business Information Form */}
      <form
        onSubmit={generateStrategy}
        className="rounded-2xl border border-white/10 bg-[#141b2e] p-5 sm:p-6"
      >
        <div className="mb-5 flex items-center gap-2">
          <Target className="text-violet-400" size={21} />

          <div>
            <h2 className="font-semibold">
              Business Information
            </h2>

            <p className="text-xs text-slate-500">
              Tell us about your business and marketing goals.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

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
              {[
                "7 days",
                "15 days",
                "30 days",
                "60 days",
                "90 days"
              ].map((v) => (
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
              {[
                "Professional",
                "Creative",
                "Friendly",
                "Bold",
                "Premium"
              ].map((v) => (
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
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3.5 font-semibold transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {loading ? (
            <LoaderCircle className="animate-spin" size={19} />
          ) : (
            <Sparkles size={19} />
          )}

          {loading
            ? "Generating Strategy..."
            : "Generate Marketing Strategy"}
        </button>
      </form>

      {/* Error Message */}
      {error && (
        <div className="whitespace-pre-wrap break-words rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <p className="mb-1 font-semibold">
            Strategy Generation Error
          </p>
          {error}
        </div>
      )}

      {/* Generated Strategy */}
      {result && (
        <section className="space-y-4 rounded-2xl border border-violet-400/20 bg-[#141b2e] p-5 sm:p-6">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-widest text-violet-400">
                AI GENERATED RESULT
              </p>

              <h2 className="mt-1 text-xl font-bold">
                Your Marketing Strategy
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                {result?.mode || "Backend response"}
              </p>
            </div>

            <button
              type="button"
              onClick={copyResult}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
            >
              {copied ? (
                <Check size={16} />
              ) : (
                <Copy size={16} />
              )}

              {copied ? "Copied" : "Copy Strategy"}
            </button>
          </div>

          <div className="whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#0b1020] p-5 text-sm leading-7 text-slate-300">
            {resultText || "The backend returned an empty result."}
          </div>

          <button
            type="button"
            onClick={() => generateStrategy()}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Regenerate Strategy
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
      <span className="mb-2 block text-xs font-medium text-slate-400">
        {label}
      </span>

      {children}
    </label>
  );
}

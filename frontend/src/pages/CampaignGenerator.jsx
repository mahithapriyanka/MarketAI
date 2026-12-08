
import { useState } from "react";
import {
  Sparkles,
  Target,
  MessageSquare,
  Copy,
  Check,
  RefreshCw,
  Send,
  Camera,
  BriefcaseBusiness,
  Users,
  PlayCircle,
  Mail,
  Globe,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  RotateCcw,
  Megaphone,
  CalendarDays,
} from "lucide-react";

const API = "https://marketai-kwq2.onrender.com";

const platforms = [
  { name: "Instagram", icon: Camera },
  { name: "Facebook", icon: Users },
  { name: "LinkedIn", icon: BriefcaseBusiness },
  { name: "YouTube", icon: PlayCircle },
  { name: "Email", icon: Mail },
  { name: "Other", icon: Globe },
];

const goals = [
  "Brand Awareness",
  "Lead Generation",
  "Product Sales",
  "Website Traffic",
  "Customer Engagement",
  "Customer Retention",
];

const tones = [
  "Professional",
  "Friendly",
  "Creative",
  "Persuasive",
  "Funny",
  "Luxury",
  "Emotional",
  "Gen Z",
  "Inspirational",
];

const campaignTypes = [
  "Product Launch",
  "Brand Promotion",
  "Seasonal Campaign",
  "Festival Campaign",
  "Discount Campaign",
  "Influencer Campaign",
  "Lead Generation Campaign",
  "Customer Retention Campaign",
];

const formats = [
  "Auto Select",
  "Social Media Post",
  "Reel / Short Video",
  "Carousel",
  "Story",
  "Email Newsletter",
  "Video Advertisement",
  "Blog / Article",
];

const budgets = [
  "Not Specified",
  "Below ₹5,000",
  "₹5,000 – ₹10,000",
  "₹10,000 – ₹25,000",
  "₹25,000 – ₹50,000",
  "₹50,000 – ₹1,00,000",
  "Above ₹1,00,000",
];

const durations = [
  "1 Week",
  "2 Weeks",
  "1 Month",
  "2 Months",
  "3 Months",
];

const inputClass =
  "w-full rounded-xl border border-white/[0.08] bg-[#0c1120] px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10";

const selectClass =
  "w-full rounded-xl border border-white/[0.08] bg-[#0c1120] px-4 py-3 text-sm text-slate-200 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/10";

function Field({ label, hint, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-xs font-medium text-slate-300">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

function SectionHeading({ number, title, description }) {
  return (
    <div className="mb-5 flex items-center gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-xs font-semibold text-violet-300">
        {number}
      </span>
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>
    </div>
  );
}

function ResultCard({ icon: Icon, title, value, onCopy, copied }) {
  return (
    <div className="rounded-2xl border border-white/[0.07] bg-[#0c1120] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="rounded-lg bg-violet-500/10 p-2 text-violet-300">
            <Icon size={17} />
          </div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
        </div>
        <button
          type="button"
          onClick={onCopy}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-white/5 hover:text-white"
          title="Copy"
        >
          {copied ? (
            <Check size={16} className="text-emerald-400" />
          ) : (
            <Copy size={16} />
          )}
        </button>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
        {value || "No content returned."}
      </p>
    </div>
  );
}

function CampaignGenerator() {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [goal, setGoal] = useState("Brand Awareness");
  const [tone, setTone] = useState("Professional");

  const [campaignType, setCampaignType] = useState("Product Launch");
  const [format, setFormat] = useState("Auto Select");
  const [budget, setBudget] = useState("Not Specified");
  const [duration, setDuration] = useState("1 Month");
  const [region, setRegion] = useState("");
  const [interests, setInterests] = useState("");
  const [offer, setOffer] = useState("");
  const [keyMessage, setKeyMessage] = useState("");
  const [description, setDescription] = useState("");

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  const handleGenerate = async (e) => {
    e?.preventDefault();

    if (!product.trim() || !audience.trim()) {
      setMessage("Please enter your product and target audience.");
      return;
    }

    const prompt = `
You are an expert marketing campaign strategist.

Create an original and practical marketing campaign.

PRODUCT / SERVICE: ${product}
TARGET AUDIENCE: ${audience}
AUDIENCE INTERESTS: ${interests || "Not specified"}
PLATFORM: ${platform}
CAMPAIGN GOAL: ${goal}
CAMPAIGN TYPE: ${campaignType}
CONTENT FORMAT: ${format}
CONTENT TONE: ${tone}
BUDGET: ${budget}
DURATION: ${duration}
TARGET REGION: ${region || "Not specified"}
SPECIAL OFFER: ${offer || "Not specified"}
KEY MESSAGE: ${keyMessage || "Choose a suitable message"}
ADDITIONAL DETAILS: ${description || "None"}

Create content specific to the product, platform and audience.

Return these fields:
campaign_title
tagline
target_audience
platform
campaign_goal
content_idea
caption
call_to_action

Do not invent prices, discounts, business facts or performance statistics.
Make the campaign creative, clear and practical.
`;

    try {
      setLoading(true);
      setMessage("");
      setResult(null);
      setCopied("");

      // STEP 1: GENERATE CAMPAIGN
      const response = await fetch(`${API}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Campaign generation failed."
        );
      }

      const generated = data.result;

      if (!generated || typeof generated !== "object") {
        throw new Error("Unexpected response from the AI service.");
      }

      setResult(generated);

      // STEP 2: SAVE CAMPAIGN TO HISTORY

const savedCampaign = {
  id: Date.now(),
  type: "Campaign",
  title: generated.campaign_title || `${product} Campaign`,
  date: new Date().toISOString(),
  description: JSON.stringify({
    ...generated,
    product,
    audience,
    platform,
    goal,
    tone,
    campaignType,
    format,
    budget,
    duration,
    region,
    interests,
    offer,
    keyMessage,
    description,
  }),
};

const existingHistory = JSON.parse(
  localStorage.getItem("marketai_history") || "[]"
);

localStorage.setItem(
  "marketai_history",
  JSON.stringify([savedCampaign, ...existingHistory])
);

setMessage("Campaign generated and saved successfully to History!");
      const campaignPayload = {
        campaign_title:
          generated.campaign_title || `${product} Campaign`,
        product,
        audience,
        platform,
        goal,
        campaign_data: {
          ...generated,
          product,
          audience,
          platform,
          goal,
          tone,
          campaign_type: campaignType,
          format,
          budget,
          duration,
          region,
          interests,
          offer,
          key_message: keyMessage,
          description,
        },
      };

      // STEP 3: SAVE TO CENTRAL DATABASE
      const saveResponse = await fetch(`${API}/api/campaigns`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(campaignPayload),
      });

      const saveData = await saveResponse.json();

      if (!saveResponse.ok) {
        throw new Error(
          saveData.detail || "Campaign generated but database saving failed."
        );
      }

      setMessage(
        "Campaign generated and saved successfully to the shared database."
      );
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text, label) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(label);
      setMessage(`${label} copied successfully!`);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setMessage("Copy failed. Please copy the text manually.");
    }
  };

  const copyCampaign = () => {
    if (!result) return;

    const content = `
${result.campaign_title || "Marketing Campaign"}

${result.tagline || ""}

PRODUCT: ${product}
AUDIENCE: ${audience}
PLATFORM: ${platform}
GOAL: ${goal}

CONTENT IDEA
${result.content_idea || ""}

CAPTION
${result.caption || ""}

CALL TO ACTION
${result.call_to_action || ""}
`;

    copyText(content, "Full campaign");
  };

  const resetForm = () => {
    setProduct("");
    setAudience("");
    setPlatform("Instagram");
    setGoal("Brand Awareness");
    setTone("Professional");
    setCampaignType("Product Launch");
    setFormat("Auto Select");
    setBudget("Not Specified");
    setDuration("1 Month");
    setRegion("");
    setInterests("");
    setOffer("");
    setKeyMessage("");
    setDescription("");
    setResult(null);
    setMessage("");
    setCopied("");
  };

  return (
    <div className="min-h-screen space-y-6 bg-[#090d18] p-4 text-white sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-300">
            <Megaphone size={15} />
            SALES & MARKETING
          </div>

          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            <span className="text-violet-300"># AI Campaign Generator</span>
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
            Create marketing campaign ideas with AI.
          </p>
        </div>

        <button
          type="button"
          onClick={resetForm}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-white/[0.08] bg-[#111729] px-4 py-2.5 text-xs font-medium text-slate-300 transition hover:border-violet-400/30 hover:text-white sm:self-center"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            icon: Target,
            title: "Audience targeting",
            description: "Create audience-focused content",
          },
          {
            icon: Sparkles,
            title: "AI content creation",
            description: "Generate campaign ideas and captions",
          },
          {
            icon: MessageSquare,
            title: "Platform-ready messaging",
            description: "Match content to your selected platform",
          },
        ].map(({ icon: Icon, title, description }) => (
          <div
            key={title}
            className="flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#111729] p-4"
          >
            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-300">
              <Icon size={19} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-200">{title}</p>
              <p className="mt-1 text-[11px] text-slate-500">{description}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
        <form
          onSubmit={handleGenerate}
          className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111729]"
        >
          <div className="border-b border-white/[0.07] px-5 py-5 sm:px-7">
            <div className="flex items-center gap-2 text-xs font-medium text-violet-300">
              <Sparkles size={15} />
              CAMPAIGN WORKSPACE
            </div>
            <h2 className="mt-2 text-lg font-semibold text-white">
              Build your campaign
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Fill in the details to generate your marketing campaign.
            </p>
          </div>

          <div className="space-y-7 p-5 sm:p-7">
            <section>
              <SectionHeading
                number="01"
                title="Campaign foundation"
                description="Start with your product and target audience."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Product / Service *">
                  <input
                    required
                    value={product}
                    onChange={(e) => setProduct(e.target.value)}
                    placeholder="e.g. Premium skincare range"
                    className={inputClass}
                  />
                </Field>

                <Field label="Target audience *">
                  <input
                    required
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    placeholder="e.g. Young professionals, 20–30"
                    className={inputClass}
                  />
                </Field>

                <Field label="Audience interests">
                  <input
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="Fashion, lifestyle, technology..."
                    className={inputClass}
                  />
                </Field>

                <Field label="Target location">
                  <input
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="e.g. India, Hyderabad"
                    className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <div className="h-px bg-white/[0.07]" />

            <section>
              <SectionHeading
                number="02"
                title="Choose your platform"
                description="Select where you want to publish your campaign."
              />

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {platforms.map(({ name, icon: Icon }) => {
                  const active = platform === name;

                  return (
                    <button
                      type="button"
                      key={name}
                      onClick={() => setPlatform(name)}
                      className={`flex items-center gap-3 rounded-xl border p-3 transition ${
                        active
                          ? "border-violet-400/40 bg-violet-500/10 text-white"
                          : "border-white/[0.07] bg-[#0c1120] text-slate-400 hover:border-white/20 hover:text-white"
                      }`}
                    >
                      <Icon
                        size={18}
                        className={active ? "text-violet-300" : "text-slate-500"}
                      />
                      <span className="text-xs font-medium">{name}</span>
                      {active && (
                        <Check size={14} className="ml-auto text-violet-300" />
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="h-px bg-white/[0.07]" />

            <section>
              <SectionHeading
                number="03"
                title="Campaign objective"
                description="Choose the main goal of your campaign."
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {goals.map((item) => {
                  const active = goal === item;

                  return (
                    <button
                      type="button"
                      key={item}
                      onClick={() => setGoal(item)}
                      className={`rounded-xl border px-4 py-3 text-left text-xs transition ${
                        active
                          ? "border-violet-400/40 bg-violet-500/10 font-semibold text-violet-200"
                          : "border-white/[0.07] bg-[#0c1120] text-slate-400 hover:border-white/20 hover:text-slate-200"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        {item}
                        {active && <Check size={14} />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="h-px bg-white/[0.07]" />

            <section>
              <SectionHeading
                number="04"
                title="Creative direction"
                description="Choose the campaign type and writing style."
              />

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <Field label="Campaign type">
                  <select
                    value={campaignType}
                    onChange={(e) => setCampaignType(e.target.value)}
                    className={selectClass}
                  >
                    {campaignTypes.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </Field>

                <Field label="Content tone">
                  <select
                    value={tone}
                    onChange={(e) => setTone(e.target.value)}
                    className={selectClass}
                  >
                    {tones.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </Field>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0c1120]">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-white/[0.02]"
              >
                <div>
                  <p className="text-sm font-semibold text-white">
                    Advanced settings
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Budget, duration, format and extra instructions
                  </p>
                </div>
                {showAdvanced ? (
                  <ChevronUp size={18} className="text-slate-400" />
                ) : (
                  <ChevronDown size={18} className="text-slate-400" />
                )}
              </button>

              {showAdvanced && (
                <div className="space-y-5 border-t border-white/[0.07] p-4">
                  <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    <Field label="Content format">
                      <select
                        value={format}
                        onChange={(e) => setFormat(e.target.value)}
                        className={selectClass}
                      >
                        {formats.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Estimated budget">
                      <select
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className={selectClass}
                      >
                        {budgets.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Campaign duration">
                      <select
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className={selectClass}
                      >
                        {durations.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Special offer / promotion">
                      <input
                        value={offer}
                        onChange={(e) => setOffer(e.target.value)}
                        placeholder="e.g. Launch offer"
                        className={inputClass}
                      />
                    </Field>
                  </div>

                  <Field label="Key marketing message">
                    <input
                      value={keyMessage}
                      onChange={(e) => setKeyMessage(e.target.value)}
                      placeholder="What should customers remember?"
                      className={inputClass}
                    />
                  </Field>

                  <Field label="Additional instructions">
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      placeholder="Brand personality, campaign ideas or other requirements..."
                      className={`${inputClass} resize-y`}
                    />
                  </Field>
                </div>
              )}
            </section>

            <div className="space-y-4">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <RefreshCw size={17} className="animate-spin" />
                    Generating campaign...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Generate Campaign with AI
                  </>
                )}
              </button>

              {message && (
                <div className="rounded-xl border border-violet-400/20 bg-violet-500/[0.08] px-4 py-3 text-xs leading-5 text-violet-200">
                  {message}
                </div>
              )}

              <p className="text-center text-[11px] text-slate-500">
                Generated campaigns are automatically saved in the shared database.
              </p>
            </div>
          </div>
        </form>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-white/[0.08] bg-[#111729] p-5">
            <div className="mb-4 flex items-center gap-2">
              <Target size={17} className="text-violet-300" />
              <h3 className="text-sm font-semibold text-white">
                Campaign summary
              </h3>
            </div>

            <div className="space-y-4">
              {[
                ["Product", product || "Not entered"],
                ["Audience", audience || "Not entered"],
                ["Platform", platform],
                ["Objective", goal],
                ["Tone", tone],
                ["Campaign type", campaignType],
                ["Duration", duration],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3 last:border-0 last:pb-0"
                >
                  <span className="text-xs text-slate-500">{label}</span>
                  <span className="max-w-[60%] break-words text-right text-xs font-medium text-slate-300">
                    {value}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111729] p-5">
            <div className="mb-3 flex items-center gap-2">
              <Lightbulb size={17} className="text-amber-300" />
              <h3 className="text-sm font-semibold text-white">
                Campaign tip
              </h3>
            </div>
            <p className="text-xs leading-6 text-slate-400">
              Be specific about your target audience and explain what makes
              your product different. This helps generate more relevant
              marketing content.
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#111729] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-300">
                <CalendarDays size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Campaign history
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Your generated campaigns are saved for later reference.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {result && (
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-400/15 bg-[#111729] p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold tracking-wider text-emerald-300">
                <Check size={14} />
                CAMPAIGN GENERATED
              </div>
              <h2 className="text-xl font-semibold text-white">
                Your campaign is ready
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Review and copy your generated marketing content.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={copyCampaign}
                className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-xs font-semibold text-white transition hover:bg-violet-500"
              >
                <Copy size={15} />
                {copied === "Full campaign" ? "Copied" : "Copy campaign"}
              </button>

              <button
                type="button"
                onClick={() => handleGenerate()}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.08] disabled:opacity-50"
              >
                <RefreshCw size={15} />
                Regenerate
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111729]">
            <div className="border-b border-white/[0.07] p-5 sm:p-7">
              <p className="text-[10px] font-semibold tracking-wider text-violet-300">
                CAMPAIGN CONCEPT
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-white">
                {result.campaign_title || `${product} Campaign`}
              </h2>

              <div className="mt-5 rounded-xl border border-violet-300/15 bg-violet-500/[0.06] p-5">
                <p className="text-[10px] font-semibold tracking-wider text-violet-300">
                  CAMPAIGN TAGLINE
                </p>
                <div className="mt-2 flex items-start justify-between gap-3">
                  <p className="text-lg font-medium leading-relaxed text-white">
                    {result.tagline || "No tagline returned."}
                  </p>
                  <button
                    type="button"
                    onClick={() => copyText(result.tagline, "Tagline")}
                    className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                  >
                    {copied === "Tagline" ? (
                      <Check size={16} />
                    ) : (
                      <Copy size={16} />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 sm:p-7">
              <ResultCard
                icon={Target}
                title="Campaign Details"
                value={`Audience: ${result.target_audience || audience}\nPlatform: ${result.platform || platform}\nGoal: ${result.campaign_goal || goal}`}
                onCopy={() =>
                  copyText(
                    `Audience: ${result.target_audience || audience}\nPlatform: ${result.platform || platform}\nGoal: ${result.campaign_goal || goal}`,
                    "Campaign details"
                  )
                }
                copied={copied === "Campaign details"}
              />

              <ResultCard
                icon={Lightbulb}
                title="Content Idea"
                value={result.content_idea}
                onCopy={() => copyText(result.content_idea, "Content idea")}
                copied={copied === "Content idea"}
              />

              <ResultCard
                icon={MessageSquare}
                title="Marketing Caption"
                value={result.caption}
                onCopy={() => copyText(result.caption, "Caption")}
                copied={copied === "Caption"}
              />

              <ResultCard
                icon={Send}
                title="Call to Action"
                value={result.call_to_action}
                onCopy={() =>
                  copyText(result.call_to_action, "Call to action")
                }
                copied={copied === "Call to action"}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-4 sm:px-7">
              <div>
                <p className="text-[10px] text-slate-500">GENERATION MODE</p>
                <p className="mt-1 text-xs text-slate-300">
                  {result.mode || "AI Campaign Generation"}
                </p>
              </div>
              <span className="flex items-center gap-2 text-xs text-emerald-300">
                <Check size={14} />
                Saved to History
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default CampaignGenerator;

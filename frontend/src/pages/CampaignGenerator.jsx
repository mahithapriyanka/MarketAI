
import { useState } from "react";
import {
  Sparkles,
  Megaphone,
  Copy,
  Target,
  MessageSquare,
  Lightbulb,
  ArrowRight
} from "lucide-react";

function CampaignGenerator() {
  const [product, setProduct] = useState("");
  const [audience, setAudience] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [goal, setGoal] = useState("Brand Awareness");
  const [tone, setTone] = useState("Professional");
  const [description, setDescription] = useState("");
  const [result, setResult] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();

    if (!product.trim() || !audience.trim()) {
      setMessage("Please enter the product and target audience.");
      return;
    }

    const prompt = `
Product / Service: ${product}
Target Audience: ${audience}
Platform: ${platform}
Campaign Goal: ${goal}
Content Tone: ${tone}
Additional Details: ${description}
`;

    try {
      setLoading(true);
      setMessage("");
      setResult(null);

      const response = await fetch(
        "https://marketai-kwq2.onrender.com/api/generate",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Generation failed.");
      }

      const generated = data.result;
      setResult(generated);

      // Save campaign to History
      const savedHistory = JSON.parse(
        localStorage.getItem("marketai_history") || "[]"
      );

      const historyItem = {
        id: Date.now(),
        title: generated.campaign_title || `${product} Campaign`,
        type: "Campaign",
        date: new Date().toLocaleString(),
        description: `
Tagline: ${generated.tagline}

Product: ${product}
Audience: ${audience}
Platform: ${platform}
Goal: ${goal}

Content Idea: ${generated.content_idea}

Caption: ${generated.caption}

Call to Action: ${generated.call_to_action}
        `.trim()
      };

      localStorage.setItem(
        "marketai_history",
        JSON.stringify([historyItem, ...savedHistory])
      );

      setMessage("Campaign generated and saved to History!");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const copyText = () => {
    if (!result) return;

    const content = `
${result.campaign_title}

${result.tagline}

Content Idea:
${result.content_idea}

Caption:
${result.caption}

Call to Action:
${result.call_to_action}
`;

    navigator.clipboard.writeText(content);
    setMessage("Campaign copied successfully!");
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-800">
          AI Campaign Generator
        </h1>
        <p className="text-slate-500 mt-2">
          Create marketing campaign ideas with AI.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 space-y-5"
        >
          <div>
            <label className="block text-sm font-semibold mb-2">
              Product / Service
            </label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Enter product name"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Target Audience
            </label>
            <input
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              placeholder="Example: College students"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold mb-2">
                Platform
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3"
              >
                <option>Instagram</option>
                <option>Facebook</option>
                <option>LinkedIn</option>
                <option>Email</option>
                <option>YouTube</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">
                Campaign Goal
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3"
              >
                <option>Brand Awareness</option>
                <option>Lead Generation</option>
                <option>Product Sales</option>
                <option>Website Traffic</option>
                <option>Customer Engagement</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Content Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-3"
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Creative</option>
              <option>Persuasive</option>
              <option>Funny</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Additional Details
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your campaign requirements..."
              rows="4"
              className="w-full border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-violet-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-semibold p-3 rounded-xl flex items-center justify-center gap-2"
          >
            <Sparkles size={19} />
            {loading ? "Generating..." : "Generate Campaign"}
          </button>

          {message && (
            <p className="text-sm text-violet-700 bg-violet-50 p-3 rounded-lg">
              {message}
            </p>
          )}
        </form>

        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-6 rounded-2xl h-fit">
          <Megaphone size={32} />
          <h2 className="text-xl font-bold mt-5">
            Campaign Assistant
          </h2>
          <p className="text-violet-100 text-sm mt-3 leading-6">
            Create campaign ideas based on your product,
            audience and marketing goals.
          </p>
          <div className="mt-6 border-t border-white/20 pt-4 text-sm text-violet-100">
            Your campaign results will appear below the form.
          </div>
        </div>
      </div>

      {result && (
        <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <span className="text-xs font-semibold text-violet-600 uppercase">
                Campaign Result
              </span>
              <h2 className="text-2xl font-bold text-slate-800 mt-1">
                {result.campaign_title}
              </h2>
            </div>

            <button
              onClick={copyText}
              type="button"
              className="flex items-center gap-2 bg-violet-600 text-white px-4 py-2 rounded-xl hover:bg-violet-700"
            >
              <Copy size={17} />
              Copy Campaign
            </button>
          </div>

          <div className="bg-violet-50 rounded-xl p-5 mb-5">
            <p className="text-sm text-violet-600 font-semibold">
              CAMPAIGN TAGLINE
            </p>
            <h3 className="text-xl font-bold text-slate-800 mt-2">
              {result.tagline}
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="border border-slate-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Target className="text-violet-600" />
                <h3 className="font-bold">Campaign Details</h3>
              </div>
              <p className="text-sm text-slate-600">
                Audience: {result.target_audience}
              </p>
              <p className="text-sm text-slate-600 mt-2">
                Platform: {result.platform}
              </p>
              <p className="text-sm text-slate-600 mt-2">
                Goal: {result.campaign_goal}
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="text-violet-600" />
                <h3 className="font-bold">Content Idea</h3>
              </div>
              <p className="text-sm text-slate-600 leading-6">
                {result.content_idea}
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare className="text-violet-600" />
                <h3 className="font-bold">Marketing Caption</h3>
              </div>
              <p className="text-sm text-slate-600 leading-6">
                {result.caption}
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5">
              <h3 className="font-bold mb-3">Call to Action</h3>
              <div className="flex items-center justify-between bg-violet-50 p-4 rounded-xl">
                <span className="font-semibold text-violet-700">
                  {result.call_to_action}
                </span>
                <ArrowRight className="text-violet-600" />
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-5">
            Generation Mode: {result.mode}
          </p>
        </div>
      )}
    </div>
  );
}

export default CampaignGenerator;

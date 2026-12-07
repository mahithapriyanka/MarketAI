
import { useState } from "react";
import { MessageSquare, Sparkles, Copy, Loader2 } from "lucide-react";

function SalesPitch() {
  const [product, setProduct] = useState("");
  const [customer, setCustomer] = useState("");
  const [benefits, setBenefits] = useState("");
  const [tone, setTone] = useState("Professional");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setMessage("");
    setResult(null);

    if (!product.trim() || !customer.trim()) {
      setMessage("Please enter product and customer details.");
      return;
    }

    const prompt = `
Task: Generate a Sales Pitch.

Product / Service: ${product}
Target Customer: ${customer}
Key Benefits: ${benefits || "Not specified"}
Pitch Tone: ${tone}

Create a persuasive and personalized sales pitch.
`;

    try {
      setLoading(true);

      const response = await fetch("https://marketai-kwq2.onrender.com/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to generate sales pitch.");
      }

      const generated = data.result;
      setResult(generated);

      // Save sales pitch to History
      const savedHistory = JSON.parse(
        localStorage.getItem("marketai_history") || "[]"
      );

      const pitch =
        generated.sales_pitch ||
        generated.pitch ||
        generated.content ||
        "";

      const historyItem = {
        id: Date.now(),
        title: `${product} Sales Pitch`,
        type: "Sales Pitch",
        date: new Date().toLocaleString(),
        description: pitch,
      };

      localStorage.setItem(
        "marketai_history",
        JSON.stringify([historyItem, ...savedHistory])
      );

      setMessage("Sales pitch generated and saved to History!");
    } catch (error) {
      setMessage(
        error.message || "Backend connection failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const pitchText =
    result?.sales_pitch ||
    result?.pitch ||
    result?.content ||
    "";

  const copyPitch = () => {
    if (pitchText) {
      navigator.clipboard.writeText(pitchText);
      setMessage("Sales pitch copied successfully!");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800">
        AI Sales Pitch Generator
      </h1>

      <p className="text-slate-500 mt-2 mb-8">
        Create persuasive sales pitches for your customers.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleGenerate}
          className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 space-y-5"
        >
          <div>
            <label className="block font-semibold text-sm mb-2">
              Product / Service
            </label>
            <input
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Enter product or service"
              className="w-full border border-slate-300 rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block font-semibold text-sm mb-2">
              Target Customer
            </label>
            <input
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Example: Small business owners"
              className="w-full border border-slate-300 rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block font-semibold text-sm mb-2">
              Key Benefits
            </label>
            <textarea
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              placeholder="Enter the main benefits..."
              rows="4"
              className="w-full border border-slate-300 rounded-xl p-3"
            />
          </div>

          <div>
            <label className="block font-semibold text-sm mb-2">
              Pitch Tone
            </label>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-3"
            >
              <option>Professional</option>
              <option>Friendly</option>
              <option>Persuasive</option>
              <option>Confident</option>
              <option>Creative</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-violet-600 hover:bg-violet-700 disabled:opacity-60 text-white font-semibold p-3 rounded-xl flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={19} />
            ) : (
              <Sparkles size={19} />
            )}
            {loading ? "Generating..." : "Generate Sales Pitch"}
          </button>

          {message && (
            <p className="bg-violet-50 text-violet-700 p-3 rounded-xl text-sm">
              {message}
            </p>
          )}
        </form>

        <div className="bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-6 rounded-2xl h-fit">
          <MessageSquare size={32} />
          <h2 className="text-xl font-bold mt-5">
            AI Sales Assistant
          </h2>
          <p className="text-violet-100 text-sm mt-3 leading-6">
            Generate personalized sales pitches based on your product,
            customer requirements and communication style.
          </p>
        </div>
      </div>

      {result && (
        <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-xl font-bold text-slate-800">
              Generated Sales Pitch
            </h2>

            {pitchText && (
              <button
                onClick={copyPitch}
                type="button"
                className="flex items-center gap-2 bg-violet-100 text-violet-700 px-4 py-2 rounded-lg text-sm font-semibold"
              >
                <Copy size={16} />
                Copy Pitch
              </button>
            )}
          </div>

          {pitchText ? (
            <p className="text-slate-700 leading-7 whitespace-pre-wrap">
              {pitchText}
            </p>
          ) : (
            <pre className="text-sm text-slate-700 whitespace-pre-wrap">
              {JSON.stringify(result, null, 2)}
            </pre>
          )}

          <p className="text-xs text-slate-400 mt-4">
            Mode: {result.mode || "Backend Demo Mode"}
          </p>
        </div>
      )}
    </div>
  );
}

export default SalesPitch;

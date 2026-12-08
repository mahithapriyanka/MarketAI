
import { useState } from "react";
import { Sparkles, Copy, RefreshCw } from "lucide-react";
import { saveSalesPitch, generateAIContent } from "../services/api";

export default function SalesPitch() {
  const [product, setProduct] = useState("");
  const [customer, setCustomer] = useState("");
  const [benefits, setBenefits] = useState("");
  const [tone, setTone] = useState("Professional");
  const [pitch, setPitch] = useState("");
  const [saving, setSaving] = useState(false);

  const tones = [
    "Professional",
    "Friendly",
    "Persuasive",
    "Confident",
    "Creative",
  ];

  const labelStyle = {
    display: "block",
    color: "#1e293b",
    fontSize: "15px",
    fontWeight: "700",
    marginBottom: "10px",
  };

  const inputStyle = {
    width: "100%",
    padding: "14px 16px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    backgroundColor: "#ffffff",
    color: "#1e293b",
    fontSize: "15px",
    outline: "none",
    boxSizing: "border-box",
  };

  const generatePitch = async () => {
    if (!product.trim() || !customer.trim() || !benefits.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    setSaving(true);
    setPitch("");

    try {
      const prompt = `
Task: Generate a Sales Pitch.

Product: ${product.trim()}
Target Customer: ${customer.trim()}
Key Benefits: ${benefits.trim()}
Selected Tone: ${tone}

Create a detailed, personalized and persuasive sales pitch.

Requirements:
- Approximately 180-220 words.
- Write 3-4 meaningful paragraphs.
- Start with an engaging hook.
- Explain how the product benefits the target customer.
- Explain all supplied benefits naturally.
- Use the selected tone.
- End with a strong call to action.
- Do not simply repeat the supplied information.
- Do not invent product features, claims, prices or guarantees.

Return a valid JSON object with these keys:
sales_pitch, product, target_customer, key_benefits, pitch_tone, call_to_action.
`;

      const response = await generateAIContent(prompt);

      const result = response?.result ?? response;

      if (!result?.sales_pitch) {
        throw new Error("AI did not return a valid sales pitch.");
      }

      const generatedPitch =
  typeof result.sales_pitch === "string"
    ? result.sales_pitch
    : JSON.stringify(result.sales_pitch);

      setPitch(generatedPitch);

      try {
        await saveSalesPitch({
          product: product.trim(),
          customer: customer.trim(),
          benefits: benefits.trim(),
          tone,
          pitch: generatedPitch,
        });
      } catch (saveError) {
        console.error("Sales pitch save error:", saveError);
        alert("Pitch generated, but saving failed. Please try again.");
      }

    } catch (error) {
      console.error("AI Sales Pitch generation error:", error);
      alert(
        error?.message ||
        "Unable to generate sales pitch. Please check the backend connection."
      );
    } finally {
      setSaving(false);
    }
  };

  const copyPitch = async () => {
    try {
      await navigator.clipboard.writeText(pitch);
      alert("Sales pitch copied successfully!");
    } catch (error) {
      alert("Unable to copy the sales pitch.");
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#f8fafc",
      padding: "30px",
      color: "#1e293b",
    }}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <h1 style={{
          color: "#0f172a",
          fontSize: "30px",
          fontWeight: "800",
          marginBottom: "8px",
        }}>
          AI Sales Pitch Generator
        </h1>

        <p style={{
          color: "#64748b",
          fontSize: "15px",
          marginBottom: "30px",
        }}>
          Create persuasive AI-powered sales pitches for your customers.
        </p>

        <div style={{
          backgroundColor: "#ffffff",
          padding: "32px",
          borderRadius: "18px",
          border: "1px solid #e2e8f0",
          boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
        }}>
          <div style={{ marginBottom: "25px" }}>
            <label style={labelStyle}>Product / Service</label>
            <input
              style={inputStyle}
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Enter your product or service"
            />
          </div>

          <div style={{ marginBottom: "25px" }}>
            <label style={labelStyle}>Target Customer</label>
            <input
              style={inputStyle}
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Example: College Students, Business Owners"
            />
          </div>

          <div style={{ marginBottom: "25px" }}>
            <label style={labelStyle}>Key Benefits</label>
            <textarea
              style={{
                ...inputStyle,
                minHeight: "120px",
                resize: "vertical",
              }}
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              placeholder="Describe the main benefits of your product or service"
            />
          </div>

          <div style={{ marginBottom: "30px" }}>
            <label style={labelStyle}>Pitch Tone</label>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
            }}>
              {tones.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setTone(item)}
                  style={{
                    padding: "11px 20px",
                    borderRadius: "9px",
                    border: tone === item
                      ? "1px solid #7c3aed"
                      : "1px solid #cbd5e1",
                    backgroundColor: tone === item
                      ? "#7c3aed"
                      : "#ffffff",
                    color: tone === item
                      ? "#ffffff"
                      : "#334155",
                    fontWeight: "600",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={generatePitch}
            disabled={saving}
            style={{
              width: "100%",
              padding: "16px",
              backgroundColor: "#7c3aed",
              color: "#ffffff",
              border: "none",
              borderRadius: "10px",
              fontSize: "16px",
              fontWeight: "700",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.7 : 1,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <Sparkles size={19} />
            {saving ? "Generating AI Sales Pitch..." : "Generate Sales Pitch"}
          </button>

          {pitch && (
            <div style={{
              marginTop: "25px",
              padding: "24px",
              backgroundColor: "#f5f3ff",
              border: "1px solid #ddd6fe",
              borderRadius: "12px",
            }}>
              <div style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "12px",
                marginBottom: "15px",
              }}>
                <h2 style={{
                  color: "#5b21b6",
                  fontSize: "20px",
                  fontWeight: "700",
                  margin: 0,
                }}>
                  Generated Sales Pitch
                </h2>

                <button
                  onClick={copyPitch}
                  style={{
                    padding: "9px 14px",
                    border: "1px solid #c4b5fd",
                    borderRadius: "8px",
                    backgroundColor: "#ffffff",
                    color: "#5b21b6",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                  }}
                >
                  <Copy size={16} />
                  Copy Pitch
                </button>
              </div>

              <p style={{
                color: "#334155",
                whiteSpace: "pre-line",
                lineHeight: "1.8",
              }}>
                {pitch}
              </p>

              <button
                onClick={generatePitch}
                disabled={saving}
                style={{
                  marginTop: "15px",
                  padding: "11px 17px",
                  backgroundColor: "#7c3aed",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  cursor: saving ? "not-allowed" : "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <RefreshCw size={16} />
                Regenerate Pitch
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

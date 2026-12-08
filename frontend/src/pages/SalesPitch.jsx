
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { saveSalesPitch } from "../services/api";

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

    const generatedPitch = `Hello ${customer}!

Introducing ${product}, designed especially for your needs.

${benefits}

Experience the difference today. Let's get started!`;

    setSaving(true);

    try {
      await saveSalesPitch({
        product: product.trim(),
        customer: customer.trim(),
        benefits: benefits.trim(),
        tone,
        pitch: generatedPitch,
      });

      setPitch(generatedPitch);
      alert("Sales pitch generated and saved successfully!");
    } catch (error) {
      console.error("Sales pitch save error:", error);
      alert("Unable to save sales pitch. Please try again.");
    } finally {
      setSaving(false);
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
          Create persuasive sales pitches for your customers.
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
            {saving ? "Saving Sales Pitch..." : "Generate Sales Pitch"}
          </button>

          {pitch && (
            <div style={{
              marginTop: "25px",
              padding: "24px",
              backgroundColor: "#f5f3ff",
              border: "1px solid #ddd6fe",
              borderRadius: "12px",
            }}>
              <h2 style={{
                color: "#5b21b6",
                fontSize: "20px",
                fontWeight: "700",
                marginBottom: "15px",
              }}>
                Generated Sales Pitch
              </h2>

              <p style={{
                color: "#334155",
                whiteSpace: "pre-line",
                lineHeight: "1.8",
              }}>
                {pitch}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

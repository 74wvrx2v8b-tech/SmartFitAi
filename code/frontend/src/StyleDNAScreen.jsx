import { useRef, useState } from "react";
import { colors } from "./design-system/colors";
import { shareElementAsImage } from "./utils/shareImage";


function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 0",
        borderBottom: `1px solid ${colors.border}`,
      }}
    >
      <span style={{ color: colors.textSecondary, fontSize: "13px" }}>{label}</span>
      <span style={{ color: colors.text, fontSize: "14px", fontWeight: "600" }}>{value}</span>
    </div>
  );
}

function ColorSwatches({ colorsList }) {
  if (!colorsList || colorsList.length === 0) return null;

  const isHex = colorsList[0]?.startsWith("#");

  return (
    <div style={{ padding: "12px 0", borderBottom: `1px solid ${colors.border}` }}>
      <span style={{ color: colors.textSecondary, fontSize: "13px", display: "block", marginBottom: "10px" }}>
        Signature Colors
      </span>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {colorsList.map((c, i) => (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "4px" }}>
            <span
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                background: isHex ? c : colors.primary,
                border: `2px solid ${colors.border}`,
                display: "block",
              }}
            />
            {!isHex && (
              <span style={{ color: colors.textMuted, fontSize: "10px" }}>{c}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function Callout({ icon, text }) {
  if (!text) return null;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: "10px",
        background: "rgba(212, 175, 55, 0.06)",
        border: "1px solid rgba(212, 175, 55, 0.2)",
        borderRadius: "14px",
        padding: "12px 14px",
        marginTop: "12px",
      }}
    >
      <span style={{ fontSize: "14px", color: colors.gold }}>{icon}</span>
      <p style={{ color: colors.textSecondary, fontSize: "12.5px", lineHeight: "1.5", margin: 0 }}>
        {text}
      </p>
    </div>
  );
}

export default function StyleDNAScreen({
  result,
  styleDNA,
  onViewLooks
}) {
  const bodyShape =
    result?.style_dna?.body_shape?.body_shape ||
    "Unknown";

  const skinTone =
    result?.style_dna?.skin_tone?.tone ||
    "Unknown";

  const today = new Date().toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const reportRef = useRef(null);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState(null);
  const [dossierNumber] = useState(() => Math.floor(Math.random() * 89999 + 10000));

  async function handleShareReport() {
    setShareError(null);
    setSharing(true);
    try {
      await shareElementAsImage(
        reportRef.current,
        "smartfit-style-dna-report.png",
        `My Style DNA: ${styleDNA?.styleIdentity || "SmartFit AI"} — ${bodyShape} shape, ${skinTone} tone.`
      );
    } catch (err) {
      setShareError(err.message || "Couldn't share your report.");
    } finally {
      setSharing(false);
    }
  }

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "420px",
        margin: "0 auto",
      }}
    >
      <div ref={reportRef}>
        {/* Luxury Passport Header */}

        <div
          className="luxury-card"
          style={{
            background: "linear-gradient(180deg, #13161F 0%, #0D0F14 100%)",
            borderRadius: "24px",
            padding: "24px 20px",
            marginBottom: "16px",
            border: "1px solid rgba(212, 175, 55, 0.3)",
            boxShadow: "0 12px 36px rgba(0, 0, 0, 0.5), 0 0 20px rgba(212, 175, 55, 0.1)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <span style={{ color: colors.gold, fontSize: "10px", letterSpacing: "0.2em", textTransform: "uppercase", fontWeight: "600" }}>
              Atelier &bull; Dossier N&deg; {dossierNumber}
            </span>
            <span style={{ color: colors.textSecondary, fontSize: "11px" }}>
              {today}
            </span>
          </div>

          <div
            style={{
              background: "rgba(212, 175, 55, 0.08)",
              border: "1px solid rgba(212, 175, 55, 0.25)",
              borderRadius: "18px",
              padding: "18px",
              textAlign: "center",
            }}
          >
            <p style={{ color: colors.gold, fontSize: "11px", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: "600", margin: "0 0 4px 0" }}>
              Couture Archetype
            </p>
            <h2
              style={{
                fontFamily: "var(--font-serif)",
                color: "#FFFFFF",
                fontSize: "26px",
                fontWeight: "500",
                letterSpacing: "0.03em",
                margin: "0 0 4px 0",
              }}
            >
              {styleDNA?.styleIdentity || "Signature Minimalist"}
            </h2>
            <p style={{ color: colors.textSecondary, fontSize: "12.5px", margin: 0 }}>
              {styleDNA?.archetype || "Tailored Architectural Elegance"}
            </p>
          </div>
        </div>

        {/* Report Specifications */}

        <div
          className="luxury-card"
          style={{
            background: "#0D0F14",
            borderRadius: "22px",
            padding: "20px",
            marginBottom: "20px",
            border: `1px solid ${colors.border}`,
          }}
        >
          <InfoRow label="Tailoring Line" value={styleDNA?.fitPreference} />
          <InfoRow label="Lifestyle Domain" value={styleDNA?.lifestyle} />
          <InfoRow label="Harmonic Undertone" value={skinTone || "Awaiting Scan"} />
          <InfoRow label="Morphological Silhouette" value={bodyShape} />
          <ColorSwatches colorsList={styleDNA?.signatureColors} />

          <Callout icon="✦" text={styleDNA?.bodyShapeTip} />
          <Callout icon="✦" text={styleDNA?.skinToneNote} />
        </div>
      </div>

      {shareError && (
        <p style={{ color: "#F43F5E", fontSize: "12px", textAlign: "center", marginBottom: "12px" }}>
          ⚠️ {shareError}
        </p>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <button
          onClick={onViewLooks}
          style={{
            width: "100%",
            background: "linear-gradient(135deg, #E5C365 0%, #D4AF37 50%, #C5A059 100%)",
            color: "#08090C",
            border: "none",
            padding: "18px",
            borderRadius: "18px",
            fontWeight: "700",
            fontSize: "13.5px",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            cursor: "pointer",
            boxShadow: "0 8px 24px rgba(212, 175, 55, 0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <span>✦</span>
          <span>Explore Bespoke Looks</span>
        </button>

        <button
          onClick={handleShareReport}
          disabled={sharing}
          style={{
            width: "100%",
            background: "transparent",
            color: colors.textSecondary,
            border: `1px solid ${colors.border}`,
            padding: "14px",
            borderRadius: "18px",
            fontWeight: "600",
            fontSize: "13px",
            letterSpacing: "0.04em",
            cursor: sharing ? "wait" : "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = colors.gold;
            e.currentTarget.style.color = "#FFFFFF";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = colors.border;
            e.currentTarget.style.color = colors.textSecondary;
          }}
        >
          {sharing ? "Synthesizing Dossier Image..." : "Export Style DNA Dossier"}
        </button>
      </div>
    </div>
  );
}
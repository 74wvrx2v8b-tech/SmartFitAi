import { colors } from "./design-system/colors";

const CONFIDENCE_BANDS = [
  { min: 85, label: "High Precision Match", icon: "✦", color: colors.gold },
  { min: 65, label: "Good Silhouette Accuracy", icon: "✦", color: colors.goldLight },
  { min: 45, label: "Moderate — Good Lighting Recommended", icon: "✦", color: colors.warning },
  { min: 0, label: "Low Precision — Retake Portrait", icon: "✦", color: colors.error },
];

function getBand(score) {
  if (score === null) return { label: "Confidence Metric Pending", icon: "✦", color: colors.textSecondary };
  return CONFIDENCE_BANDS.find((b) => score >= b.min) || CONFIDENCE_BANDS[CONFIDENCE_BANDS.length - 1];
}

function AnalysisSummary({ bodyShape, confidenceScore }) {
  const band = getBand(confidenceScore);

  return (
    <div
      className="luxury-card"
      style={{
        background: "linear-gradient(180deg, #13161F 0%, #0D0F14 100%)",
        borderRadius: "24px",
        padding: "28px 20px",
        marginBottom: "20px",
        textAlign: "center",
        border: "1px solid rgba(212, 175, 55, 0.28)",
        boxShadow: "0 12px 36px rgba(0, 0, 0, 0.5), 0 0 24px rgba(212, 175, 55, 0.1)",
      }}
    >
      <p
        style={{
          color: colors.gold,
          fontSize: "10.5px",
          letterSpacing: "0.22em",
          textTransform: "uppercase",
          fontWeight: "600",
          marginBottom: "8px",
        }}
      >
        ✦ Biometric Synthesis Complete
      </p>

      <p style={{ color: colors.textSecondary, fontSize: "12.5px", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "6px" }}>
        Identified Silhouette
      </p>

      <h2
        style={{
          fontFamily: "var(--font-serif)",
          color: "#FFFFFF",
          fontSize: "36px",
          fontWeight: "500",
          letterSpacing: "0.04em",
          margin: "0 0 16px 0",
        }}
      >
        {bodyShape}
      </h2>

      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          background: "rgba(212, 175, 55, 0.08)",
          border: `1px solid ${band.color}`,
          borderRadius: "999px",
          padding: "6px 16px",
        }}
      >
        <span style={{ color: band.color, fontSize: "11px" }}>
          {band.icon}
        </span>
        <span style={{ color: band.color, fontWeight: "600", fontSize: "12px", letterSpacing: "0.04em" }}>
          {confidenceScore !== null ? `${confidenceScore}% &bull; ${band.label}` : band.label}
        </span>
      </div>

      <p style={{ color: colors.textSecondary, lineHeight: "1.6", marginTop: "16px", fontSize: "13px", maxWidth: "340px", marginInline: "auto" }}>
        Morphology and shoulder-to-hip proportions calculated to unlock bespoke tailored garments.
      </p>
    </div>
  );
}

export default AnalysisSummary;
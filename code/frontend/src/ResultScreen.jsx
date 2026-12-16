import AnalysisSummary from "./AnalysisSummary";
import MeasurementBreakdown from "./MeasurementBreakdown";

import { colors } from "./design-system/colors";

function ResultScreen({ result, onSeeOutfits, onReset }) {

  console.log(result);

  const bodyShape =
    result?.style_dna?.body_shape?.body_shape ||
    "Unknown";

  // Pull the unified confidence engine result — falls back gracefully
  // if it's missing (e.g. old cached result, or body shape detection failed
  // and unified_confidence was never computed on the backend).
  const confidenceData = result?.style_dna?.confidence;

  const confidenceScore = confidenceData?.overall_confidence ?? null;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: "420px",
      }}
    >
      <AnalysisSummary bodyShape={bodyShape} confidenceScore={confidenceScore} />
      <MeasurementBreakdown confidenceData={confidenceData} />

      {/* Body Analysis */}

      <div
        className="luxury-card"
        style={{
          background: "#0D0F14",
          borderRadius: "22px",
          padding: "22px 20px",
          marginBottom: "16px",
          border: `1px solid ${colors.border}`,
        }}
      >
        <p
          style={{
            color: colors.gold,
            fontSize: "10.5px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          Haute Silhouette Notes
        </p>

        <p
          style={{
            color: colors.textSecondary,
            lineHeight: "1.7",
            fontSize: "13.5px",
            margin: 0,
          }}
        >
          Your body structure aligns with the <strong style={{ color: "#FFFFFF" }}>{bodyShape}</strong> archetype.
          SmartFit AI will harmonize garment draping, hem lengths, and neckline geometries to highlight your natural proportions.
        </p>
      </div>

      {/* Style DNA Tags */}

      <div
        className="luxury-card"
        style={{
          background: "#0D0F14",
          borderRadius: "22px",
          padding: "20px",
          marginBottom: "16px",
          border: `1px solid ${colors.border}`,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <h3
            style={{
              color: "#FFFFFF",
              margin: 0,
              fontSize: "14px",
              fontWeight: "600",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            Style DNA Pillars
          </h3>
          <span style={{ color: colors.gold, fontSize: "11px" }}>✦ BESPOKE</span>
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
          }}
        >
          {["Proportion Aware", "Harmonic Fit", "Tone-Matched", "Curated Tailoring"].map((tag, idx) => (
            <span
              key={idx}
              style={{
                background: "rgba(212, 175, 55, 0.08)",
                color: colors.gold,
                border: "1px solid rgba(212, 175, 55, 0.25)",
                padding: "6px 14px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "600",
                letterSpacing: "0.02em",
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Recommended Fit */}
      {result?.style_dna?.fit_recommendations && (
        <div
          className="luxury-card"
          style={{
            background: "#0D0F14",
            borderRadius: "22px",
            padding: "22px 20px",
            marginBottom: "20px",
            border: `1px solid ${colors.border}`,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
            <h3
              style={{
                color: "#FFFFFF",
                margin: 0,
                fontSize: "14px",
                fontWeight: "600",
                letterSpacing: "0.04em",
                textTransform: "uppercase",
              }}
            >
              Bespoke Size Guidance
            </h3>
            <span style={{ color: colors.gold, fontSize: "11px" }}>✦ CHARTS</span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "10px",
            }}
          >
            {Object.entries(result.style_dna.fit_recommendations).map(
              ([category, fit]) => (
                <div
                  key={category}
                  style={{
                    background: "rgba(255, 255, 255, 0.02)",
                    borderRadius: "16px",
                    padding: "14px 10px",
                    textAlign: "center",
                    border: "1px solid rgba(255, 255, 255, 0.06)",
                  }}
                >
                  <p
                    style={{
                      color: colors.textSecondary,
                      fontSize: "11px",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      marginBottom: "6px",
                    }}
                  >
                    {category}
                  </p>

                  <p
                    style={{
                      color: colors.gold,
                      fontSize: "24px",
                      fontWeight: "700",
                      margin: 0,
                      fontFamily: "var(--font-serif)",
                    }}
                  >
                    {fit.size_label}
                  </p>

                  {fit.confidence === "low" && (
                    <p
                      style={{
                        color: colors.goldLight,
                        fontSize: "9.5px",
                        letterSpacing: "0.04em",
                        marginTop: "4px",
                        textTransform: "uppercase",
                      }}
                    >
                      Algorithmic Est.
                    </p>
                  )}
                </div>
              )
            )}
          </div>

          <p
            style={{
              color: colors.textSecondary,
              fontSize: "11.5px",
              marginTop: "14px",
              lineHeight: "1.5",
              textAlign: "center",
            }}
          >
            Calculated from keypoint anatomical ratios. Sizing may vary across fashion houses.
          </p>
        </div>
      )}

      {/* CTA */}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <button
          onClick={onSeeOutfits}
          style={{
            width: "100%",
            background: "linear-gradient(135deg, #E5C365 0%, #D4AF37 50%, #C5A059 100%)",
            color: "#08090C",
            border: "none",
            padding: "18px",
            borderRadius: "18px",
            fontSize: "13.5px",
            fontWeight: "700",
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
          <span>Generate Curated Wardrobe</span>
        </button>

        <button
          onClick={onReset}
          style={{
            width: "100%",
            background: "transparent",
            color: colors.textSecondary,
            border: `1px solid ${colors.border}`,
            padding: "14px",
            borderRadius: "18px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: "600",
            letterSpacing: "0.04em",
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
          Analyze Another Portrait
        </button>
      </div>
    </div>
  );
}

export default ResultScreen;
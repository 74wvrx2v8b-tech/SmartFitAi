import { colors } from "./design-system/colors";

function SwatchGrid({ title, subtitle, items, tagColor, badgeText, emptyMessage }) {
  return (
    <div
      className="luxury-card"
      style={{
        background: "#0D0F14",
        borderRadius: "22px",
        padding: "20px",
        marginBottom: "16px",
        border: "1px solid rgba(255, 255, 255, 0.08)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
        <div>
          <h3 style={{ fontFamily: "var(--font-serif)", color: "#FFFFFF", margin: 0, fontSize: "17px", fontWeight: "500" }}>
            {title}
          </h3>
          {subtitle && (
            <p style={{ color: colors.textSecondary, fontSize: "11px", margin: "2px 0 0 0" }}>
              {subtitle}
            </p>
          )}
        </div>
        <span
          style={{
            fontSize: "10px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            fontWeight: "600",
            color: tagColor,
            background: `${tagColor}15`,
            border: `1px solid ${tagColor}35`,
            padding: "3px 10px",
            borderRadius: "999px",
          }}
        >
          {badgeText}
        </span>
      </div>

      {(!items || items.length === 0) && (
        <p style={{ color: colors.textSecondary, fontSize: "12.5px", margin: 0 }}>
          {emptyMessage || "No swatches available."}
        </p>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
        {items && items.map((hex, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              background: "rgba(255, 255, 255, 0.02)",
              border: "1px solid rgba(255, 255, 255, 0.05)",
              borderRadius: "14px",
              padding: "8px 10px",
            }}
          >
            <span
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "8px",
                background: hex,
                border: "1px solid rgba(255, 255, 255, 0.15)",
                boxShadow: "0 2px 8px rgba(0, 0, 0, 0.4)",
                flexShrink: 0,
              }}
            />
            <div>
              <p style={{ color: "#FFFFFF", fontSize: "12px", fontWeight: "600", margin: 0, letterSpacing: "0.02em" }}>
                {hex}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ColorPaletteScreen({
  skinTone,
  colorPalette,
  onBack
}) {
  const palette = colorPalette || { best: [], good: [], avoid: [] };

  return (
    <div style={{ width: "100%", maxWidth: "420px", margin: "0 auto" }}>
      <div
        className="luxury-card"
        style={{
          background: "linear-gradient(180deg, #13161F 0%, #0D0F14 100%)",
          borderRadius: "24px",
          padding: "24px 20px",
          marginBottom: "20px",
          border: "1px solid rgba(212, 175, 55, 0.25)",
          textAlign: "center",
          boxShadow: "0 12px 36px rgba(0, 0, 0, 0.5), 0 0 20px rgba(212, 175, 55, 0.08)",
        }}
      >
        <p
          style={{
            color: colors.gold,
            fontSize: "10px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            fontWeight: "600",
            marginBottom: "6px",
          }}
        >
          Chromatic Intelligence &bull; Swatches
        </p>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            color: "#FFFFFF",
            margin: 0,
            fontSize: "28px",
            fontWeight: "500",
            letterSpacing: "0.02em",
          }}
        >
          Harmonic Color Theory
        </h2>
        <p style={{ color: colors.textSecondary, marginTop: "8px", fontSize: "13px" }}>
          Calibrated for undertone: <strong style={{ color: colors.gold }}>{skinTone || "Awaiting Scan"}</strong>
        </p>
      </div>

      <SwatchGrid
        title="Harmonic Signature Tones"
        subtitle="Maximizes natural undertone vibrancy"
        items={palette.best}
        tagColor={colors.gold}
        badgeText="Optimal"
        emptyMessage="Run a silhouette analysis to extract signature colors."
      />

      <SwatchGrid
        title="Versatile Neutral Complements"
        subtitle="Flattering secondary foundation shades"
        items={palette.good}
        tagColor="#9CA3AF"
        badgeText="Complementary"
      />

      <SwatchGrid
        title="Discordant Contrast Tones"
        subtitle="Prone to washing out or clashing with undertone"
        items={palette.avoid}
        tagColor="#F43F5E"
        badgeText="Muted"
      />

      <button
        onClick={onBack}
        style={{
          width: "100%",
          background: "transparent",
          color: colors.textSecondary,
          border: `1px solid ${colors.border}`,
          padding: "14px",
          borderRadius: "16px",
          cursor: "pointer",
          fontWeight: "600",
          fontSize: "13px",
          letterSpacing: "0.04em",
          marginTop: "6px",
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
        &larr; Return To Dashboard
      </button>
    </div>
  );
}

export default ColorPaletteScreen;
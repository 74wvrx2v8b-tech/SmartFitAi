import { colors } from "./design-system/colors";

function MeasurementBreakdown({ confidenceData }) {
  if (!confidenceData?.breakdown) return null;

  const rows = [
    { label: "Image Resolution & Fidelity", value: confidenceData.breakdown.image_quality },
    { label: "Facial Undertone Mapping", value: confidenceData.breakdown.face_detection },
    { label: "Pose & Skeleton Alignment", value: confidenceData.breakdown.pose_detection },
    { label: "Morphological Shape Match", value: confidenceData.breakdown.body_shape },
  ];

  return (
    <div
      className="luxury-card"
      style={{
        background: "#0D0F14",
        borderRadius: "22px",
        padding: "20px 18px",
        marginBottom: "20px",
        border: `1px solid ${colors.border}`,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h3 style={{ color: "#FFFFFF", margin: 0, fontSize: "14px", fontWeight: "600", letterSpacing: "0.04em", textTransform: "uppercase" }}>
          Confidence Breakdown
        </h3>
        <span style={{ color: colors.gold, fontSize: "11px", letterSpacing: "0.08em" }}>
          ✦ METRICS
        </span>
      </div>

      {rows.map((row) => (
        <div
          key={row.label}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "12px",
            fontSize: "12.5px",
          }}
        >
          <span style={{ color: colors.textSecondary }}>{row.label}</span>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", width: "130px" }}>
            <div
              style={{
                flex: 1,
                height: "4px",
                background: "rgba(255, 255, 255, 0.06)",
                borderRadius: "999px",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${row.value}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, #D4AF37 0%, #E8CF7C 100%)",
                  borderRadius: "999px",
                }}
              />
            </div>
            <span style={{ color: colors.gold, minWidth: "30px", textAlign: "right", fontWeight: "600", fontSize: "11px" }}>
              {row.value}%
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default MeasurementBreakdown;
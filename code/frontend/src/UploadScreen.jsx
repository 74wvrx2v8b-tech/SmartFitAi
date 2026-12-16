import { useState } from "react";
import { colors } from "./design-system/colors";
import CameraCapture from "./CameraCapture";

function UploadScreen({ preview, loading, onUpload, onAnalyze }) {
  const [showCamera, setShowCamera] = useState(false);

  function handleCameraCapture(file) {
    onUpload({ target: { files: [file] } });
    setShowCamera(false);
  }

  return (
    <div style={{ width: "100%", maxWidth: "420px", margin: "0 auto" }}>
      {/* Hero Section */}
      <div style={{ marginBottom: "28px", textAlign: "center" }}>
        <p
          style={{
            color: colors.gold,
            fontSize: "10px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontWeight: "600",
            marginBottom: "8px",
          }}
        >
          Silhouette &amp; Proportion Analysis
        </p>
        <h2
          style={{
            fontFamily: "var(--font-serif)",
            color: "#FFFFFF",
            fontSize: "30px",
            fontWeight: "500",
            letterSpacing: "0.02em",
            margin: "0 0 10px 0",
          }}
        >
          Curate Your Style DNA
        </h2>
        <p style={{ color: colors.textSecondary, fontSize: "14px", lineHeight: "1.6", maxWidth: "340px", margin: "0 auto" }}>
          Provide a clear, full-body portrait for algorithmic body-shape matching and bespoke tailoring recommendations.
        </p>
      </div>

      {/* Upload Card */}
      <div
        className="luxury-card"
        style={{
          background: "linear-gradient(180deg, #12151D 0%, #0D0F14 100%)",
          border: preview ? "1px solid rgba(212, 175, 55, 0.4)" : `1px solid ${colors.border}`,
          borderRadius: "24px",
          padding: "26px 20px",
          textAlign: "center",
          marginBottom: "20px",
          boxShadow: preview ? "0 12px 36px rgba(0, 0, 0, 0.6), 0 0 20px rgba(212, 175, 55, 0.12)" : "0 8px 30px rgba(0, 0, 0, 0.4)",
        }}
      >
        {preview ? (
          <>
            <div
              style={{
                position: "relative",
                width: "220px",
                height: "260px",
                margin: "0 auto 18px",
                borderRadius: "20px",
                overflow: "hidden",
                border: "1px solid rgba(212, 175, 55, 0.5)",
                boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              }}
            >
              <img
                src={preview}
                alt="preview"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  background: "linear-gradient(transparent, rgba(8, 9, 12, 0.8))",
                  height: "40px",
                }}
              />
            </div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                background: "rgba(16, 185, 129, 0.1)",
                border: "1px solid rgba(16, 185, 129, 0.25)",
                borderRadius: "999px",
                padding: "6px 14px",
                marginBottom: "18px",
              }}
            >
              <span style={{ color: "#10B981", fontSize: "12px" }}>✦</span>
              <span style={{ color: "#10B981", fontSize: "12px", fontWeight: "600", letterSpacing: "0.04em" }}>
                Portrait Ready For Synthesis
              </span>
            </div>
          </>
        ) : (
          <>
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(212, 175, 55, 0.15) 0%, rgba(20, 23, 32, 0) 70%)",
                border: "1px solid rgba(212, 175, 55, 0.25)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 16px",
                color: colors.gold,
                fontSize: "28px",
              }}
            >
              ✦
            </div>
            <p style={{ color: "#FFFFFF", fontWeight: "600", fontSize: "16px", marginBottom: "6px", letterSpacing: "0.02em" }}>
              Full-Length Portrait
            </p>
            <p style={{ color: colors.textSecondary, fontSize: "13px", marginBottom: "22px" }}>
              Standing straight &bull; Neutral lighting &bull; Unobstructed view
            </p>
          </>
        )}

        <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            onClick={() => setShowCamera(true)}
            style={{
              flex: 1,
              background: "linear-gradient(135deg, #1C202B 0%, #141720 100%)",
              color: "#FFFFFF",
              padding: "12px 18px",
              borderRadius: "999px",
              border: `1px solid ${colors.border}`,
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "13px",
              letterSpacing: "0.02em",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = colors.gold)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = colors.border)}
          >
            <span>📷</span>
            <span>Camera</span>
          </button>

          <label
            style={{
              flex: 1,
              background: "linear-gradient(135deg, #1C202B 0%, #141720 100%)",
              color: "#FFFFFF",
              border: `1px solid ${colors.border}`,
              padding: "12px 18px",
              borderRadius: "999px",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "13px",
              letterSpacing: "0.02em",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              boxSizing: "border-box",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = colors.gold)}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = colors.border)}
          >
            <span>🖼️</span>
            <span>Gallery</span>
            <input type="file" accept="image/*" onChange={onUpload} style={{ display: "none" }} />
          </label>
        </div>
      </div>

      {/* Analysis Features Pillars */}
      <div
        className="luxury-card"
        style={{
          padding: "18px 20px",
          marginBottom: "24px",
          background: "#0D0F14",
        }}
      >
        <p
          style={{
            color: colors.gold,
            fontSize: "10.5px",
            fontWeight: "600",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            marginBottom: "14px",
          }}
        >
          Styling Intelligence Engine
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", textAlign: "left" }}>
          {[
            { label: "Keypoint Skeleton", desc: "17-point pose estimation" },
            { label: "Silhouette Class", desc: "Golden-ratio morphology" },
            { label: "Undertone Palette", desc: "18-spectrum skin matching" },
            { label: "Bespoke Sizing", desc: "Chest & hip band chart" },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                border: "1px solid rgba(255, 255, 255, 0.05)",
                borderRadius: "14px",
                padding: "10px 12px",
              }}
            >
              <p style={{ color: "#FFFFFF", fontSize: "12px", fontWeight: "600", margin: "0 0 2px 0" }}>
                ✦ {item.label}
              </p>
              <p style={{ color: colors.textSecondary, fontSize: "11px", margin: 0 }}>
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Primary Action Button */}
      {preview && (
        <button
          onClick={onAnalyze}
          disabled={loading}
          style={{
            width: "100%",
            background: loading
              ? "rgba(212, 175, 55, 0.4)"
              : "linear-gradient(135deg, #E5C365 0%, #D4AF37 50%, #C5A059 100%)",
            color: "#08090C",
            border: "none",
            padding: "18px",
            borderRadius: "18px",
            fontSize: "14px",
            fontWeight: "700",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            cursor: loading ? "wait" : "pointer",
            boxShadow: "0 10px 30px rgba(212, 175, 55, 0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          {loading ? (
            <>
              <span style={{ display: "inline-block", animation: "pulse 1s infinite" }}>✦</span>
              <span>Analyzing Silhouette &amp; Proportions...</span>
            </>
          ) : (
            <>
              <span>✦</span>
              <span>Generate My Style DNA</span>
            </>
          )}
        </button>
      )}

      {showCamera && (
        <CameraCapture
          onCapture={handleCameraCapture}
          onClose={() => setShowCamera(false)}
        />
      )}
    </div>
  );
}

export default UploadScreen;
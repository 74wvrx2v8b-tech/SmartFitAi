import { useState, useEffect } from "react";
import { colors } from "./design-system/colors";

function WardrobeScreen({ accessToken, onBack }) {
  const [looks, setLooks] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(accessToken));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!accessToken) {
      return;
    }

    let cancelled = false;

    async function loadLooks() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/looks/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) throw new Error("Failed to load wardrobe");
        const data = await res.json();
        if (cancelled) return;
        setLooks(data.looks || []);
      } catch (err) {
        if (cancelled) return;
        setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLooks();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  async function handleDelete(lookId) {
    const prev = looks;
    setLooks((current) => current.filter((l) => l.id !== lookId)); // optimistic

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/looks/${lookId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error();
    } catch {
      setLooks(prev); // revert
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
          Capsule Archive &bull; Vault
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
          The Curated Wardrobe
        </h2>

        <p
          style={{
            color: colors.textSecondary,
            fontSize: "13px",
            marginTop: "6px",
          }}
        >
          Your personal collection of saved silhouettes and looks
        </p>
      </div>

      {loading && (
        <p style={{ color: colors.gold, textAlign: "center", fontSize: "13px", padding: "20px 0" }}>
          ✦ Accessing wardrobe vault...
        </p>
      )}

      {error && (
        <p style={{ color: "#F43F5E", textAlign: "center", fontSize: "13px", marginBottom: "16px" }}>
          ⚠️ {error}
        </p>
      )}

      {!loading && looks.length === 0 && !error && (
        <div
          className="luxury-card"
          style={{
            background: "#0D0F14",
            borderRadius: "20px",
            padding: "36px 20px",
            textAlign: "center",
            border: `1px solid ${colors.border}`,
          }}
        >
          <p style={{ fontSize: "28px", color: colors.gold, marginBottom: "8px" }}>✦</p>
          <h3 style={{ fontFamily: "var(--font-serif)", color: "#FFFFFF", fontSize: "20px", fontWeight: "500", margin: "0 0 8px 0" }}>
            Vault Awaiting Curation
          </h3>

          <p
            style={{
              color: colors.textSecondary,
              fontSize: "13px",
              lineHeight: "1.6",
              maxWidth: "280px",
              margin: "0 auto",
            }}
          >
            Explore your outfit feed and save your favorite ensemble recommendations to build your lookbook.
          </p>
        </div>
      )}

      {!loading && looks.length > 0 && (
        <div
          style={{
            display: "grid",
            gap: "12px",
          }}
        >
          {looks.map((look) => (
            <div
              key={look.id}
              className="luxury-card"
              style={{
                background: "#0D0F14",
                borderRadius: "18px",
                overflow: "hidden",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div
                style={{
                  height: "70px",
                  background: look.color || colors.primary,
                  position: "relative",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background: "linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(13,15,20,0.9) 100%)",
                  }}
                />
              </div>

              <div style={{ padding: "14px 16px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <h3
                    style={{
                      fontFamily: "var(--font-serif)",
                      color: "#FFFFFF",
                      margin: "0 0 4px 0",
                      fontSize: "18px",
                      fontWeight: "600",
                    }}
                  >
                    {look.outfit_name}
                  </h3>

                  <button
                    onClick={() => handleDelete(look.id)}
                    style={{
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "none",
                      color: colors.textMuted,
                      cursor: "pointer",
                      fontSize: "14px",
                      padding: "4px 8px",
                      borderRadius: "6px",
                    }}
                  >
                    &times;
                  </button>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                  <span
                    style={{
                      color: colors.gold,
                      fontSize: "11px",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      fontWeight: "600",
                    }}
                  >
                    {look.occasion || "Bespoke"}
                  </span>
                  <span style={{ color: colors.border }}>&bull;</span>
                  <span
                    style={{
                      color: colors.textSecondary,
                      fontSize: "12px",
                    }}
                  >
                    {look.style_identity || "Signature Style"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={onBack}
        style={{
          width: "100%",
          marginTop: "20px",
          background: "transparent",
          color: colors.textSecondary,
          border: `1px solid ${colors.border}`,
          padding: "14px",
          borderRadius: "16px",
          fontWeight: "600",
          fontSize: "13px",
          letterSpacing: "0.04em",
          cursor: "pointer",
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

export default WardrobeScreen;
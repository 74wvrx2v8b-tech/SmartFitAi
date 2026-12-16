import { useState, useEffect } from "react";
import { colors } from "./design-system/colors";

export default function HomeScreen({
  accessToken,
  styleDNA,
  onAnalyze,
  onViewLooks,
  onPalette,
}) {
  // Module 3: dashboard now owns its own data fetch instead of relying
  // on session-only `result` state passed down from App.jsx. This is
  // what makes "Previous Analysis" and "Recent Activity" survive a
  // page refresh — before this, the dashboard forgot everything the
  // moment the tab reloaded.
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(accessToken));
  const [error, setError] = useState(null);

  useEffect(() => {
    // Backend now reads the user from the verified JWT via
    // Depends(get_current_user) at /analyses/me — it no longer accepts
    // a client-supplied user_id in the URL (that was a deliberate
    // security fix). So this fetch is gated on accessToken, not userId.
    if (!accessToken) {
      return;
    }

    let cancelled = false;

    async function loadAnalyses() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/analyses/me?limit=10`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );

        if (res.status === 401) {
          throw new Error("Session expired — please log in again");
        }
        if (!res.ok) throw new Error("Failed to load analysis history");

        const data = await res.json();
        if (cancelled) return;

        setAnalyses(data.analyses || []);
      } catch (err) {
        console.error("Failed to load analyses:", err);
        if (cancelled) return;
        setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadAnalyses();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  const latest = analyses[0] || null;
  const skinTone = latest?.skin_tone;
  const bodyShape = latest?.body_shape;
  const bodyShapeConfidence = latest?.body_shape_confidence;

  // "Previous Analysis" — everything after the most recent one
  const previousAnalyses = analyses.slice(1, 4);

  // "Recent Activity" — derived from the same analyses list for now.
  // Each analysis run is one activity event. Saved-look events can be
  // merged in here later once WardrobeScreen persists to a backend
  // table instead of local-only state.
  const recentActivity = analyses.slice(0, 5).map((a) => ({
    id: a.id,
    label: `Analysis run — ${a.body_shape || "Unknown shape"}`,
    date: a.created_at,
  }));

  function formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        paddingBottom: "100px",
      }}
    >

      {/* Welcome Card — Haute Editorial Masthead */}

      <div
        className="luxury-card"
        style={{
          background: "linear-gradient(180deg, #13161F 0%, #0D0F14 100%)",
          border: "1px solid rgba(212, 175, 55, 0.25)",
          borderRadius: "24px",
          padding: "24px 20px",
          textAlign: "center",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.5), 0 0 20px rgba(212, 175, 55, 0.08)",
        }}
      >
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
          Haute Intelligence &bull; Bespoke Wardrobe
        </p>

        <h2
          style={{
            fontFamily: "var(--font-serif)",
            color: "#FFFFFF",
            margin: 0,
            fontSize: "30px",
            fontWeight: "500",
            letterSpacing: "0.02em",
          }}
        >
          The Personal Style Suite
        </h2>

        <p
          style={{
            color: colors.textSecondary,
            marginTop: "10px",
            lineHeight: "1.6",
            fontSize: "13.5px",
            maxWidth: "340px",
            marginInline: "auto",
          }}
        >
          Flawless proportions curated by computer vision and harmonic undertone profiling.
        </p>
      </div>

      {/* Style Profile Dossier */}

      <div
        className="luxury-card"
        style={{
          background: "linear-gradient(180deg, #13161F 0%, #0D0F14 100%)",
          border: `1px solid ${colors.border}`,
          borderRadius: "24px",
          padding: "22px 20px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
            paddingBottom: "10px",
          }}
        >
          <span
            style={{
              color: colors.gold,
              fontSize: "10px",
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              fontWeight: "600",
            }}
          >
            Style DNA Dossier
          </span>
          <span style={{ color: colors.textSecondary, fontSize: "11px" }}>
            ✦ Verified
          </span>
        </div>

        {loading ? (
          <p style={{ color: colors.textSecondary, textAlign: "center", fontSize: "13px", padding: "16px 0" }}>
            Retrieving couture dossier...
          </p>
        ) : (
          <>
            <h3
              style={{
                fontFamily: "var(--font-serif)",
                color: "#FFFFFF",
                textAlign: "center",
                fontWeight: "500",
                fontSize: "22px",
                margin: "0 0 4px 0",
                letterSpacing: "0.03em",
              }}
            >
              {styleDNA?.styleIdentity || (latest ? "Signature Silhouette" : "Dossier Pending")}
            </h3>

            <p
              style={{
                color: colors.gold,
                textAlign: "center",
                fontSize: "12px",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                marginBottom: "18px",
                fontWeight: "500",
              }}
            >
              {styleDNA?.fitPreference || "Harmonic proportions & tailored balance"}
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "8px",
                background: "rgba(0, 0, 0, 0.35)",
                border: "1px solid rgba(255, 255, 255, 0.05)",
                borderRadius: "16px",
                padding: "14px 10px",
                textAlign: "center",
              }}
            >
              <div>
                <p style={{ color: colors.textSecondary, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px 0" }}>
                  Undertone
                </p>
                <h4 style={{ color: colors.gold, margin: 0, fontSize: "13px", fontWeight: "600" }}>
                  {skinTone || "Pending"}
                </h4>
              </div>

              <div style={{ borderInline: "1px solid rgba(255, 255, 255, 0.06)" }}>
                <p style={{ color: colors.textSecondary, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px 0" }}>
                  Morphology
                </p>
                <h4 style={{ color: "#FFFFFF", margin: 0, fontSize: "13px", fontWeight: "600" }}>
                  {bodyShape || "—"}
                  {bodyShapeConfidence ? (
                    <span style={{ color: colors.gold, fontSize: "10px", display: "block", fontWeight: "400" }}>
                      {bodyShapeConfidence}%
                    </span>
                  ) : null}
                </h4>
              </div>

              <div>
                <p style={{ color: colors.textSecondary, fontSize: "10px", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px 0" }}>
                  Sessions
                </p>
                <h4 style={{ color: "#FFFFFF", margin: 0, fontSize: "13px", fontWeight: "600" }}>
                  {analyses.length}
                </h4>
              </div>
            </div>
          </>
        )}

        {error && (
          <p style={{ color: "#F43F5E", fontSize: "12px", textAlign: "center", marginTop: "12px" }}>
            {error}
          </p>
        )}
      </div>

      {/* Primary Actions */}

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        <button
          onClick={onAnalyze}
          style={{
            background: "linear-gradient(135deg, #E5C365 0%, #D4AF37 50%, #C5A059 100%)",
            color: "#08090C",
            border: "none",
            borderRadius: "16px",
            padding: "16px",
            fontWeight: "700",
            fontSize: "13px",
            letterSpacing: "0.08em",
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
          <span>{latest ? "Recalibrate Silhouette" : "Analyze Silhouette"}</span>
        </button>

        {latest && onViewLooks && (
          <button
            onClick={onViewLooks}
            style={{
              background: "rgba(212, 175, 55, 0.08)",
              color: "#FFFFFF",
              border: "1px solid rgba(212, 175, 55, 0.35)",
              borderRadius: "16px",
              padding: "16px",
              fontWeight: "600",
              fontSize: "13px",
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
            }}
          >
            <span>👗</span>
            <span>Explore Curated Looks</span>
          </button>
        )}

        <button
          onClick={onPalette}
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            color: colors.textSecondary,
            border: `1px solid ${colors.border}`,
            borderRadius: "16px",
            padding: "14px",
            fontWeight: "600",
            fontSize: "13px",
            letterSpacing: "0.04em",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "8px",
          }}
        >
          <span>🎨</span>
          <span>View Color Intelligence</span>
        </button>
      </div>

      {/* Previous Analysis */}

      <div
        className="luxury-card"
        style={{
          background: "#0D0F14",
          border: `1px solid ${colors.border}`,
          borderRadius: "20px",
          padding: "20px",
        }}
      >
        <h3
          style={{
            fontFamily: "var(--font-serif)",
            color: "#FFFFFF",
            marginTop: 0,
            marginBottom: "16px",
            fontSize: "18px",
            fontWeight: "500",
            textAlign: "center",
          }}
        >
          Analysis Archive
        </h3>

        {loading && (
          <p style={{ color: colors.textSecondary, textAlign: "center", fontSize: "13px" }}>
            Loading archive...
          </p>
        )}

        {!loading && previousAnalyses.length === 0 && (
          <p style={{ color: colors.textSecondary, textAlign: "center", fontSize: "13px" }}>
            {analyses.length === 0
              ? "Run your first analysis to see it here."
              : "No earlier analyses yet — this is your first one."}
          </p>
        )}

        {!loading &&
          previousAnalyses.map((a) => (
            <div
              key={a.id}
              style={{
                background: "rgba(255, 255, 255, 0.02)",
                border: "1px solid rgba(255, 255, 255, 0.05)",
                borderRadius: "14px",
                padding: "14px",
                marginBottom: "10px",
              }}
            >
              <p style={{ color: "#FFFFFF", fontWeight: "600", marginBottom: "4px", fontSize: "13px" }}>
                {a.body_shape || "Silhouette"} · {a.skin_tone || "Undertone"}
              </p>
              <p style={{ color: colors.textSecondary, fontSize: "11px", margin: 0 }}>
                {formatDate(a.created_at)}
              </p>
            </div>
          ))}
      </div>

      {/* Recent Activity */}

      <div
        style={{
          background: "#111827",
          border: `1px solid ${colors.border}`,
          borderRadius: "24px",
          padding: "20px",
        }}
      >
        <h3
          style={{
            color: "#FFFFFF",
            textAlign: "center",
            marginTop: 0,
            marginBottom: "18px",
          }}
        >
          Recent Activity
        </h3>

        {!loading && recentActivity.length === 0 && (
          <p style={{ color: colors.textSecondary, textAlign: "center", fontSize: "13px" }}>
            Nothing yet — your activity will show up here.
          </p>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {recentActivity.map((item) => (
            <div
              key={item.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "13px",
                color: "#FFFFFF",
              }}
            >
              <span>{item.label}</span>
              <span style={{ color: colors.textSecondary }}>{formatDate(item.date)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
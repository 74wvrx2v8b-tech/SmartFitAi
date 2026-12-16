import { useState, useEffect, useRef } from "react";
import { colors } from "./design-system/colors";
import generateWhyItWorks from "./ai/recommendationEngine/generateWhyItWorks";
import calculateOutfitScore from "./ai/recommendationEngine/calculateOutfitScore";
import { shareElementAsImage } from "./utils/shareImage";

const OCCASIONS = [
  { value: "casual", label: "Casual" },
  { value: "office", label: "Office" },
  { value: "party", label: "Party" },
  { value: "interview", label: "Interview" },
  { value: "wedding", label: "Wedding" },
  { value: "dateNight", label: "Date Night" },
];

function getBestDressRecommendation(bodyShape) {
  const recommendations = {
    "Hourglass": "Ideal Dress Silhouettes: Belted Wrap Dresses, Bias-Cut Slip Gowns, and Fit & Flare Midis that celebrate your natural waist proportion.",
    "Rectangle": "Ideal Dress Silhouettes: Belted Shirt Dresses, Peplum Silhouettes, and Pleated Tiered Dresses to sculpt curves and waist definition.",
    "Inverted Triangle": "Ideal Dress Silhouettes: Deep V-Neck A-Line Dresses, Flared Midis, and Pleated Skirt Gowns that balance your upper silhouette.",
    "Triangle": "Ideal Dress Silhouettes: Boat Neck A-Line Dresses, Off-Shoulder Midis, and Structured Shoulder Gowns that draw the gaze upward.",
    "Oval": "Ideal Dress Silhouettes: Empire-Waist Gowns, Fluid A-Line Shifts, and Monochrome V-Neck Midis that lengthen and drape gracefully.",
    "Trapezoid": "Ideal Dress Silhouettes: Tailored Blazer Dresses, Bias-Cut Columns, and Sleek Slip Dresses to accent your athletic symmetry.",
  };
  return recommendations[bodyShape] || "Curated Dresses & Haute Couture Silhouettes harmonized to your anatomical profile.";
}

function GarmentSilhouette({ outfit }) {
  const isDress =
    outfit.category === "Dress" ||
    outfit.name?.toLowerCase().includes("dress") ||
    outfit.name?.toLowerCase().includes("gown") ||
    outfit.name?.toLowerCase().includes("midi");

  const isSuit =
    outfit.category === "Suit" ||
    outfit.name?.toLowerCase().includes("blazer") ||
    outfit.name?.toLowerCase().includes("suit") ||
    outfit.name?.toLowerCase().includes("jacket");

  return (
    <svg
      width="46"
      height="60"
      viewBox="0 0 48 64"
      fill="none"
      style={{
        filter: "drop-shadow(0 4px 14px rgba(0,0,0,0.5))",
        transition: "transform 0.2s",
      }}
    >
      {isDress ? (
        // Haute Couture Dress Vector Sketch
        <g>
          {/* Straps / Neckline */}
          <path
            d="M17 6 C19 3, 29 3, 31 6 L34 16 C30 18, 27 23, 27 27 C34 38, 41 54, 39 58 C37 60, 11 60, 9 58 C7 54, 14 38, 21 27 C21 23, 18 18, 14 16 Z"
            fill="rgba(255, 255, 255, 0.14)"
            stroke={colors.gold}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Waist cinch cinch line */}
          <path
            d="M20 27 Q24 29 28 27"
            stroke={colors.gold}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Drape accent lines */}
          <path
            d="M24 30 L23 58 M20 34 L16 57 M28 34 L32 57"
            stroke="rgba(212, 175, 55, 0.4)"
            strokeWidth="0.8"
            strokeDasharray="2 2"
          />
        </g>
      ) : isSuit ? (
        // Tailored Blazer / Atelier Suit Vector Sketch
        <g>
          <path
            d="M12 9 L24 16 L36 9 L42 22 L35 24 L35 56 L13 56 L13 24 L6 22 Z"
            fill="rgba(255, 255, 255, 0.12)"
            stroke={colors.gold}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
          {/* Lapels */}
          <path
            d="M19 13 L24 28 L29 13"
            stroke={colors.gold}
            strokeWidth="1.1"
          />
          {/* Center line & buttons */}
          <line x1="24" y1="28" x2="24" y2="56" stroke="rgba(212, 175, 55, 0.5)" strokeWidth="0.9" />
          <circle cx="24" cy="35" r="1.2" fill={colors.gold} />
          <circle cx="24" cy="43" r="1.2" fill={colors.gold} />
        </g>
      ) : (
        // Atelier Co-ord / Outfit Vector Sketch
        <g>
          <path
            d="M15 8 C18 6, 30 6, 33 8 L40 18 L33 21 L33 34 L15 34 L15 21 L8 18 Z"
            fill="rgba(255, 255, 255, 0.12)"
            stroke={colors.gold}
            strokeWidth="1.3"
          />
          <path
            d="M16 38 L32 38 L34 58 L14 58 Z"
            fill="rgba(255, 255, 255, 0.08)"
            stroke={colors.gold}
            strokeWidth="1.2"
          />
        </g>
      )}
    </svg>
  );
}

function OutfitFeed({
  skinTone,
  styleDNA,
  onBack,
  savedLooks,
  setSavedLooks,
  bodyShape,
  shapeRules,
  onOpenWardrobe,
  onOpenPalette,
  onOpenUpload,
  onOutfitsLoaded,
  accessToken
}) {
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(skinTone));
  const [error, setError] = useState(null);
  const [selectedOutfit, setSelectedOutfit] = useState(null);
  const [occasionDNA, setOccasionDNA] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState("all"); // "all" | "dresses" | "sets"
  const [saveError, setSaveError] = useState(null);
  const [shareError, setShareError] = useState(null);
  const [sharingIndex, setSharingIndex] = useState(null);

  const cardRefs = useRef({});
  const onOutfitsLoadedRef = useRef(onOutfitsLoaded);

  useEffect(() => {
    onOutfitsLoadedRef.current = onOutfitsLoaded;
  });

  useEffect(() => {
    if (!skinTone) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(
      `${import.meta.env.VITE_API_URL}/outfits?skin_tone=${encodeURIComponent(skinTone)}${occasionDNA ? `&occasion=${occasionDNA}` : ""}`
    )
      .then((r) => {
        if (!r.ok) throw new Error("Failed to load bespoke outfits");
        return r.json();
      })
      .then((d) => {
        if (cancelled) return;
        const outfitsToRank = d.outfits || [];

        const rankedOutfits = outfitsToRank
          .map((outfit) => ({
            ...outfit,
            score: calculateOutfitScore(outfit, styleDNA, bodyShape, skinTone),
          }))
          .sort((a, b) => b.score - a.score);

        setOutfits(rankedOutfits);

        if (onOutfitsLoadedRef.current) {
          onOutfitsLoadedRef.current(
            rankedOutfits.slice(0, 3).map((o) => ({
              name: o.name,
              occasion: o.occasion,
              reasons: generateWhyItWorks(o, styleDNA, bodyShape, skinTone),
            }))
          );
        }

        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [skinTone, styleDNA, bodyShape, occasionDNA]);

  async function handleSaveLook(outfit) {
    setSaveError(null);
    const reasons = generateWhyItWorks(outfit, styleDNA, bodyShape, skinTone);

    const newLook = {
      name: outfit.name,
      occasion: outfit.occasion,
      style: outfit.style || "Tailored",
      color: outfit.color || "#1C202B",
      category: outfit.category || "Outfit",
      silhouette: outfit.silhouette || "Tailored",
      fabric: outfit.fabric || null,
      notes: reasons.join(" · "),
      created_at: new Date().toISOString(),
    };

    setSavedLooks((prev) => [...prev, newLook]);

    if (!accessToken) return;

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/looks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(newLook),
      });
      if (!res.ok) {
        throw new Error("Couldn't sync look to your atelier archive.");
      }
    } catch (err) {
      setSaveError(err.message);
    }
  }

  async function handleShare(o, index) {
    const cardEl = cardRefs.current[index];
    if (!cardEl) return;
    setShareError(null);
    setSharingIndex(index);
    try {
      await shareElementAsImage(
        cardEl,
        `smartfit-${o.name.replace(/\s+/g, "-").toLowerCase()}.png`,
        `SmartFit AI Curated Look: ${o.name} for ${o.occasion} (${skinTone || "Universal"} tone)`
      );
    } catch (err) {
      setShareError(err.message || "Couldn't export look card.");
    } finally {
      setSharingIndex(null);
    }
  }

  // Filter outfits by category
  const filteredOutfits = outfits.filter((o) => {
    const isDress =
      o.category === "Dress" ||
      o.name?.toLowerCase().includes("dress") ||
      o.name?.toLowerCase().includes("gown") ||
      o.name?.toLowerCase().includes("midi");

    if (categoryFilter === "dresses") {
      return isDress;
    }
    if (categoryFilter === "sets") {
      return !isDress;
    }
    return true;
  });

  if (!skinTone) {
    return (
      <div
        className="luxury-card"
        style={{
          width: "100%",
          maxWidth: "400px",
          margin: "0 auto",
          background: "linear-gradient(180deg, #12151D 0%, #0A0C10 100%)",
          borderRadius: "24px",
          padding: "36px 24px",
          textAlign: "center",
          border: `1px solid ${colors.border}`,
          boxShadow: "0 12px 36px rgba(0, 0, 0, 0.4)",
        }}
      >
        <span style={{ fontSize: "36px", display: "block", marginBottom: "16px" }}>👗</span>
        <h3
          style={{
            fontFamily: "var(--font-serif)",
            color: "#FFFFFF",
            fontSize: "22px",
            marginBottom: "8px",
          }}
        >
          Awaiting Biometric Portrait
        </h3>
        <p
          style={{
            color: colors.textSecondary,
            fontSize: "13.5px",
            lineHeight: "1.6",
            marginBottom: "24px",
          }}
        >
          Upload a full-length portrait to unlock personalized dress silhouettes and harmonic color curations.
        </p>
        <button
          onClick={onOpenUpload}
          style={{
            background: "linear-gradient(135deg, #E5C365 0%, #D4AF37 50%, #C5A059 100%)",
            color: "#08090C",
            border: "none",
            borderRadius: "14px",
            padding: "14px 28px",
            fontWeight: "700",
            fontSize: "13px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            cursor: "pointer",
          }}
        >
          ✦ Analyze Portrait
        </button>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: "420px", margin: "0 auto" }}>
      {/* Category Pills: All / Dresses / Sets */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          marginBottom: "12px",
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
          paddingBottom: "12px",
        }}
      >
        <button
          onClick={() => setCategoryFilter("all")}
          style={{
            flex: 1,
            padding: "8px 10px",
            borderRadius: "12px",
            border: categoryFilter === "all" ? "1px solid rgba(212, 175, 55, 0.6)" : "1px solid rgba(255, 255, 255, 0.08)",
            background: categoryFilter === "all" ? "rgba(212, 175, 55, 0.15)" : "rgba(255, 255, 255, 0.03)",
            color: categoryFilter === "all" ? colors.gold : colors.textSecondary,
            fontSize: "11.5px",
            fontWeight: "600",
            letterSpacing: "0.04em",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          ✦ All Looks
        </button>
        <button
          onClick={() => setCategoryFilter("dresses")}
          style={{
            flex: 1.2,
            padding: "8px 10px",
            borderRadius: "12px",
            border: categoryFilter === "dresses" ? "1px solid rgba(212, 175, 55, 0.6)" : "1px solid rgba(255, 255, 255, 0.08)",
            background: categoryFilter === "dresses" ? "rgba(212, 175, 55, 0.15)" : "rgba(255, 255, 255, 0.03)",
            color: categoryFilter === "dresses" ? colors.gold : colors.textSecondary,
            fontSize: "11.5px",
            fontWeight: "600",
            letterSpacing: "0.04em",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          👗 Haute Dresses
        </button>
        <button
          onClick={() => setCategoryFilter("sets")}
          style={{
            flex: 1,
            padding: "8px 10px",
            borderRadius: "12px",
            border: categoryFilter === "sets" ? "1px solid rgba(212, 175, 55, 0.6)" : "1px solid rgba(255, 255, 255, 0.08)",
            background: categoryFilter === "sets" ? "rgba(212, 175, 55, 0.15)" : "rgba(255, 255, 255, 0.03)",
            color: categoryFilter === "sets" ? colors.gold : colors.textSecondary,
            fontSize: "11.5px",
            fontWeight: "600",
            letterSpacing: "0.04em",
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          ✨ Atelier Sets
        </button>
      </div>

      {/* Occasion Filter Scroll */}
      <div
        style={{
          display: "flex",
          gap: "8px",
          overflowX: "auto",
          marginBottom: "18px",
          paddingBottom: "4px",
          scrollbarWidth: "none",
        }}
      >
        <button
          onClick={() => setOccasionDNA(null)}
          style={{
            padding: "6px 14px",
            borderRadius: "999px",
            border: !occasionDNA ? "1px solid rgba(212, 175, 55, 0.5)" : "1px solid rgba(255, 255, 255, 0.08)",
            background: !occasionDNA ? "rgba(212, 175, 55, 0.12)" : "rgba(255, 255, 255, 0.03)",
            color: !occasionDNA ? colors.gold : colors.textSecondary,
            fontSize: "11px",
            fontWeight: "600",
            letterSpacing: "0.04em",
            cursor: "pointer",
            whiteSpace: "nowrap",
            flexShrink: 0,
            transition: "all 0.2s",
          }}
        >
          Any Occasion
        </button>
        {OCCASIONS.map((o) => (
          <button
            key={o.value}
            onClick={() => setOccasionDNA(o.value)}
            style={{
              padding: "6px 14px",
              borderRadius: "999px",
              border: occasionDNA === o.value ? "1px solid rgba(212, 175, 55, 0.5)" : "1px solid rgba(255, 255, 255, 0.08)",
              background: occasionDNA === o.value ? "rgba(212, 175, 55, 0.12)" : "rgba(255, 255, 255, 0.03)",
              color: occasionDNA === o.value ? colors.gold : colors.textSecondary,
              fontSize: "11px",
              fontWeight: "600",
              letterSpacing: "0.04em",
              cursor: "pointer",
              whiteSpace: "nowrap",
              flexShrink: 0,
              transition: "all 0.2s",
            }}
          >
            {o.label}
          </button>
        ))}
      </div>

      {loading && (
        <p style={{ color: colors.gold, textAlign: "center", fontSize: "13.5px", padding: "24px 0", letterSpacing: "0.04em" }}>
          ✦ Curating bespoke dresses and tailored silhouettes...
        </p>
      )}

      {error && (
        <p style={{ color: "#F43F5E", textAlign: "center", fontSize: "13px" }}>
          ⚠️ {error}
        </p>
      )}

      {saveError && (
        <p style={{ color: "#F43F5E", textAlign: "center", fontSize: "12px", marginBottom: "12px" }}>
          ⚠️ {saveError}
        </p>
      )}

      {shareError && (
        <p style={{ color: "#F43F5E", textAlign: "center", fontSize: "12px", marginBottom: "12px" }}>
          ⚠️ {shareError}
        </p>
      )}

      {/* Haute Dress Silhouette Blueprint */}
      <div
        className="luxury-card"
        style={{
          background: "linear-gradient(180deg, #13161F 0%, #0A0C10 100%)",
          padding: "16px 18px",
          borderRadius: "18px",
          marginBottom: "18px",
          border: "1px solid rgba(212, 175, 55, 0.25)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <span style={{ color: colors.gold, fontSize: "12px" }}>✦</span>
            <span style={{ color: colors.gold, fontSize: "11px", fontWeight: "700", letterSpacing: "0.12em", textTransform: "uppercase" }}>
              {bodyShape} Dress Blueprint
            </span>
          </div>
          <span style={{ color: colors.textSecondary, fontSize: "10.5px" }}>
            {skinTone} Harmony
          </span>
        </div>
        <p style={{ color: "#FFFFFF", fontSize: "13px", lineHeight: "1.5", margin: "0 0 6px 0", fontWeight: "500" }}>
          {getBestDressRecommendation(bodyShape)}
        </p>
        {shapeRules?.fit_tip && (
          <p style={{ color: colors.textSecondary, fontSize: "12px", lineHeight: "1.45", margin: 0 }}>
            Styling directive: {shapeRules.fit_tip}
          </p>
        )}
      </div>

      {!loading && !error && filteredOutfits.length === 0 && (
        <p style={{ color: colors.textSecondary, textAlign: "center", fontSize: "14px", padding: "20px 0" }}>
          No recommendations found for this selection. Try switching category or occasion filter.
        </p>
      )}

      {!loading && filteredOutfits.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
          {filteredOutfits.map((o, i) => {
            const matchScore = o.score;
            const reasons = generateWhyItWorks(o, styleDNA, bodyShape, skinTone);
            const isSaved = savedLooks.some(
              (saved) => saved.name === o.name && saved.occasion === o.occasion
            );
            const isSharing = sharingIndex === i;
            const isDress =
              o.category === "Dress" ||
              o.name?.toLowerCase().includes("dress") ||
              o.name?.toLowerCase().includes("gown");

            return (
              <div
                key={i}
                ref={(el) => (cardRefs.current[i] = el)}
                className="luxury-card"
                style={{
                  borderRadius: "18px",
                  overflow: "hidden",
                  background: "#0D0F14",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  gridColumn: filteredOutfits.length % 2 !== 0 && i === filteredOutfits.length - 1 ? "1 / -1" : "auto",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.2s",
                }}
              >
                {/* Haute Silhouette Visual Header */}
                <div
                  style={{
                    height: "125px",
                    background: `linear-gradient(135deg, ${o.color}44 0%, #10131B 100%)`,
                    position: "relative",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
                  }}
                >
                  {/* Atmospheric gold glow */}
                  <div
                    style={{
                      position: "absolute",
                      width: "100px",
                      height: "100px",
                      borderRadius: "50%",
                      background: o.color || colors.gold,
                      opacity: 0.18,
                      filter: "blur(22px)",
                    }}
                  />

                  {/* Garment Silhouette Sketch */}
                  <GarmentSilhouette outfit={o} />

                  {/* Category & Silhouette Pill */}
                  <div
                    style={{
                      position: "absolute",
                      top: "8px",
                      left: "8px",
                      background: "rgba(0, 0, 0, 0.7)",
                      backdropFilter: "blur(8px)",
                      color: colors.gold,
                      fontSize: "9px",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      fontWeight: "700",
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      border: "1px solid rgba(212, 175, 55, 0.3)",
                    }}
                  >
                    {isDress ? `✦ Dress · ${o.silhouette || "Cut"}` : `✦ ${o.category || "Atelier Look"}`}
                  </div>

                  {/* Match Score */}
                  <div
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      background: "rgba(0, 0, 0, 0.7)",
                      backdropFilter: "blur(8px)",
                      color: "#FFFFFF",
                      fontSize: "9.5px",
                      padding: "2px 7px",
                      borderRadius: "999px",
                      fontWeight: "600",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                    }}
                  >
                    {matchScore}% Match
                  </div>

                  {/* Bottom Fabric & Color Chip */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "8px",
                      left: "8px",
                      display: "flex",
                      alignItems: "center",
                      gap: "5px",
                      background: "rgba(0, 0, 0, 0.72)",
                      backdropFilter: "blur(8px)",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        background: o.color || colors.gold,
                        display: "inline-block",
                      }}
                    />
                    <span style={{ color: "#E0E0E0", fontSize: "9px", letterSpacing: "0.04em", fontWeight: "500" }}>
                      {o.fabric || o.color}
                    </span>
                  </div>
                </div>

                {/* Card Content with Full Garment Name */}
                <div style={{ padding: "12px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <p
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontWeight: "600",
                      fontSize: "14.5px",
                      color: "#FFFFFF",
                      lineHeight: "1.3",
                      margin: "0 0 4px 0",
                      letterSpacing: "0.01em",
                    }}
                  >
                    {o.name}
                  </p>

                  <p
                    style={{
                      fontSize: "10px",
                      color: colors.gold,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      fontWeight: "600",
                      margin: "0 0 8px 0",
                    }}
                  >
                    {o.occasion} &bull; {o.style || "Haute Tailoring"}
                  </p>

                  <div style={{ fontSize: "11px", color: colors.textSecondary, lineHeight: "1.45", flex: 1, marginBottom: "12px" }}>
                    {reasons.slice(0, 2).map((reason, index) => (
                      <div key={index} style={{ marginBottom: "2px" }}>
                        ✦ {reason}
                      </div>
                    ))}
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: "flex", gap: "6px", marginTop: "auto" }}>
                    <button
                      onClick={() => handleSaveLook(o)}
                      disabled={isSaved}
                      style={{
                        flex: 1,
                        background: isSaved ? "rgba(212, 175, 55, 0.15)" : "rgba(255, 255, 255, 0.05)",
                        color: isSaved ? colors.gold : "#FFFFFF",
                        border: isSaved ? "1px solid rgba(212, 175, 55, 0.3)" : `1px solid ${colors.border}`,
                        borderRadius: "10px",
                        padding: "7px 6px",
                        cursor: isSaved ? "default" : "pointer",
                        fontSize: "11px",
                        fontWeight: "600",
                      }}
                    >
                      {isSaved ? "Saved" : "Save Look"}
                    </button>
                    <button
                      onClick={() => handleShare(o, i)}
                      disabled={isSharing}
                      style={{
                        background: "rgba(255, 255, 255, 0.05)",
                        color: colors.textSecondary,
                        border: `1px solid ${colors.border}`,
                        borderRadius: "10px",
                        padding: "7px 10px",
                        cursor: isSharing ? "default" : "pointer",
                        fontSize: "11px",
                      }}
                    >
                      {isSharing ? "..." : "Share"}
                    </button>
                  </div>

                  <button
                    onClick={() => setSelectedOutfit(o)}
                    style={{
                      background: "transparent",
                      color: colors.gold,
                      border: "none",
                      padding: "8px 0 0",
                      cursor: "pointer",
                      fontSize: "10.5px",
                      letterSpacing: "0.04em",
                      textTransform: "uppercase",
                      fontWeight: "600",
                      width: "100%",
                      textAlign: "center",
                    }}
                  >
                    Garment Blueprint &rarr;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedOutfit && (
        <div
          className="luxury-card"
          style={{
            marginTop: "16px",
            marginBottom: "20px",
            background: "#0D0F14",
            borderRadius: "20px",
            padding: "20px",
            border: "1px solid rgba(212, 175, 55, 0.3)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <div>
              <span style={{ color: colors.gold, fontSize: "10px", letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: "600" }}>
                Atelier Blueprint &bull; {selectedOutfit.category || "Dress"}
              </span>
              <h3 style={{ fontFamily: "var(--font-serif)", color: "#FFFFFF", margin: "2px 0 0 0", fontSize: "18px" }}>
                {selectedOutfit.name}
              </h3>
            </div>
            <button
              onClick={() => setSelectedOutfit(null)}
              style={{ background: "transparent", border: "none", color: colors.textSecondary, cursor: "pointer", fontSize: "20px" }}
            >
              &times;
            </button>
          </div>

          <div style={{ color: colors.textSecondary, fontSize: "12.5px", lineHeight: "1.7" }}>
            <p style={{ margin: "0 0 6px 0" }}>
              <strong style={{ color: "#FFFFFF" }}>Silhouette Cut:</strong> {selectedOutfit.silhouette || "Tailored Flatter Cut"}
            </p>
            <p style={{ margin: "0 0 6px 0" }}>
              <strong style={{ color: "#FFFFFF" }}>Fabric Choice:</strong> {selectedOutfit.fabric || "Pure Mulberry Silk / Italian Crepe"}
            </p>
            <p style={{ margin: "0 0 6px 0" }}>
              <strong style={{ color: "#FFFFFF" }}>Color Harmonic:</strong> {selectedOutfit.tip}
            </p>
            <p style={{ margin: "0 0 6px 0" }}>
              <strong style={{ color: "#FFFFFF" }}>Occasion Formality:</strong> {selectedOutfit.occasion} ({selectedOutfit.style || "Couture"})
            </p>
          </div>
        </div>
      )}

      <div style={{ display: "flex", gap: "10px", marginTop: "16px" }}>
        <button
          onClick={onBack}
          style={{
            flex: 1,
            background: "transparent",
            color: colors.textSecondary,
            border: `1px solid ${colors.border}`,
            padding: "14px",
            borderRadius: "14px",
            fontSize: "13px",
            fontWeight: "600",
            letterSpacing: "0.04em",
            cursor: "pointer",
          }}
        >
          &larr; Back
        </button>
        {onOpenPalette && (
          <button
            onClick={onOpenPalette}
            style={{
              flex: 1,
              background: "rgba(212, 175, 55, 0.08)",
              color: colors.gold,
              border: "1px solid rgba(212, 175, 55, 0.3)",
              padding: "14px",
              borderRadius: "14px",
              fontSize: "13px",
              fontWeight: "600",
              letterSpacing: "0.04em",
              cursor: "pointer",
            }}
          >
            🎨 Palette
          </button>
        )}
        {onOpenWardrobe && (
          <button
            onClick={onOpenWardrobe}
            style={{
              flex: 1,
              background: "rgba(255, 255, 255, 0.03)",
              color: "#FFFFFF",
              border: `1px solid ${colors.border}`,
              padding: "14px",
              borderRadius: "14px",
              fontSize: "13px",
              fontWeight: "600",
              letterSpacing: "0.04em",
              cursor: "pointer",
            }}
          >
            Wardrobe
          </button>
        )}
      </div>
    </div>
  );
}

export default OutfitFeed;

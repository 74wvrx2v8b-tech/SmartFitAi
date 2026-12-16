import { useState, useEffect } from "react";
import BottomNavigation from "./BottomNavigation";

import { colors } from "./design-system/colors";

import UploadScreen from "./UploadScreen";
import ResultScreen from "./ResultScreen";
import OutfitFeed from "./OutfitFeed";
import HomeScreen from "./HomeScreen";
import OnboardingScreen from "./OnboardingScreen";

import buildStyleDNA from "./ai/styleDNA/buildStyleDNA";
import ColorPaletteScreen from "./ColorPaletteScreen";
import StyleDNAScreen from "./StyleDNAScreen";

import FashionAssistantScreen from "./FashionAssistantScreen";

import { useAuth } from "./auth/AuthContext";
import AuthScreen from "./auth/AuthScreen";

import WardrobeScreen from "./WardrobeScreen";


export default function App() {
  const [view, setView] = useState("home");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [styleDNA, setStyleDNA] = useState(null);
  const [visibleOutfits, setVisibleOutfits] = useState([]);

  const { isAuthenticated, accessToken, logout, userId } = useAuth();

  // T2.6: onboarding status now comes from the backend, not localStorage.
  // `null` = "haven't checked yet" (shows a brief loading state instead
  // of flashing onboarding before we know). localStorage below is only
  // a fallback if the profile fetch itself fails.
  const [onboardingComplete, setOnboardingComplete] = useState(null);
  const [onboardingAnswers, setOnboardingAnswers] = useState({});
  const [profileLoading, setProfileLoading] = useState(() => Boolean(isAuthenticated && accessToken));

  useEffect(() => {
    if (!isAuthenticated || !accessToken) {
      return;
    }

    let cancelled = false;

    async function loadProfile() {
      setProfileLoading(true);
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (!res.ok) throw new Error("Profile fetch failed");

        const data = await res.json();
        if (cancelled) return;

        setOnboardingComplete(data.onboarding_complete);
        setOnboardingAnswers({
          gender: data.gender,
          age: data.age,
          height: data.height_cm,
          weight: data.weight_kg,
          lifestyle: data.lifestyle || [],
        });
      } catch (err) {
        // Backend unreachable / profile fetch failed — fall back to
        // the localStorage cache from before T2.6 so returning users
        // on this same browser don't get stuck re-onboarding due to
        // a transient network issue.
        console.warn("Profile fetch failed, falling back to localStorage:", err);
        if (cancelled) return;

        const cachedComplete =
          userId && localStorage.getItem(`smartfit-onboarded-${userId}`) === "true";
        const cachedAnswersRaw =
          userId && localStorage.getItem(`smartfit-answers-${userId}`);

        setOnboardingComplete(!!cachedComplete);
        setOnboardingAnswers(cachedAnswersRaw ? JSON.parse(cachedAnswersRaw) : {});
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    }

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, accessToken, userId]);

  // Module 3 fast-follow: ColorPaletteScreen, OutfitFeed, and Kiara's
  // header all used to read result?.style_dna directly — session-only
  // state that dies on refresh, same bug HomeScreen had before it was
  // fixed to read from /analyses/me. Rather than patch three screens
  // separately, we fetch the latest saved analysis once here and use
  // it as a fallback whenever a fresh `result` isn't available yet.
  const [latestAnalysis, setLatestAnalysis] = useState(null);

  useEffect(() => {
    if (!accessToken) return;

    let cancelled = false;

    async function loadLatest() {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_URL}/analyses/me?limit=1`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setLatestAnalysis(data.analyses?.[0] || null);
      } catch (err) {
        console.warn("Failed to load latest analysis fallback:", err);
      }
    }

    loadLatest();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);


  const [savedLooksFromServer, setSavedLooksFromServer] = useState([]);

  useEffect(() => {
    if (!accessToken) return;

    let cancelled = false;

    async function loadLooks() {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_URL}/looks/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled) return;
        setSavedLooksFromServer(
          (data.looks || []).map((l) => ({
            name: l.outfit_name,
            color: l.color,
            occasion: l.occasion,
            style: l.style_identity,
          }))
        );
      } catch (err) {
        console.warn("Failed to load saved looks:", err);
      }
    }

    loadLooks();
    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  // Fallback chain: prefer the just-completed fresh result (immediate
  // post-analysis flow), fall back to the last saved analysis (survives
  // refresh). Every screen below reads from these instead of reaching
  // into result?.style_dna directly.
  const currentSkinTone =
    result?.style_dna?.skin_tone?.tone || latestAnalysis?.skin_tone || null;
  const currentBodyShape =
    result?.style_dna?.body_shape?.body_shape ||
    latestAnalysis?.body_shape ||
    null;
  const currentShapeRules =
    result?.style_dna?.shape_rules ||
    latestAnalysis?.style_dna?.shape_rules ||
    null;

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const analyzeBody = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", image);
      formData.append("user_id", userId);

      // T2.4 fix: previously this never sent height, so the backend
      // silently defaulted to 170cm for every user.
      const heightCm = onboardingAnswers.height
        ? Number(onboardingAnswers.height)
        : 170;
      formData.append("height_cm", heightCm);

      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/style-dna`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        const errorText = await res.text();

        if (res.status === 401) {
          logout();
          return;
        }

        throw new Error(errorText);
      }

      const data = await res.json();

      setResult(data);

      // T2.5 fix: previously hardcoded to "College". Lifestyle is
      // multi-select — using the first selected value as primary.
      const primaryLifestyle =
        onboardingAnswers.lifestyle?.[0] || "College";

      const generatedDNA = buildStyleDNA({
        stylePreference: "Smart Casual",
        occasionPreference: primaryLifestyle,
        bodyShape: data?.style_dna?.body_shape?.body_shape || null,
        skinTone: data?.style_dna?.skin_tone?.tone || null,
        colourPalette: data?.style_dna?.skin_tone?.colour_palette || null,
      });

      setStyleDNA(generatedDNA);

      console.log("GENERATED DNA");
      console.log(generatedDNA);

      setView("result");

    } catch (err) {

      setError(
        err.message ||
        "Something went wrong"
      );

    } finally {

      setLoading(false);

    }
  };

  const resetAll = () => {
    setImage(null);
    setPreview(null);
    setResult(null);
    setError(null);
    setView("upload");
  };

  // T2.6: save onboarding answers to the backend. localStorage write
  // stays as a fallback cache only — if this PUT fails, we still flip
  // onboardingComplete locally so the user isn't stuck, but the next
  // fetch (new device, cleared cache) would show onboarding again since
  // the server never actually got it. Logged clearly so it's debuggable.
  async function completeOnboarding(answers) {
    setOnboardingAnswers(answers);

    if (userId) {
      localStorage.setItem(`smartfit-onboarded-${userId}`, "true");
      localStorage.setItem(`smartfit-answers-${userId}`, JSON.stringify(answers));
    }

    try {
      await fetch(`${import.meta.env.VITE_API_URL}/auth/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          onboarding_complete: true,
          gender: answers.gender ?? null,
          age: answers.age ? Number(answers.age) : null,
          height_cm: answers.height ? Number(answers.height) : null,
          weight_kg: answers.weight ? Number(answers.weight) : null,
          lifestyle: answers.lifestyle ?? [],
        }),
      });
    } catch (err) {
      console.error(
        "Failed to save onboarding profile to backend — saved to localStorage only:",
        err
      );
    }

    setOnboardingComplete(true);
  }

  // Loading Screen (photo analysis)

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: colors.background,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: colors.text,
          fontFamily: "Inter, sans-serif",
        }}
      >
        <div
          style={{
            width: 48,
            height: 48,
            border: `4px solid ${colors.border}`,
            borderTop: `4px solid ${colors.primary}`,
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            marginBottom: 24,
          }}
        />

        <p
          style={{
            fontSize: 16,
            color: colors.text,
            fontWeight: 500,
          }}
        >
          Analysing your body profile...
        </p>

        <p
          style={{
            fontSize: 13,
            color: colors.textSecondary,
            marginTop: 8,
          }}
        >
          Analyzing body shape and measurements
        </p>

        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  // T2.6: brief loading state while we check the backend for onboarding
  // status — prevents a flash of the onboarding flow for returning
  // users whose profile just hasn't loaded yet.
  if (profileLoading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: colors.background,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            border: `3px solid ${colors.border}`,
            borderTop: `3px solid ${colors.primary}`,
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!onboardingComplete) {
    return <OnboardingScreen onComplete={completeOnboarding} />;
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.background,
        color: colors.text,
        fontFamily: "var(--font-sans)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
      }}
    >
      {/* Header — Editorial Luxury Masthead with Glassmorphism */}

      <div
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          width: "100%",
          background: "rgba(8, 9, 12, 0.82)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          padding: "16px 20px 14px",
          textAlign: "center",
          borderBottom: `1px solid ${colors.border}`,
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.4)",
        }}
      >
        <button
          onClick={logout}
          style={{
            position: "absolute",
            right: "16px",
            top: "50%",
            transform: "translateY(-50%)",
            background: "rgba(255, 255, 255, 0.03)",
            border: `1px solid ${colors.border}`,
            color: colors.textSecondary,
            borderRadius: "999px",
            padding: "5px 12px",
            fontSize: "11px",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            fontWeight: "500",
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
          Sign Out
        </button>

        <p
          style={{
            color: colors.gold,
            fontSize: "9.5px",
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            fontWeight: "600",
            margin: "0 0 2px 0",
          }}
        >
          Atelier &bull; Personal Stylist
        </p>

        <h1
          style={{
            fontFamily: "var(--font-serif)",
            fontSize: "24px",
            fontWeight: "600",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            margin: 0,
            color: "#FFFFFF",
          }}
        >
          SmartFit{" "}
          <span
            style={{
              color: colors.gold,
              fontWeight: "400",
              fontStyle: "italic",
            }}
          >
            AI
          </span>
        </h1>
      </div>

      {/* Main Content */}

      <div
        style={{
          width: "100%",
          maxWidth: "420px",
          padding: "20px 16px",
          paddingBottom: "140px"
        }}
      >
        {/* Error — Refined Haute Alert Card */}

        {error && (
          <div
            style={{
              background: "rgba(244, 63, 94, 0.08)",
              border: "1px solid rgba(244, 63, 94, 0.3)",
              borderRadius: "18px",
              padding: "16px 18px",
              marginBottom: 24,
              display: "flex",
              flexDirection: "column",
              gap: "10px",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.3)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: "10px" }}>
              <span style={{ fontSize: "16px" }}>✦</span>
              <p
                style={{
                  color: "#FDA4AF",
                  fontSize: "13.5px",
                  lineHeight: "1.5",
                  margin: 0,
                }}
              >
                {(() => {
                  if (typeof error === "string" && error.trim().startsWith("{")) {
                    try {
                      const parsed = JSON.parse(error);
                      return parsed.message || parsed.detail || error;
                    } catch {
                      return error;
                    }
                  }
                  return error;
                })()}
              </p>
            </div>

            <button
              onClick={() => setError(null)}
              style={{
                alignSelf: "flex-end",
                background: "rgba(255, 255, 255, 0.08)",
                color: "#FFFFFF",
                border: "1px solid rgba(255, 255, 255, 0.15)",
                borderRadius: "999px",
                padding: "6px 16px",
                cursor: "pointer",
                fontWeight: "600",
                fontSize: "12px",
                letterSpacing: "0.04em",
              }}
            >
              Dismiss
            </button>
          </div>
        )}

        {view === "home" && (
          <>

            <HomeScreen
              accessToken={accessToken}
              styleDNA={styleDNA}
              onAnalyze={() => setView("upload")}
              onPalette={() => setView("palette")}
              onViewLooks={() => {
                if (result || latestAnalysis) {
                  setView("feed");
                } else {
                  alert("Please analyze a photo first.");
                  setView("upload");
                }
              }}
            />
          </>
        )}

        {view === "upload" && (
          <UploadScreen
            preview={preview}
            loading={loading}
            onUpload={handleUpload}
            onAnalyze={analyzeBody}
          />
        )}

        {view === "result" && result && (
          <ResultScreen
            result={result}
            onSeeOutfits={() => setView("styleDNA")}
            onReset={resetAll}
          />
        )}

        {view === "styleDNA" && result && (
          <StyleDNAScreen
            result={result}
            styleDNA={styleDNA}
            onViewLooks={() => setView("feed")}
          />
        )}

        {view === "feed" && (
          <OutfitFeed
            skinTone={currentSkinTone}
            styleDNA={styleDNA}
            onBack={() => setView("home")}
            savedLooks={savedLooksFromServer}
            setSavedLooks={setSavedLooksFromServer}
            bodyShape={currentBodyShape}
            shapeRules={currentShapeRules}
            onOpenWardrobe={() => setView("wardrobe")}
            onOpenPalette={() => setView("palette")}
            onOpenUpload={() => setView("upload")}
            onOutfitsLoaded={setVisibleOutfits}
            accessToken={accessToken}
          />
        )}

        {view === "wardrobe" && (
          <WardrobeScreen
            accessToken={accessToken}
            onBack={() => setView("home")}
          />
        )}

        {/* Wardrobe tab intentionally removed for V1 — the roadmap
            defers Wardrobe Intelligence to V2/V3, and the current
            WardrobeScreen only holds session-only savedLooks with no
            backend persistence. Shipping it as a live nav item implies
            more than it delivers. Component + route are commented out,
            not deleted, so this is a one-line revert if the call gets
            reversed: just uncomment this block and the BottomNavigation
            prop below. */}
        {/* {view === "wardrobe" && (
          <WardrobeScreen
            savedLooks={savedLooks}
            onBack={() => setView("home")}
          />
        )} */}

        {view === "palette" && (
          <ColorPaletteScreen
            skinTone={currentSkinTone}
            colorPalette={result?.style_dna?.skin_tone?.colour_palette || latestAnalysis?.style_dna?.skin_tone?.colour_palette}
            onBack={() => setView("home")}
          />
        )}

      </div>

      <FashionAssistantScreen
        skinTone={currentSkinTone}
        bodyShape={currentBodyShape}
        styleDNA={styleDNA}
        visibleOutfits={visibleOutfits}
        onAction={(action) => {
          if (action === "WARDROBE") setView("wardrobe");
          if (action === "FEED") setView("feed");
          if (action === "PALETTE") setView("palette");
          if (action === "UPLOAD") setView("upload");
        }}
      />

      <BottomNavigation
        activeView={view}
        onHome={() => setView("home")}
        onAnalyze={() => setView("upload")}
        onPalette={() => setView("palette")}
        onWardrobe={() => setView("wardrobe")}
      />
    </div>
  );
}
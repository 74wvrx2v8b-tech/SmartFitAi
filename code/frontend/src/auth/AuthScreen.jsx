import { useState } from "react";
import { colors } from "../design-system/colors";
import { useAuth } from "./AuthContext";

function AuthScreen() {
  const { login, signup } = useAuth();
  const { loginWithGoogle } = useAuth();

  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [confirmationMessage, setConfirmationMessage] = useState(null);


  async function handleGoogleLogin() {
    setError(null);
    try {
      await loginWithGoogle();
      // No further code runs here — browser navigates away to Google
    } catch (err) {
      setError(err.message || "Google login failed");
    }
  }

  async function handleForgotPassword() {
    if (!email) {
      setError("Enter your email above first, then click 'Forgot password?'");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_URL}/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );
      const data = await res.json();

      setConfirmationMessage(data.message);
    } catch {
      setError("Something went wrong sending the reset email.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setConfirmationMessage(null);

    if (mode === "signup" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "login") {
        await login(email, password);
        // On success, AuthContext flips isAuthenticated — App.jsx re-renders
      } else {
        const result = await signup(email, password);

        if (result.pendingConfirmation) {
          setConfirmationMessage(
            `Account created for ${result.email}. Check your email to confirm before logging in.`
          );
          setMode("login");
        }
        // If not pending, signup() already set auth state — user is in
      }
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: colors.background,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
        }}
      >
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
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
            Atelier Priv&eacute; &bull; SmartFit AI
          </p>
          <h1
            style={{
              fontFamily: "var(--font-serif)",
              fontSize: "34px",
              fontWeight: "500",
              letterSpacing: "0.04em",
              color: "#FFFFFF",
              margin: "0 0 8px 0",
            }}
          >
            The Style Suite
          </h1>
          <p
            style={{
              color: colors.textSecondary,
              fontSize: "13.5px",
              margin: 0,
            }}
          >
            {mode === "login"
              ? "Sign in to access your curated silhouette & looks"
              : "Create your personal style identity"}
          </p>
        </div>

        {/* Confirmation message (after signup requiring email verify) */}
        {confirmationMessage && (
          <div
            style={{
              background: "rgba(16, 185, 129, 0.1)",
              border: "1px solid rgba(16, 185, 129, 0.3)",
              borderRadius: "16px",
              padding: "14px",
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                color: "#10B981",
                fontSize: "13px",
                margin: 0,
                lineHeight: "1.5",
              }}
            >
              ✦ {confirmationMessage}
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            style={{
              background: "rgba(244, 63, 94, 0.1)",
              border: "1px solid rgba(244, 63, 94, 0.3)",
              borderRadius: "16px",
              padding: "14px",
              marginBottom: "20px",
            }}
          >
            <p
              style={{
                color: "#FDA4AF",
                fontSize: "13px",
                margin: 0,
              }}
            >
              ⚠️ {error}
            </p>
          </div>
        )}

        {/* Form */}
        <div
          className="luxury-card"
          style={{
            background: "linear-gradient(180deg, #13161F 0%, #0D0F14 100%)",
            border: "1px solid rgba(212, 175, 55, 0.25)",
            borderRadius: "24px",
            padding: "26px 22px",
            boxShadow: "0 12px 36px rgba(0, 0, 0, 0.5), 0 0 20px rgba(212, 175, 55, 0.08)",
          }}
        >
          <div style={{ marginBottom: "16px" }}>
            <label
              style={{
                display: "block",
                color: colors.textSecondary,
                fontSize: "11px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="client@couture.com"
              required
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: "12px",
                border: `1px solid ${colors.border}`,
                background: "rgba(255, 255, 255, 0.03)",
                color: colors.text,
                boxSizing: "border-box",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label
              style={{
                display: "block",
                color: colors.textSecondary,
                fontSize: "11px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontWeight: "600",
                marginBottom: "8px",
              }}
            >
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={8}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: "12px",
                border: `1px solid ${colors.border}`,
                background: "rgba(255, 255, 255, 0.03)",
                color: colors.text,
                boxSizing: "border-box",
                fontSize: "14px",
                outline: "none",
              }}
            />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%",
              background: "linear-gradient(135deg, #E5C365 0%, #D4AF37 50%, #C5A059 100%)",
              color: "#08090C",
              border: "none",
              padding: "16px",
              borderRadius: "14px",
              fontWeight: "700",
              fontSize: "13.5px",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              cursor: loading ? "wait" : "pointer",
              boxShadow: "0 8px 24px rgba(212, 175, 55, 0.25)",
            }}
          >
            {loading
              ? "Synthesizing..."
              : mode === "login"
              ? "Enter Style Suite"
              : "Create Couture Profile"}
          </button>
        </div>

        {mode === "login" && (
          <p
            onClick={handleForgotPassword}
            style={{
              textAlign: "center",
              marginTop: "16px",
              color: colors.gold,
              fontSize: "12px",
              letterSpacing: "0.02em",
              cursor: "pointer",
            }}
          >
            Forgot password?
          </p>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "22px 0" }}>
          <div style={{ flex: 1, height: "1px", background: colors.border }} />
          <span style={{ color: colors.textMuted, fontSize: "11px", letterSpacing: "0.1em" }}>OR</span>
          <div style={{ flex: 1, height: "1px", background: colors.border }} />
        </div>

        <button
          onClick={handleGoogleLogin}
          style={{
            width: "100%",
            background: "rgba(255, 255, 255, 0.03)",
            color: colors.text,
            border: `1px solid ${colors.border}`,
            padding: "14px",
            borderRadius: "16px",
            fontWeight: "600",
            fontSize: "13px",
            letterSpacing: "0.02em",
            cursor: "pointer",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = colors.gold;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = colors.border;
          }}
        >
          Continue with Google
        </button>

        {/* Toggle mode */}
        <p
          style={{
            textAlign: "center",
            marginTop: "20px",
            color: colors.textSecondary,
            fontSize: "13px",
          }}
        >
          {mode === "login"
            ? "New to SmartFit AI? "
            : "Already hold a profile? "}
          <span
            onClick={() => {
              setMode(mode === "login" ? "signup" : "login");
              setError(null);
              setConfirmationMessage(null);
            }}
            style={{
              color: colors.gold,
              fontWeight: "600",
              cursor: "pointer",
              marginLeft: "4px",
            }}
          >
            {mode === "login" ? "Begin Consultation" : "Sign In"}
          </span>
        </p>
      </div>
    </div>
  );
}

export default AuthScreen;
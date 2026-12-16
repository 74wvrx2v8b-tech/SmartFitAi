import { useState, useEffect, useRef } from "react";
import { colors } from "./design-system/colors";

import { getLocalResponse }
from "./ai/assistant/localFashionBrain";

const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

function FashionAssistantScreen({
  skinTone,
  bodyShape,
  styleDNA,
  visibleOutfits,
  onAction
}) {
  const [voiceError, setVoiceError] = useState(() =>
    !SpeechRecognition ? "Voice isn't supported in this browser. Try Chrome or Edge." : null
  );
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState(() => {
    const saved =
      localStorage.getItem("smartfit-chat");

    return saved
      ? JSON.parse(saved)
      : [
          {
            sender: "ai",
            text:
              "Hi, I'm SmartFit AI 👋 I can help with outfit recommendations, color matching, Style DNA insights, wardrobe advice and occasion-based dressing."
          }
        ];
  });
  const [isOpen, setIsOpen] = useState(false);

  const [isListening, setIsListening] =
  useState(false);

  const recognitionRef = useRef(null);
  const processQuestionRef = useRef(null);
  const speakRef = useRef(null);

  // Keep ref always updated
  useEffect(() => {
    processQuestionRef.current = processQuestion;
    speakRef.current = speak;
  });

  useEffect(() => {
    localStorage.setItem(
      "smartfit-chat",
      JSON.stringify(messages)
    );
  }, [messages]);

  useEffect(() => {
    if (!SpeechRecognition) {
      return;
    }

  const recognition = new SpeechRecognition();

    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onstart = () => {
      console.log("MIC STARTED");
    };

    recognition.onspeechend = () => {
      console.log("SPEECH ENDED");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      console.log("VOICE:", transcript);

      if (
        transcript.includes("stop listening") ||
        transcript.includes("turn off voice mode")
      ) {
        stopListening();
        speakRef.current?.("Voice mode turned off");
        return;
      }

      processQuestionRef.current(transcript); // 👈 key change
    };

    recognition.onerror = (event) => {
      console.log("ERROR:", event.error);
      setIsListening(false);
      if (event.error === "not-allowed") {
        setVoiceError("Mic access was blocked. Enable it in your browser settings.");
      } else if (event.error === "no-speech") {
        setVoiceError("Didn't catch that — try again.");
      } else {
        setVoiceError("Voice input hit a snag. Try again.");
      }
    };

    recognitionRef.current = recognition;

    recognition.onaudiostart = () => {
      console.log("AUDIO START");
    };

    recognition.onsoundstart = () => {
      console.log("SOUND START");
    };

    recognition.onspeechstart = () => {
      console.log("SPEECH DETECTED");
      setVoiceError(null);
    };

    recognition.onspeechend = () => {
      console.log("SPEECH ENDED");
    };

    recognition.onaudioend = () => {
      console.log("AUDIO END");
    };

  }, []);

  async function processQuestion(text) {

    try {

      setMessages((prev) => [
        ...prev,
        {
          sender: "user",
          text
        }
      ]);

      const localAnswer =
        getLocalResponse(text);

      if (localAnswer.handled) {

        setMessages((prev) => [
          ...prev,
          {
            sender: "ai",
            text: localAnswer.answer
          }
        ]);

        speak(localAnswer.answer);

        if (
          localAnswer.action &&
          onAction
        ) {
          onAction(localAnswer.action);
        }

        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/chat`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            question: text,
            history: messages.slice(-8).map(m => ({
              role: m.sender === "user" ? "user" : "assistant",
              text: m.text
            })),
            skin_tone: typeof skinTone === "string" ? skinTone : skinTone?.tone,
            body_shape: bodyShape,
            style_identity: styleDNA?.styleIdentity,
            current_outfits: visibleOutfits || [],
          })
        }
      );

      if (!response.ok) {
        throw new Error("Chat request failed");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: data.answer
        }
      ]);

      speak(data.answer);

    } catch (error) {

      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Sorry, I couldn't connect to Gemini."
        }
      ]);
    }
  }

  function handleAsk() {

    if (!question.trim()) return;

    processQuestion(question);

    setQuestion("");
  }

  function speak(text) {

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const utterance =
      new SpeechSynthesisUtterance(text);

    utterance.onend = () => {

      if (
        isListening &&
        recognitionRef.current
      ) {
        recognitionRef.current.start();
      }
    };

    window.speechSynthesis.speak(
      utterance
    );
  }

  function startListening() {

    setIsListening(true);

    recognitionRef.current.start();
  }

  function stopListening() {

    setIsListening(false);

    recognitionRef.current.stop();
  }

  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        right: "20px",
        zIndex: 9999
      }}
    >

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          style={{
            width: "56px",
            height: "56px",
            borderRadius: "50%",
            border: "1px solid rgba(212, 175, 55, 0.4)",
            cursor: "pointer",
            background: "linear-gradient(135deg, #1E2330 0%, #0F1117 100%)",
            color: colors.gold,
            fontSize: "20px",
            boxShadow: "0 10px 30px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 175, 55, 0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.06)";
            e.currentTarget.style.borderColor = colors.gold;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.borderColor = "rgba(212, 175, 55, 0.4)";
          }}
        >
          ✦
        </button>
      )}

      {isOpen && (
        <div
          className="luxury-card"
          style={{
            width: "330px",
            height: "440px",
            background: "rgba(13, 15, 20, 0.94)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            borderRadius: "24px",
            padding: "18px",
            border: "1px solid rgba(212, 175, 55, 0.3)",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.8), 0 0 25px rgba(212, 175, 55, 0.12)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "12px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
              paddingBottom: "10px",
            }}
          >
            <div>
              <p
                style={{
                  color: colors.gold,
                  fontSize: "9px",
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                  fontWeight: "600",
                  margin: 0,
                }}
              >
                Atelier Concierge
              </p>
              <h4
                style={{
                  fontFamily: "var(--font-serif)",
                  color: "#FFFFFF",
                  fontSize: "17px",
                  fontWeight: "500",
                  margin: "1px 0 0 0",
                }}
              >
                Kiara &bull; Personal Stylist
              </h4>
            </div>

            <div
              style={{
                display: "flex",
                gap: "6px",
                alignItems: "center",
              }}
            >
              <button
                onClick={() => {
                  setMessages([]);
                  localStorage.removeItem("smartfit-chat");
                }}
                style={{
                  background: "rgba(255, 255, 255, 0.04)",
                  border: `1px solid ${colors.border}`,
                  color: colors.textSecondary,
                  padding: "4px 8px",
                  borderRadius: "999px",
                  cursor: "pointer",
                  fontSize: "10px",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                Clear
              </button>

              <button
                onClick={() => setIsOpen(false)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: colors.textSecondary,
                  cursor: "pointer",
                  fontSize: "18px",
                  padding: "0 4px",
                }}
              >
                &times;
              </button>
            </div>
          </div>

          {/* Messages */}

          <div
            style={{
              flex: 1,
              overflowY: "auto",
              marginBottom: "12px",
              paddingRight: "4px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {messages.length === 0 && (
              <div
                style={{
                  color: colors.textSecondary,
                  fontSize: "13px",
                  textAlign: "center",
                  marginTop: "40px",
                  lineHeight: "1.6",
                }}
              >
                <p style={{ color: colors.gold, fontSize: "18px", marginBottom: "4px" }}>✦</p>
                Inquire about silhouette pairings, occasions, or harmonic color palettes.
              </div>
            )}

            {messages.map((msg, index) => {
              const isUser = msg.sender === "user";
              return (
                <div
                  key={index}
                  style={{
                    display: "flex",
                    justifyContent: isUser ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      padding: "9px 13px",
                      borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                      maxWidth: "85%",
                      background: isUser ? "rgba(212, 175, 55, 0.16)" : "rgba(255, 255, 255, 0.04)",
                      border: isUser ? "1px solid rgba(212, 175, 55, 0.35)" : "1px solid rgba(255, 255, 255, 0.06)",
                      color: isUser ? "#FFFFFF" : "#E2E8F0",
                      fontSize: "12.5px",
                      lineHeight: "1.5",
                    }}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input & Action Bar */}

          <div
            style={{
              display: "flex",
              gap: "6px",
              marginBottom: "6px",
            }}
          >
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAsk();
              }}
              placeholder="Ask Kiara about styling, color, fit..."
              style={{
                flex: 1,
                padding: "10px 14px",
                borderRadius: "12px",
                border: `1px solid ${colors.border}`,
                background: "rgba(255, 255, 255, 0.03)",
                color: "#FFFFFF",
                fontSize: "12.5px",
                outline: "none",
              }}
            />

            <button
              onClick={handleAsk}
              style={{
                background: "linear-gradient(135deg, #E5C365 0%, #D4AF37 100%)",
                color: "#08090C",
                border: "none",
                borderRadius: "12px",
                padding: "0 14px",
                cursor: "pointer",
                fontWeight: "700",
                fontSize: "12px",
              }}
            >
              Ask
            </button>
          </div>

          {voiceError && (
            <p style={{ color: "#F43F5E", fontSize: "11px", margin: "0 0 6px 0", textAlign: "center" }}>
              {voiceError}
            </p>
          )}

          <button
            onClick={isListening ? stopListening : startListening}
            disabled={!SpeechRecognition}
            style={{
              width: "100%",
              padding: "9px",
              background: isListening ? "rgba(244, 63, 94, 0.2)" : "rgba(255, 255, 255, 0.03)",
              color: isListening ? "#F43F5E" : colors.gold,
              border: isListening ? "1px solid #F43F5E" : "1px solid rgba(212, 175, 55, 0.3)",
              borderRadius: "12px",
              cursor: SpeechRecognition ? "pointer" : "not-allowed",
              fontSize: "11.5px",
              fontWeight: "600",
              letterSpacing: "0.04em",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
            }}
          >
            <span>{isListening ? "⏹" : "🎙️"}</span>
            <span>{isListening ? "Stop Listening" : "Voice Consultation"}</span>
          </button>
        </div>
      )}

    </div>
  );
}

export default FashionAssistantScreen;
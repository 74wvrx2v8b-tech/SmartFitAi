import { colors } from "./design-system/colors";

export default function BottomNavigation({
  activeView,
  onHome,
  onAnalyze,
  onPalette,
  onWardrobe
}) {
  const items = [
    {
      id: "home",
      label: "Home",
      onClick: onHome,
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? colors.gold : colors.textSecondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      ),
    },
    {
      id: "upload",
      label: "Analyze",
      onClick: onAnalyze,
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? colors.gold : colors.textSecondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19 4h-3.5L14 2H10L8.5 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
        </svg>
      ),
    },
    {
      id: "wardrobe",
      label: "Wardrobe",
      onClick: onWardrobe,
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? colors.gold : colors.textSecondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.5a2 2 0 0 0 1.96 1.67h.18l1 10A2 2 0 0 0 8 22h8a2 2 0 0 0 2-1.86l1-10h.18a2 2 0 0 0 1.96-1.67l.58-3.5a2 2 0 0 0-1.34-2.51z" />
        </svg>
      ),
    },
    {
      id: "palette",
      label: "Palette",
      onClick: onPalette,
      icon: (active) => (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={active ? colors.gold : colors.textSecondary} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="13.5" cy="6.5" r=".5" fill={active ? colors.gold : colors.textSecondary} />
          <circle cx="17.5" cy="10.5" r=".5" fill={active ? colors.gold : colors.textSecondary} />
          <circle cx="8.5" cy="7.5" r=".5" fill={active ? colors.gold : colors.textSecondary} />
          <circle cx="6.5" cy="12.5" r=".5" fill={active ? colors.gold : colors.textSecondary} />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
      ),
    },
  ];

  return (
    <div
      style={{
        position: "fixed",
        bottom: "16px",
        left: "50%",
        transform: "translateX(-50%)",
        width: "calc(100% - 32px)",
        maxWidth: "400px",
        background: "rgba(15, 17, 23, 0.88)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        border: "1px solid rgba(255, 255, 255, 0.08)",
        borderRadius: "24px",
        padding: "10px 14px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 50,
        boxShadow: "0 16px 40px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.03)",
      }}
    >
      {items.map((item) => {
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={item.onClick}
            style={{
              background: isActive ? "rgba(212, 175, 55, 0.08)" : "transparent",
              border: isActive ? "1px solid rgba(212, 175, 55, 0.25)" : "1px solid transparent",
              borderRadius: "16px",
              padding: "8px 14px",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "4px",
              transition: "all 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
              minWidth: "64px",
            }}
          >
            {item.icon(isActive)}
            <span
              style={{
                fontSize: "10px",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                fontWeight: isActive ? "700" : "500",
                color: isActive ? colors.gold : colors.textSecondary,
              }}
            >
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
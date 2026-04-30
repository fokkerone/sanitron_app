import { motion } from "motion/react";
import { List, GanttChart, Columns3 } from "lucide-react";

// ═══════════════════════════════════════════════════════
// Design Tokens
// ═══════════════════════════════════════════════════════

const C = {
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  brand: "#5e6ad2",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

const TABS = [
  { id: "list", label: "Liste", icon: List },
  { id: "gantt", label: "Gantt", icon: GanttChart },
  { id: "kanban", label: "Kanban", icon: Columns3 },
] as const;

export type WorkorderTab = (typeof TABS)[number]["id"];

interface WorkorderTabNavProps {
  active: WorkorderTab;
  onTabChange: (tab: WorkorderTab) => void;
  totalCount: number;
}

export function WorkorderTabNav({
  active,
  onTabChange,
  totalCount,
}: WorkorderTabNavProps) {
  return (
    <div
      style={{
        padding: "24px 24px 0 24px",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
      }}
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <h1
          style={{
            fontFamily: FONT.heading,
            fontSize: "clamp(28px, 4vw, 40px)",
            fontWeight: 580,
            color: C.textPrimary,
            lineHeight: 1.1,
            letterSpacing: "-0.8px",
            margin: 0,
            marginBottom: "4px",
          }}
        >
          Workorders
        </h1>
        <p
          style={{
            fontSize: "14px",
            fontWeight: 400,
            color: C.textTertiary,
            margin: "0 0 20px 0",
          }}
        >
          {totalCount} Wartungs- und Reparaturaufträge
        </p>
      </motion.div>

      {/* Tab navigation */}
      <div
        style={{
          display: "flex",
          gap: "2px",
          borderBottom: `1px solid ${C.borderSubtle}`,
        }}
      >
        {TABS.map((tab) => {
          const isActive = active === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 16px",
                borderRadius: "8px 8px 0 0",
                border: "none",
                borderBottom: isActive
                  ? `2px solid ${C.brand}`
                  : "2px solid transparent",
                background: isActive ? "rgba(255,255,255,0.03)" : "transparent",
                color: isActive ? C.textPrimary : C.textQuaternary,
                fontSize: "13px",
                fontWeight: isActive ? 590 : 510,
                cursor: "pointer",
                transition: "all 0.15s ease",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.color = C.textTertiary;
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.color = C.textQuaternary;
              }}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

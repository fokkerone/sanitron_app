import { useMemo } from "react";
import { motion } from "motion/react";
import { Plus } from "lucide-react";
import type {
  WorkorderKanbanProps,
  Workorder,
  WorkorderStatus,
  WorkorderPriority,
} from "@/../product/sections/workorders/types";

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
  surfaceBg: "rgba(255,255,255,0.02)",
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

const STATUS_COLUMNS: {
  status: WorkorderStatus;
  label: string;
  color: string;
  dotColor: string;
}[] = [
  { status: "open", label: "Offen", color: "#3b82f6", dotColor: "#3b82f6" },
  {
    status: "scheduled",
    label: "Geplant",
    color: "#6366f1",
    dotColor: "#6366f1",
  },
  {
    status: "in_progress",
    label: "In Arbeit",
    color: "#22c55e",
    dotColor: "#22c55e",
  },
  {
    status: "completed",
    label: "Erledigt",
    color: "#10b981",
    dotColor: "#10b981",
  },
  {
    status: "cancelled",
    label: "Abgebrochen",
    color: "#62666d",
    dotColor: "#62666d",
  },
];

const PRIORITY_CONFIG: Record<
  WorkorderPriority,
  { color: string; bg: string; label: string }
> = {
  critical: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "Kritisch" },
  high: { color: "#f97316", bg: "rgba(249,115,22,0.12)", label: "Hoch" },
  medium: { color: "#eab308", bg: "rgba(234,179,8,0.12)", label: "Mittel" },
  low: { color: "#62666d", bg: "rgba(255,255,255,0.04)", label: "Niedrig" },
};

// ═══════════════════════════════════════════════════════
// KanbanCard
// ═══════════════════════════════════════════════════════

function KanbanCard({
  wo,
  onClick,
  index,
}: {
  wo: Workorder;
  onClick?: (id: string) => void;
  index: number;
}) {
  const prCfg = PRIORITY_CONFIG[wo.priority];
  const dueDate = new Date(wo.scheduledEnd);
  const isOverdue =
    dueDate < new Date() &&
    wo.status !== "completed" &&
    wo.status !== "cancelled";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: index * 0.03 }}
      onClick={() => onClick?.(wo.id)}
      style={{
        background: C.surfaceBg,
        border: `1px solid ${C.borderStandard}`,
        borderRadius: "10px",
        padding: "14px",
        cursor: "pointer",
        transition: "all 0.15s ease",
        position: "relative",
        overflow: "hidden",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLElement).style.background =
          "rgba(255,255,255,0.04)";
        (e.currentTarget as HTMLElement).style.borderColor =
          "rgba(255,255,255,0.12)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLElement).style.background = C.surfaceBg;
        (e.currentTarget as HTMLElement).style.borderColor = C.borderStandard;
      }}
    >
      {/* Priority bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "3px",
          height: "100%",
          background: prCfg.color,
          borderRadius: "10px 0 0 10px",
        }}
      />

      <div style={{ paddingLeft: "4px" }}>
        {/* Priority badge */}
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "4px",
            padding: "2px 8px",
            borderRadius: "9999px",
            fontSize: "10px",
            fontWeight: 510,
            color: prCfg.color,
            background: prCfg.bg,
            marginBottom: "8px",
          }}
        >
          {prCfg.label}
        </span>

        {/* Title */}
        <p
          style={{
            fontSize: "13px",
            fontWeight: 510,
            color: C.textPrimary,
            margin: "0 0 6px 0",
            lineHeight: 1.4,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {wo.title}
        </p>

        {/* Turbine */}
        <p
          style={{
            fontSize: "11px",
            color: C.textQuaternary,
            margin: "0 0 10px 0",
          }}
        >
          {wo.turbineName} · {wo.siteName}
        </p>

        {/* Bottom row: avatars + due date */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {/* Avatar stack */}
          <div style={{ display: "flex" }}>
            {wo.assignees.slice(0, 3).map((a, i) => (
              <img
                key={a.id}
                src={a.avatarUrl}
                alt={a.name}
                title={a.name}
                style={{
                  width: "22px",
                  height: "22px",
                  borderRadius: "50%",
                  border: "2px solid #0A1219",
                  marginLeft: i > 0 ? "-5px" : 0,
                  objectFit: "cover",
                }}
              />
            ))}
          </div>

          {/* Due date */}
          <span
            style={{
              fontSize: "11px",
              fontVariantNumeric: "tabular-nums",
              color: isOverdue ? "#ef4444" : C.textQuaternary,
              fontWeight: isOverdue ? 510 : 400,
            }}
          >
            {dueDate.toLocaleDateString("de-DE", {
              day: "2-digit",
              month: "2-digit",
            })}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════
// WorkorderKanban Component
// ═══════════════════════════════════════════════════════

export function WorkorderKanban({
  workorders,
  onWorkorderClick,
  onCreate,
}: WorkorderKanbanProps) {
  const grouped = useMemo(() => {
    const map: Record<WorkorderStatus, Workorder[]> = {
      open: [],
      scheduled: [],
      in_progress: [],
      completed: [],
      cancelled: [],
    };
    for (const wo of workorders) {
      map[wo.status].push(wo);
    }
    return map;
  }, [workorders]);

  return (
    <div
      style={{
        width: "100%",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textSecondary,
      }}
    >
      <div
        style={{
          padding: "0 24px 24px 24px",
          overflowX: "auto",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${STATUS_COLUMNS.length}, minmax(240px, 1fr))`,
            gap: "12px",
            minWidth: `${STATUS_COLUMNS.length * 260}px`,
          }}
        >
          {STATUS_COLUMNS.map((col) => {
            const items = grouped[col.status];
            return (
              <div key={col.status}>
                {/* Column header */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "0 4px 12px 4px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                    }}
                  >
                    <span
                      style={{
                        width: "8px",
                        height: "8px",
                        borderRadius: "2px",
                        background: col.dotColor,
                      }}
                    />
                    <span
                      style={{
                        fontSize: "13px",
                        fontWeight: 510,
                        color: C.textPrimary,
                      }}
                    >
                      {col.label}
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 400,
                        color: C.textQuaternary,
                        background: "rgba(255,255,255,0.04)",
                        padding: "1px 7px",
                        borderRadius: "9999px",
                      }}
                    >
                      {items.length}
                    </span>
                  </div>
                  {col.status === "open" && (
                    <button
                      onClick={() => onCreate?.()}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "24px",
                        height: "24px",
                        borderRadius: "6px",
                        border: `1px solid ${C.borderSubtle}`,
                        background: "transparent",
                        color: C.textQuaternary,
                        cursor: "pointer",
                        transition: "all 0.15s ease",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "rgba(255,255,255,0.06)";
                        e.currentTarget.style.color = C.textSecondary;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                        e.currentTarget.style.color = C.textQuaternary;
                      }}
                      title='Neue Workorder'
                    >
                      <Plus size={14} />
                    </button>
                  )}
                </div>

                {/* Cards */}
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  {items.map((wo, i) => (
                    <KanbanCard
                      key={wo.id}
                      wo={wo}
                      onClick={onWorkorderClick}
                      index={i}
                    />
                  ))}
                  {items.length === 0 && (
                    <div
                      style={{
                        padding: "24px 12px",
                        textAlign: "center",
                        fontSize: "12px",
                        color: C.textQuaternary,
                        border: `1px dashed ${C.borderSubtle}`,
                        borderRadius: "10px",
                      }}
                    >
                      Keine Aufträge
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

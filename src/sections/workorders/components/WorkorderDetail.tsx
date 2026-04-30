import { useState, useCallback } from "react";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Edit,
  ExternalLink,
  Clock,
  Wrench,
  MessageSquare,
  Send,
  AlertTriangle,
  Package,
} from "lucide-react";
import type {
  WorkorderDetailProps,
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
  accent: "#E76E80",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  surfaceBg: "rgba(255,255,255,0.02)",
  surfaceElevated: "rgba(255,255,255,0.04)",
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

const STATUS_CONFIG: Record<
  WorkorderStatus,
  { color: string; bg: string; label: string }
> = {
  open: { color: "#3b82f6", bg: "rgba(59,130,246,0.12)", label: "Offen" },
  scheduled: {
    color: "#6366f1",
    bg: "rgba(99,102,241,0.12)",
    label: "Geplant",
  },
  in_progress: {
    color: "#22c55e",
    bg: "rgba(34,197,94,0.12)",
    label: "In Arbeit",
  },
  completed: {
    color: "#10b981",
    bg: "rgba(16,185,129,0.12)",
    label: "Erledigt",
  },
  cancelled: {
    color: "#62666d",
    bg: "rgba(255,255,255,0.04)",
    label: "Abgebrochen",
  },
};

const PRIORITY_CONFIG: Record<
  WorkorderPriority,
  { color: string; bg: string; label: string }
> = {
  critical: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "Kritisch" },
  high: { color: "#f97316", bg: "rgba(249,115,22,0.12)", label: "Hoch" },
  medium: { color: "#eab308", bg: "rgba(234,179,8,0.12)", label: "Mittel" },
  low: { color: "#62666d", bg: "rgba(255,255,255,0.04)", label: "Niedrig" },
};

const fmt = (d: string) =>
  new Date(d).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const fmtTime = (d: string) =>
  new Date(d).toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

// ═══════════════════════════════════════════════════════
// Sub-components
// ═══════════════════════════════════════════════════════

function MetaItem({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
      <span
        style={{
          fontSize: "11px",
          fontWeight: 510,
          color: C.textQuaternary,
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        }}
      >
        {label}
      </span>
      <div style={{ fontSize: "13px", color: C.textSecondary }}>{children}</div>
    </div>
  );
}

function SectionHeading({
  icon: Icon,
  children,
}: {
  icon: React.ComponentType<{ size: number }>;
  children: React.ReactNode;
}) {
  return (
    <h3
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        fontSize: "14px",
        fontWeight: 590,
        color: C.textPrimary,
        margin: "0 0 12px 0",
        fontFamily: FONT.family,
      }}
    >
      <Icon size={15} />
      {children}
    </h3>
  );
}

// ═══════════════════════════════════════════════════════
// WorkorderDetail Component
// ═══════════════════════════════════════════════════════

export function WorkorderDetail({
  workorder,
  onEdit,
  onTurbineClick,
  onIncidentClick,
  onAddComment,
  onBack,
}: WorkorderDetailProps) {
  const [commentText, setCommentText] = useState("");
  const stCfg = STATUS_CONFIG[workorder.status];
  const prCfg = PRIORITY_CONFIG[workorder.priority];

  const handleSubmitComment = useCallback(() => {
    if (commentText.trim()) {
      onAddComment?.(workorder.id, commentText.trim());
      setCommentText("");
    }
  }, [commentText, workorder.id, onAddComment]);

  const pctHours =
    workorder.plannedHours > 0
      ? Math.min((workorder.actualHours / workorder.plannedHours) * 100, 100)
      : 0;
  const overBudget = workorder.actualHours > workorder.plannedHours;

  return (
    <div
      style={{
        width: "100%",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textSecondary,
      }}
    >
      <div style={{ maxWidth: "880px", margin: "0 auto", padding: "24px" }}>
        {/* Back + Actions */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <button
            onClick={() => onBack?.()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "6px 12px",
              borderRadius: "8px",
              border: `1px solid ${C.borderStandard}`,
              background: "rgba(255,255,255,0.03)",
              color: C.textTertiary,
              fontSize: "13px",
              fontWeight: 510,
              cursor: "pointer",
              fontFamily: FONT.family,
              fontFeatureSettings: FONT.features,
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.06)";
              e.currentTarget.style.color = C.textSecondary;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.03)";
              e.currentTarget.style.color = C.textTertiary;
            }}
          >
            <ArrowLeft size={14} /> Zurück
          </button>
          <button
            onClick={() => onEdit?.(workorder.id)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              padding: "7px 16px",
              borderRadius: "8px",
              border: "none",
              background: C.brand,
              color: "#fff",
              fontSize: "13px",
              fontWeight: 510,
              cursor: "pointer",
              fontFamily: FONT.family,
              fontFeatureSettings: FONT.features,
              transition: "background 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#828fff";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = C.brand;
            }}
          >
            <Edit size={14} /> Bearbeiten
          </button>
        </div>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{ marginBottom: "28px" }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "8px",
              flexWrap: "wrap",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "4px 12px",
                borderRadius: "9999px",
                fontSize: "12px",
                fontWeight: 510,
                color: stCfg.color,
                background: stCfg.bg,
              }}
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: stCfg.color,
                }}
              />
              {stCfg.label}
            </span>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                padding: "4px 10px",
                borderRadius: "9999px",
                fontSize: "11px",
                fontWeight: 510,
                color: prCfg.color,
                background: prCfg.bg,
              }}
            >
              {prCfg.label}
            </span>
            <span style={{ fontSize: "12px", color: C.textQuaternary }}>
              {workorder.id}
            </span>
          </div>
          <h1
            style={{
              fontFamily: FONT.heading,
              fontSize: "clamp(24px, 4vw, 32px)",
              fontWeight: 580,
              color: C.textPrimary,
              lineHeight: 1.15,
              letterSpacing: "-0.6px",
              margin: "0 0 8px 0",
            }}
          >
            {workorder.title}
          </h1>
          <p
            style={{
              fontSize: "14px",
              color: C.textTertiary,
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            {workorder.description}
          </p>
        </motion.div>

        {/* Metadata Grid */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
            gap: "20px",
            padding: "20px",
            background: C.surfaceBg,
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "12px",
            marginBottom: "24px",
          }}
        >
          <MetaItem label='Erstellt'>{fmt(workorder.createdAt)}</MetaItem>
          <MetaItem label='Geplanter Zeitraum'>
            {fmt(workorder.scheduledStart)} – {fmt(workorder.scheduledEnd)}
          </MetaItem>
          {workorder.actualStart && (
            <MetaItem label='Tatsächlicher Start'>
              {fmt(workorder.actualStart)}
            </MetaItem>
          )}
          {workorder.actualEnd && (
            <MetaItem label='Tatsächliches Ende'>
              {fmt(workorder.actualEnd)}
            </MetaItem>
          )}
          <MetaItem label='Turbine'>
            <button
              onClick={() => onTurbineClick?.(workorder.turbineId)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: C.accent,
                fontSize: "13px",
                fontWeight: 510,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                fontFamily: FONT.family,
              }}
            >
              {workorder.turbineName} <ExternalLink size={11} />
            </button>
            <div style={{ fontSize: "11px", color: C.textQuaternary }}>
              {workorder.siteName}
            </div>
          </MetaItem>
          {workorder.incidentId && (
            <MetaItem label='Incident'>
              <button
                onClick={() => onIncidentClick?.(workorder.incidentId!)}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  color: C.accent,
                  fontSize: "13px",
                  fontWeight: 510,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  fontFamily: FONT.family,
                }}
              >
                {workorder.incidentId} <ExternalLink size={11} />
              </button>
            </MetaItem>
          )}
        </motion.div>

        {/* Techniker */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          style={{
            padding: "20px",
            background: C.surfaceBg,
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "12px",
            marginBottom: "24px",
          }}
        >
          <SectionHeading icon={Wrench}>Zugewiesene Techniker</SectionHeading>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "12px" }}>
            {workorder.assignees.map((a) => (
              <div
                key={a.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  padding: "8px 14px",
                  borderRadius: "10px",
                  border: `1px solid ${C.borderSubtle}`,
                  background: "rgba(255,255,255,0.01)",
                }}
              >
                <img
                  src={a.avatarUrl}
                  alt={a.name}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
                <div>
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 510,
                      color: C.textPrimary,
                    }}
                  >
                    {a.name}
                  </div>
                  <div style={{ fontSize: "11px", color: C.textQuaternary }}>
                    {a.initials}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Time tracking */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          style={{
            padding: "20px",
            background: C.surfaceBg,
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "12px",
            marginBottom: "24px",
          }}
        >
          <SectionHeading icon={Clock}>Zeiterfassung</SectionHeading>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {/* Planned */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "6px",
                }}
              >
                <span style={{ fontSize: "12px", color: C.textTertiary }}>
                  Geplant
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    fontVariantNumeric: "tabular-nums",
                    color: C.textTertiary,
                  }}
                >
                  {workorder.plannedHours}h
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: "8px",
                  borderRadius: "4px",
                  background: "rgba(255,255,255,0.06)",
                }}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "4px",
                    background: "rgba(255,255,255,0.12)",
                  }}
                />
              </div>
            </div>
            {/* Actual */}
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "6px",
                }}
              >
                <span style={{ fontSize: "12px", color: C.textTertiary }}>
                  Tatsächlich
                </span>
                <span
                  style={{
                    fontSize: "12px",
                    fontVariantNumeric: "tabular-nums",
                    color: overBudget ? "#ef4444" : "#22c55e",
                    fontWeight: 510,
                  }}
                >
                  {workorder.actualHours}h
                  {overBudget &&
                    ` (+${(workorder.actualHours - workorder.plannedHours).toFixed(1)}h)`}
                </span>
              </div>
              <div
                style={{
                  width: "100%",
                  height: "8px",
                  borderRadius: "4px",
                  background: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(pctHours, 100)}%`,
                    height: "100%",
                    borderRadius: "4px",
                    background: overBudget ? "#ef4444" : "#22c55e",
                    transition: "width 0.5s ease",
                  }}
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Materials */}
        {workorder.materials.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            style={{
              padding: "20px",
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "12px",
              marginBottom: "24px",
            }}
          >
            <SectionHeading icon={Package}>Materialien</SectionHeading>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    {["Material", "Art.-Nr.", "Menge", "Einheit"].map((h) => (
                      <th
                        key={h}
                        style={{
                          padding: "8px 12px",
                          textAlign: "left",
                          fontSize: "11px",
                          fontWeight: 510,
                          color: C.textQuaternary,
                          letterSpacing: "0.04em",
                          textTransform: "uppercase",
                          borderBottom: `1px solid ${C.borderSubtle}`,
                        }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {workorder.materials.map((m) => (
                    <tr
                      key={m.id}
                      style={{ borderBottom: `1px solid ${C.borderSubtle}` }}
                    >
                      <td
                        style={{
                          padding: "10px 12px",
                          fontSize: "13px",
                          color: C.textPrimary,
                          fontWeight: 510,
                        }}
                      >
                        {m.name}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          fontSize: "12px",
                          color: C.textQuaternary,
                          fontFamily: "Berkeley Mono, ui-monospace, monospace",
                        }}
                      >
                        {m.articleNo}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          fontSize: "13px",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {m.quantity}
                      </td>
                      <td
                        style={{
                          padding: "10px 12px",
                          fontSize: "13px",
                          color: C.textTertiary,
                        }}
                      >
                        {m.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* Comments */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.25 }}
          style={{
            padding: "20px",
            background: C.surfaceBg,
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "12px",
          }}
        >
          <SectionHeading icon={MessageSquare}>
            Kommentare ({workorder.comments.length})
          </SectionHeading>

          {/* Comment list */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              marginBottom: "16px",
            }}
          >
            {workorder.comments.map((c) => (
              <div
                key={c.id}
                style={{
                  padding: "12px",
                  borderRadius: "8px",
                  background: "rgba(255,255,255,0.01)",
                  border: `1px solid ${C.borderSubtle}`,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginBottom: "6px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "13px",
                      fontWeight: 510,
                      color: C.textPrimary,
                    }}
                  >
                    {c.authorName}
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      color: C.textQuaternary,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {fmtTime(c.createdAt)}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: "13px",
                    color: C.textSecondary,
                    margin: 0,
                    lineHeight: 1.6,
                  }}
                >
                  {c.text}
                </p>
              </div>
            ))}
            {workorder.comments.length === 0 && (
              <div
                style={{
                  padding: "16px",
                  textAlign: "center",
                  fontSize: "12px",
                  color: C.textQuaternary,
                }}
              >
                Noch keine Kommentare
              </div>
            )}
          </div>

          {/* Add comment */}
          <div style={{ display: "flex", gap: "8px" }}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder='Kommentar hinzufügen...'
              rows={2}
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.02)",
                border: `1px solid ${C.borderStandard}`,
                borderRadius: "8px",
                padding: "10px 14px",
                fontSize: "13px",
                color: C.textSecondary,
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
                outline: "none",
                resize: "vertical",
                minHeight: "60px",
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  handleSubmitComment();
                }
              }}
            />
            <button
              onClick={handleSubmitComment}
              disabled={!commentText.trim()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                width: "40px",
                height: "40px",
                borderRadius: "8px",
                border: "none",
                background: commentText.trim()
                  ? C.brand
                  : "rgba(255,255,255,0.04)",
                color: commentText.trim() ? "#fff" : C.textQuaternary,
                cursor: commentText.trim() ? "pointer" : "not-allowed",
                transition: "all 0.15s ease",
                flexShrink: 0,
                alignSelf: "flex-end",
              }}
            >
              <Send size={16} />
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

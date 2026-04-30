import { motion } from "motion/react";
import {
  ArrowLeft,
  AlertTriangle,
  Clock,
  User,
  Wrench,
  Calendar,
  Package,
} from "lucide-react";
import type { IncidentDetailProps } from "@/../product/sections/turbine-detail/types";

// ═══════════════════════════════════════════════════════
// Design Tokens
// ═══════════════════════════════════════════════════════

const C = {
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  accent: "#E76E80",
  brand: "#5e6ad2",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  surfaceBg: "rgba(255,255,255,0.02)",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

const SEVERITY_CONFIG: Record<
  string,
  { color: string; bg: string; label: string; icon: string }
> = {
  critical: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    label: "Kritisch",
    icon: "🔴",
  },
  high: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    label: "Hoch",
    icon: "🟠",
  },
  medium: {
    color: "#5e6ad2",
    bg: "rgba(94,106,210,0.12)",
    label: "Mittel",
    icon: "🔵",
  },
  low: {
    color: "#8a8f98",
    bg: "rgba(255,255,255,0.06)",
    label: "Niedrig",
    icon: "⚪",
  },
};

const INCIDENT_STATUS: Record<string, { color: string; label: string }> = {
  open: { color: "#ef4444", label: "Offen" },
  in_progress: { color: "#f59e0b", label: "In Bearbeitung" },
  resolved: { color: "#10b981", label: "Gelöst" },
  closed: { color: "#62666d", label: "Geschlossen" },
};

const WO_STATUS: Record<string, { color: string; label: string }> = {
  scheduled: { color: "#5e6ad2", label: "Geplant" },
  in_progress: { color: "#f59e0b", label: "In Bearbeitung" },
  completed: { color: "#10b981", label: "Abgeschlossen" },
  cancelled: { color: "#62666d", label: "Abgebrochen" },
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ═══════════════════════════════════════════════════════
// IncidentDetail Component
// ═══════════════════════════════════════════════════════

export function IncidentDetail({
  incident,
  turbine,
  workorder,
  onCreateWorkorder,
  onBack,
}: IncidentDetailProps) {
  const sevCfg = SEVERITY_CONFIG[incident.severity] ?? SEVERITY_CONFIG.low;
  const stsCfg = INCIDENT_STATUS[incident.status] ?? INCIDENT_STATUS.open;

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textSecondary,
      }}
    >
      <div
        style={{
          maxWidth: "800px",
          margin: "0 auto",
          padding: "20px 24px 60px",
        }}
      >
        {/* Back button */}
        <button
          onClick={onBack}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            background: "rgba(255,255,255,0.04)",
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "8px",
            padding: "6px 14px",
            fontSize: "13px",
            fontWeight: 510,
            color: C.textSecondary,
            cursor: "pointer",
            fontFamily: FONT.family,
            fontFeatureSettings: FONT.features,
            marginBottom: "24px",
          }}
        >
          <ArrowLeft size={14} />
          Zurück zur Turbine
        </button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          {/* Severity + Status row */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "12px",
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
                color: sevCfg.color,
                background: sevCfg.bg,
              }}
            >
              <span
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  backgroundColor: sevCfg.color,
                }}
              />
              {sevCfg.label}
            </span>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 510,
                color: stsCfg.color,
              }}
            >
              {stsCfg.label}
            </span>
            <span
              style={{
                fontSize: "12px",
                color: C.textQuaternary,
                fontFamily: "Berkeley Mono, ui-monospace, monospace",
              }}
            >
              {incident.id}
            </span>
          </div>

          {/* Title */}
          <h1
            style={{
              fontFamily: FONT.heading,
              fontSize: "clamp(24px, 3.5vw, 36px)",
              fontWeight: 580,
              color: C.textPrimary,
              lineHeight: 1.15,
              letterSpacing: "-0.7px",
              margin: 0,
              marginBottom: "8px",
            }}
          >
            {incident.title}
          </h1>

          {/* Turbine reference */}
          <div
            style={{
              fontSize: "13px",
              color: C.textTertiary,
              marginBottom: "24px",
            }}
          >
            Turbine {turbine.name} · {turbine.siteName}
          </div>
        </motion.div>

        {/* Description card */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          style={{
            background: C.surfaceBg,
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "12px",
            padding: "20px 24px",
            marginBottom: "16px",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: 510,
              color: C.textQuaternary,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              marginBottom: "10px",
            }}
          >
            Beschreibung
          </div>
          <p
            style={{
              fontSize: "14px",
              fontWeight: 400,
              color: C.textSecondary,
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            {incident.description}
          </p>
        </motion.div>

        {/* Metadata grid */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.12 }}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "12px",
            marginBottom: "24px",
          }}
        >
          {[
            {
              icon: <AlertTriangle size={15} />,
              label: "Typ",
              value: incident.type.replace(/_/g, " "),
            },
            {
              icon: <Clock size={15} />,
              label: "Erstellt",
              value: formatDateTime(incident.createdAt),
            },
            {
              icon: <User size={15} />,
              label: "Gemeldet von",
              value: incident.reportedBy,
            },
            {
              icon: <Calendar size={15} />,
              label: "Gelöst",
              value: incident.resolvedAt
                ? formatDateTime(incident.resolvedAt)
                : "—",
            },
          ].map((item) => (
            <div
              key={item.label}
              style={{
                background: C.surfaceBg,
                border: `1px solid ${C.borderStandard}`,
                borderRadius: "10px",
                padding: "16px 18px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  color: C.textQuaternary,
                  fontSize: "12px",
                  fontWeight: 510,
                  marginBottom: "6px",
                }}
              >
                {item.icon}
                {item.label}
              </div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 510,
                  color: C.textPrimary,
                  textTransform: item.label === "Typ" ? "capitalize" : "none",
                }}
              >
                {item.value}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Linked Workorder (if exists) */}
        {workorder && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.16 }}
            style={{
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "12px",
              padding: "20px 24px",
              marginBottom: "16px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "11px",
                fontWeight: 510,
                color: C.textQuaternary,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: "16px",
              }}
            >
              <Wrench size={13} />
              Verknüpfter Workorder
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "16px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: 510,
                    color: C.textPrimary,
                    marginBottom: "6px",
                  }}
                >
                  {workorder.title}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    fontSize: "12px",
                    color: C.textTertiary,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "5px",
                      fontWeight: 510,
                      color:
                        WO_STATUS[workorder.status]?.color ?? C.textTertiary,
                    }}
                  >
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        backgroundColor:
                          WO_STATUS[workorder.status]?.color ?? C.textTertiary,
                      }}
                    />
                    {WO_STATUS[workorder.status]?.label ?? workorder.status}
                  </span>
                  <span>
                    <User size={12} style={{ verticalAlign: "-2px" }} />{" "}
                    {workorder.assignedTechnician.name}
                  </span>
                  <span style={{ fontVariantNumeric: "tabular-nums" }}>
                    {formatDate(workorder.scheduledStart)} —{" "}
                    {formatDate(workorder.scheduledEnd)}
                  </span>
                </div>

                {/* Materials */}
                {workorder.materials.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      marginTop: "10px",
                      flexWrap: "wrap",
                    }}
                  >
                    <Package size={12} style={{ color: C.textQuaternary }} />
                    {workorder.materials.map((m) => (
                      <span
                        key={m}
                        style={{
                          fontSize: "11px",
                          fontWeight: 510,
                          color: C.textTertiary,
                          background: "rgba(255,255,255,0.04)",
                          border: `1px solid ${C.borderSubtle}`,
                          borderRadius: "6px",
                          padding: "2px 8px",
                        }}
                      >
                        {m}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* Create Workorder CTA (if no workorder linked and incident is open/in_progress) */}
        {!workorder &&
          (incident.status === "open" || incident.status === "in_progress") && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.16 }}
            >
              <button
                onClick={() => onCreateWorkorder?.(incident.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: C.brand,
                  border: "none",
                  borderRadius: "10px",
                  padding: "12px 24px",
                  fontSize: "14px",
                  fontWeight: 510,
                  color: "#ffffff",
                  cursor: "pointer",
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
                  width: "100%",
                  justifyContent: "center",
                  transition: "opacity 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.opacity = "0.9";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.opacity = "1";
                }}
              >
                <Wrench size={16} />
                Workorder erstellen
              </button>
            </motion.div>
          )}
      </div>
    </div>
  );
}

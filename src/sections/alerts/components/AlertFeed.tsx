import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Filters,
  type Filter,
  type FilterFieldConfig,
} from "@/components/reui/filters";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Eye,
  Search,
  ShieldAlert,
  Info,
  Zap,
  ExternalLink,
  Radio,
} from "lucide-react";
import type {
  AlertFeedProps,
  Alert,
  AlertSeverity,
  AlertStatus,
  AlertType,
} from "@/../product/sections/alerts/types";

// ═══════════════════════════════════════════════════════
// Design Tokens (DESIGN.md)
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

// ═══════════════════════════════════════════════════════
// Severity / Status / Type Config
// ═══════════════════════════════════════════════════════

const SEVERITY_CONFIG: Record<
  AlertSeverity,
  {
    color: string;
    bg: string;
    glow: string;
    label: string;
    icon: typeof AlertTriangle;
  }
> = {
  critical: {
    color: "#ef4444",
    bg: "rgba(239,68,68,0.12)",
    glow: "rgba(239,68,68,0.25)",
    label: "Kritisch",
    icon: ShieldAlert,
  },
  warning: {
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    glow: "rgba(245,158,11,0.20)",
    label: "Warnung",
    icon: AlertTriangle,
  },
  info: {
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    glow: "rgba(59,130,246,0.15)",
    label: "Info",
    icon: Info,
  },
};

const STATUS_CONFIG: Record<
  AlertStatus,
  { color: string; bg: string; label: string }
> = {
  open: { color: "#f7f8f8", bg: "rgba(255,255,255,0.06)", label: "Offen" },
  acknowledged: {
    color: "#6366f1",
    bg: "rgba(99,102,241,0.12)",
    label: "Bestätigt",
  },
  resolved: { color: "#10b981", bg: "rgba(16,185,129,0.12)", label: "Gelöst" },
  muted: { color: "#62666d", bg: "rgba(255,255,255,0.04)", label: "Stumm" },
};

const TYPE_LABELS: Record<AlertType, string> = {
  blockage: "Blockade",
  performance_drop: "Leistungsabfall",
  system_failure: "Systemausfall",
  sensor_fault: "Sensorstörung",
  maintenance_due: "Wartung fällig",
  flow_anomaly: "Durchfluss anomal",
};

// ═══════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Gerade eben";
  if (mins < 60) return `vor ${mins} Min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `vor ${hours} Std`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `vor ${days} Tag${days > 1 ? "en" : ""}`;
  return new Date(dateStr).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function formatDateTime(dateStr: string | null): string {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isToday(dateStr: string | null): boolean {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function isWithinRange(dateStr: string, range: string): boolean {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = diff / (1000 * 60 * 60);
  if (range === "24h") return hours <= 24;
  if (range === "7d") return hours <= 24 * 7;
  if (range === "30d") return hours <= 24 * 30;
  return true;
}

// ═══════════════════════════════════════════════════════
// Sub-Components
// ═══════════════════════════════════════════════════════

function KpiCard({
  label,
  value,
  color,
  pulse,
}: {
  label: string;
  value: number;
  color: string;
  pulse?: boolean;
}) {
  return (
    <div
      style={{
        background: C.surfaceBg,
        border: `1px solid ${C.borderStandard}`,
        borderRadius: 10,
        padding: "14px 18px",
        flex: "1 1 0",
        minWidth: 140,
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
      }}
    >
      <div
        style={{
          fontSize: 12,
          fontWeight: 510,
          color: C.textTertiary,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          style={{
            fontSize: 28,
            fontWeight: 580,
            fontFamily: FONT.heading,
            color,
            lineHeight: 1,
            letterSpacing: "-0.5px",
          }}
        >
          {value}
        </span>
        {pulse && value > 0 && (
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: color,
              boxShadow: `0 0 6px ${color}`,
              animation: "pulse-dot 2s ease-in-out infinite",
            }}
          />
        )}
      </div>
    </div>
  );
}

function SeverityDot({ severity }: { severity: AlertSeverity }) {
  const cfg = SEVERITY_CONFIG[severity];
  return (
    <div
      style={{
        width: 10,
        height: 10,
        borderRadius: "50%",
        background: cfg.color,
        boxShadow: `0 0 8px ${cfg.glow}`,
        flexShrink: 0,
      }}
    />
  );
}

function StatusBadge({ status }: { status: AlertStatus }) {
  const cfg = STATUS_CONFIG[status];
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        fontSize: 11,
        fontWeight: 510,
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: cfg.color,
        background: cfg.bg,
        borderRadius: 9999,
        padding: "2px 9px 2px 7px",
        border: `1px solid ${cfg.color}22`,
        whiteSpace: "nowrap",
      }}
    >
      <span
        style={{
          width: 5,
          height: 5,
          borderRadius: "50%",
          background: cfg.color,
        }}
      />
      {cfg.label}
    </span>
  );
}

function TypeBadge({ type }: { type: AlertType }) {
  return (
    <span
      style={{
        fontSize: 11,
        fontWeight: 510,
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textTertiary,
        background: C.surfaceElevated,
        border: `1px solid ${C.borderSubtle}`,
        borderRadius: 4,
        padding: "2px 7px",
        whiteSpace: "nowrap",
      }}
    >
      {TYPE_LABELS[type]}
    </span>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  color,
  disabled,
}: {
  icon: typeof Bell;
  label: string;
  onClick?: () => void;
  color?: string;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 510,
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: disabled ? C.textQuaternary : color || C.textSecondary,
        background: C.surfaceElevated,
        border: `1px solid ${C.borderStandard}`,
        borderRadius: 6,
        padding: "6px 12px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "all 0.15s ease",
      }}
      onMouseEnter={(e) => {
        if (!disabled) {
          e.currentTarget.style.background = "rgba(255,255,255,0.08)";
          e.currentTarget.style.borderColor = color || C.brand;
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = C.surfaceElevated;
        e.currentTarget.style.borderColor = C.borderStandard;
      }}
    >
      <Icon size={14} />
      {label}
    </button>
  );
}

// ═══════════════════════════════════════════════════════
// Alert Row (with inline expand)
// ═══════════════════════════════════════════════════════

function AlertRow({
  alert,
  isExpanded,
  onToggle,
  onAcknowledge,
  onResolve,
  onMute,
  onCreateWorkorder,
  onTurbineClick,
  onWorkorderClick,
}: {
  alert: Alert;
  isExpanded: boolean;
  onToggle: () => void;
  onAcknowledge?: (id: string) => void;
  onResolve?: (id: string) => void;
  onMute?: (id: string) => void;
  onCreateWorkorder?: (id: string) => void;
  onTurbineClick?: (turbineId: string) => void;
  onWorkorderClick?: (workorderId: string) => void;
}) {
  const sev = SEVERITY_CONFIG[alert.severity];
  const isActionable =
    alert.status === "open" || alert.status === "acknowledged";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        background: isExpanded ? "rgba(255,255,255,0.03)" : C.surfaceBg,
        border: `1px solid ${isExpanded ? sev.color + "20" : C.borderStandard}`,
        borderRadius: 8,
        overflow: "hidden",
        transition: "border-color 0.2s ease, background 0.2s ease",
      }}
    >
      {/* Collapsed row */}
      <button
        onClick={onToggle}
        style={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          gap: 12,
          padding: "12px 16px",
          background: "transparent",
          border: "none",
          cursor: "pointer",
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
          textAlign: "left",
        }}
        onMouseEnter={(e) => {
          if (!isExpanded) e.currentTarget.style.background = C.surfaceElevated;
        }}
        onMouseLeave={(e) => {
          if (!isExpanded) e.currentTarget.style.background = "transparent";
        }}
      >
        {/* Severity indicator bar */}
        <div
          style={{
            width: 3,
            height: 32,
            borderRadius: 2,
            background: sev.color,
            boxShadow: `0 0 6px ${sev.glow}`,
            flexShrink: 0,
          }}
        />

        {/* Severity dot */}
        <SeverityDot severity={alert.severity} />

        {/* Title + turbine */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 14,
              fontWeight: 510,
              color: C.textPrimary,
              lineHeight: 1.4,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {alert.title}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginTop: 3,
            }}
          >
            <span
              style={{
                fontSize: 12,
                color: C.textTertiary,
                fontWeight: 400,
              }}
            >
              {alert.turbineName}
            </span>
            <span style={{ fontSize: 11, color: C.textQuaternary }}>·</span>
            <span style={{ fontSize: 12, color: C.textQuaternary }}>
              {alert.siteName}
            </span>
          </div>
        </div>

        {/* Type badge */}
        <TypeBadge type={alert.type} />

        {/* Status badge */}
        <StatusBadge status={alert.status} />

        {/* Timestamp */}
        <span
          style={{
            fontSize: 12,
            color: C.textQuaternary,
            fontWeight: 400,
            whiteSpace: "nowrap",
            minWidth: 70,
            textAlign: "right",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {timeAgo(alert.createdAt)}
        </span>

        {/* Expand chevron */}
        <motion.div
          animate={{ rotate: isExpanded ? 90 : 0 }}
          transition={{ duration: 0.15 }}
        >
          <ChevronRight size={16} color={C.textQuaternary} />
        </motion.div>
      </button>

      {/* Expanded detail */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            style={{ overflow: "hidden" }}
          >
            <div
              style={{
                borderTop: `1px solid ${C.borderSubtle}`,
                padding: "16px 16px 16px 43px",
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              {/* Description */}
              <p
                style={{
                  fontSize: 13,
                  fontWeight: 400,
                  color: C.textSecondary,
                  lineHeight: 1.6,
                  margin: 0,
                  maxWidth: 640,
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
                }}
              >
                {alert.description}
              </p>

              {/* Metadata grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 10,
                }}
              >
                <MetaItem
                  label='Erstellt'
                  value={formatDateTime(alert.createdAt)}
                />
                {alert.acknowledgedAt && (
                  <MetaItem
                    label='Bestätigt'
                    value={formatDateTime(alert.acknowledgedAt)}
                  />
                )}
                {alert.resolvedAt && (
                  <MetaItem
                    label='Gelöst'
                    value={formatDateTime(alert.resolvedAt)}
                  />
                )}
                <MetaItem
                  label='Schweregrad'
                  value={sev.label}
                  color={sev.color}
                />
              </div>

              {/* Turbine link */}
              <button
                onClick={() => onTurbineClick?.(alert.turbineId)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 13,
                  fontWeight: 510,
                  color: C.brand,
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.textDecoration = "underline";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.textDecoration = "none";
                }}
              >
                <Zap size={14} />
                {alert.turbineName} — {alert.siteName}
                <ExternalLink size={12} style={{ opacity: 0.5 }} />
              </button>

              {/* Linked workorder */}
              {alert.workorderId && (
                <button
                  onClick={() => onWorkorderClick?.(alert.workorderId!)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 510,
                    color: "#10b981",
                    background: "rgba(16,185,129,0.08)",
                    border: `1px solid rgba(16,185,129,0.15)`,
                    borderRadius: 6,
                    cursor: "pointer",
                    padding: "5px 10px",
                    fontFamily: FONT.family,
                    fontFeatureSettings: FONT.features,
                  }}
                >
                  <ClipboardList size={14} />
                  Verknüpfter Workorder: {alert.workorderId}
                </button>
              )}

              {/* Action buttons */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  paddingTop: 4,
                }}
              >
                <ActionButton
                  icon={Eye}
                  label='Bestätigen'
                  onClick={() => onAcknowledge?.(alert.id)}
                  color='#6366f1'
                  disabled={!isActionable || alert.status === "acknowledged"}
                />
                <ActionButton
                  icon={CheckCircle2}
                  label='Lösen'
                  onClick={() => onResolve?.(alert.id)}
                  color='#10b981'
                  disabled={!isActionable}
                />
                <ActionButton
                  icon={BellOff}
                  label='Stummschalten'
                  onClick={() => onMute?.(alert.id)}
                  color={C.textTertiary}
                  disabled={
                    alert.status === "muted" || alert.status === "resolved"
                  }
                />
                {!alert.workorderId && (
                  <ActionButton
                    icon={ClipboardList}
                    label='Workorder erstellen'
                    onClick={() => onCreateWorkorder?.(alert.id)}
                    color={C.accent}
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function MetaItem({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <div>
      <div
        style={{
          fontSize: 11,
          fontWeight: 510,
          color: C.textQuaternary,
          textTransform: "uppercase",
          letterSpacing: "0.03em",
          marginBottom: 2,
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 13,
          fontWeight: 400,
          color: color || C.textSecondary,
          fontVariantNumeric: "tabular-nums",
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
        }}
      >
        {value}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// AlertFeed Component
// ═══════════════════════════════════════════════════════

export function AlertFeed({
  alerts,
  filterOptions,
  onAcknowledge,
  onResolve,
  onMute,
  onCreateWorkorder,
  onTurbineClick,
  onWorkorderClick,
}: AlertFeedProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [reFilters, setReFilters] = useState<Filter<string>[]>([]);
  const [timeRange, setTimeRange] = useState<string | null>(null);

  // --- Filter field configuration for reui ---
  const filterFields = useMemo<FilterFieldConfig<string>[]>(
    () => [
      {
        key: "severity",
        label: "Schweregrad",
        type: "multiselect",
        icon: <AlertTriangle size={14} />,
        options: filterOptions.severities.map((s) => ({
          value: s.value,
          label: s.label,
        })),
      },
      {
        key: "status",
        label: "Status",
        type: "multiselect",
        icon: <Radio size={14} />,
        options: filterOptions.statuses.map((s) => ({
          value: s.value,
          label: s.label,
        })),
      },
      {
        key: "type",
        label: "Alert-Typ",
        type: "multiselect",
        icon: <ShieldAlert size={14} />,
        options: filterOptions.types.map((t) => ({
          value: t.value,
          label: t.label,
        })),
      },
      {
        key: "turbine",
        label: "Turbine",
        type: "multiselect",
        icon: <Zap size={14} />,
        searchable: true,
        options: filterOptions.turbines.map((t) => ({
          value: t.value,
          label: t.label,
        })),
      },
    ],
    [filterOptions],
  );

  // --- Derive active filters ---
  const activeFilterValues = useMemo(() => {
    const result: Record<string, string[]> = {};
    for (const f of reFilters) {
      if (f.values && f.values.length > 0) {
        result[f.field] = f.values;
      }
    }
    return result;
  }, [reFilters]);

  // --- Filter + search ---
  const filteredAlerts = useMemo(() => {
    return alerts
      .filter((a) => {
        if (
          activeFilterValues.severity?.length &&
          !activeFilterValues.severity.includes(a.severity)
        )
          return false;
        if (
          activeFilterValues.status?.length &&
          !activeFilterValues.status.includes(a.status)
        )
          return false;
        if (
          activeFilterValues.type?.length &&
          !activeFilterValues.type.includes(a.type)
        )
          return false;
        if (
          activeFilterValues.turbine?.length &&
          !activeFilterValues.turbine.includes(a.turbineId)
        )
          return false;
        if (timeRange && !isWithinRange(a.createdAt, timeRange)) return false;
        if (searchQuery) {
          const q = searchQuery.toLowerCase();
          return (
            a.title.toLowerCase().includes(q) ||
            a.turbineName.toLowerCase().includes(q) ||
            a.siteName.toLowerCase().includes(q) ||
            a.description.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [alerts, activeFilterValues, timeRange, searchQuery]);

  // --- KPI calculations ---
  const kpis = useMemo(() => {
    const total = alerts.length;
    const open = alerts.filter(
      (a) => a.status === "open" || a.status === "acknowledged",
    ).length;
    const critical = alerts.filter(
      (a) => a.severity === "critical" && a.status !== "resolved",
    ).length;
    const resolvedToday = alerts.filter(
      (a) => a.status === "resolved" && isToday(a.resolvedAt),
    ).length;
    return { total, open, critical, resolvedToday };
  }, [alerts]);

  const handleToggle = useCallback(
    (id: string) => setExpandedId((prev) => (prev === id ? null : id)),
    [],
  );

  return (
    <div
      style={{
        maxWidth: 960,
        margin: "0 auto",
        padding: "28px 24px 48px",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
      }}
    >
      {/* Pulse animation keyframes */}
      <style>{`
        @keyframes pulse-dot {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.3); }
        }
      `}</style>

      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 4,
          }}
        >
          <Bell size={22} color={C.textTertiary} strokeWidth={1.5} />
          <h1
            style={{
              fontFamily: FONT.heading,
              fontWeight: 580,
              fontSize: 26,
              color: C.textPrimary,
              margin: 0,
              letterSpacing: "-0.4px",
              lineHeight: 1.2,
            }}
          >
            Alerts
          </h1>
          {/* Live indicator */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 11,
              fontWeight: 510,
              color: "#10b981",
              background: "rgba(16,185,129,0.08)",
              borderRadius: 9999,
              padding: "3px 10px 3px 7px",
              border: "1px solid rgba(16,185,129,0.15)",
              marginLeft: 4,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                background: "#10b981",
                animation: "pulse-dot 2s ease-in-out infinite",
              }}
            />
            Live
          </div>
        </div>
        <p
          style={{
            fontSize: 14,
            color: C.textTertiary,
            margin: 0,
            fontWeight: 400,
          }}
        >
          {filteredAlerts.length} von {alerts.length} Alerts
        </p>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "flex",
          gap: 12,
          marginBottom: 20,
          flexWrap: "wrap",
        }}
      >
        <KpiCard label='Gesamt' value={kpis.total} color={C.textSecondary} />
        <KpiCard label='Offen' value={kpis.open} color='#f59e0b' pulse />
        <KpiCard label='Kritisch' value={kpis.critical} color='#ef4444' pulse />
        <KpiCard
          label='Heute gelöst'
          value={kpis.resolvedToday}
          color='#10b981'
        />
      </div>

      {/* Search + Filters + Time Range */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 10,
          marginBottom: 20,
        }}
      >
        {/* Search bar */}
        <div style={{ position: "relative", maxWidth: 360 }}>
          <Search
            size={15}
            color={C.textQuaternary}
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
          <input
            type='text'
            placeholder='Alerts durchsuchen…'
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: "100%",
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: 6,
              padding: "7px 12px 7px 32px",
              fontSize: 13,
              fontWeight: 400,
              color: C.textPrimary,
              fontFamily: FONT.family,
              fontFeatureSettings: FONT.features,
              outline: "none",
              transition: "border-color 0.15s",
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = C.brand;
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = C.borderStandard;
            }}
          />
        </div>

        {/* reui Filters + time range pills */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <Filters
            filters={reFilters}
            fields={filterFields}
            onChange={setReFilters}
            size='sm'
            i18n={{
              addFilter: "Filter hinzufügen",
              editFilter: "Filter bearbeiten",
              removeFilter: "Entfernen",
              clearAll: "Alle entfernen",
              where: "Wo",
              is: "ist",
              and: "und",
              searchPlaceholder: "Suchen…",
            }}
          />

          {/* Time range pills */}
          <div
            style={{
              display: "flex",
              gap: 4,
              marginLeft: "auto",
            }}
          >
            {filterOptions.timeRanges.map((tr) => (
              <button
                key={tr.value}
                onClick={() =>
                  setTimeRange((prev) => (prev === tr.value ? null : tr.value))
                }
                style={{
                  fontSize: 11,
                  fontWeight: 510,
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
                  color:
                    timeRange === tr.value ? C.textPrimary : C.textTertiary,
                  background:
                    timeRange === tr.value
                      ? "rgba(94,106,210,0.15)"
                      : C.surfaceElevated,
                  border: `1px solid ${
                    timeRange === tr.value
                      ? "rgba(94,106,210,0.3)"
                      : C.borderSubtle
                  }`,
                  borderRadius: 9999,
                  padding: "4px 10px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {tr.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alert Feed */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <AnimatePresence mode='popLayout'>
          {filteredAlerts.length > 0 ? (
            filteredAlerts.map((alert) => (
              <AlertRow
                key={alert.id}
                alert={alert}
                isExpanded={expandedId === alert.id}
                onToggle={() => handleToggle(alert.id)}
                onAcknowledge={onAcknowledge}
                onResolve={onResolve}
                onMute={onMute}
                onCreateWorkorder={onCreateWorkorder}
                onTurbineClick={onTurbineClick}
                onWorkorderClick={onWorkorderClick}
              />
            ))
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "60px 24px",
                gap: 12,
              }}
            >
              <Bell
                size={36}
                color={C.textQuaternary}
                strokeWidth={1}
                style={{ opacity: 0.5 }}
              />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: 510,
                  color: C.textTertiary,
                }}
              >
                Keine Alerts gefunden
              </span>
              <span
                style={{
                  fontSize: 13,
                  color: C.textQuaternary,
                  textAlign: "center",
                  maxWidth: 300,
                }}
              >
                Passe die Filter an oder ändere den Suchbegriff.
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

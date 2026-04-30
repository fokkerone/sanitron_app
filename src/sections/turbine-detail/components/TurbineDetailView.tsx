import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { motion } from "motion/react";
import {
  ArrowLeft,
  Power,
  Pencil,
  MessageSquarePlus,
  Plus,
  ChevronRight,
  Clock,
  AlertTriangle,
  Wrench,
  Send,
} from "lucide-react";
import type {
  TurbineDetailProps,
  DetailTimeRange,
  Incident,
  Alert,
  Workorder,
  Note,
  ProductionDataPoint,
} from "@/../product/sections/turbine-detail/types";

// ═══════════════════════════════════════════════════════
// Design Tokens (from DESIGN.md & design-system.json)
// ═══════════════════════════════════════════════════════

const C = {
  bg: "#0A1219",
  panelDark: "#0C1824",
  surface: "#152738",
  surfaceSecondary: "#1F2F3F",
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  accent: "#E76E80",
  accentMuted: "#D25E6F",
  brand: "#5e6ad2",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  surfaceBg: "rgba(255,255,255,0.02)",
  surfaceBgHover: "rgba(255,255,255,0.05)",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
};

const STATUS_CONFIG: Record<
  string,
  { color: string; bg: string; label: string }
> = {
  online: { color: "#10b981", bg: "rgba(16,185,129,0.12)", label: "Online" },
  offline: {
    color: "#62666d",
    bg: "rgba(255,255,255,0.04)",
    label: "Offline",
  },
  error: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "Error" },
  warning: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Warning" },
};

const SEVERITY_CONFIG: Record<
  string,
  { color: string; bg: string; label: string }
> = {
  critical: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "Kritisch" },
  high: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Hoch" },
  medium: { color: "#5e6ad2", bg: "rgba(94,106,210,0.12)", label: "Mittel" },
  low: { color: "#8a8f98", bg: "rgba(255,255,255,0.06)", label: "Niedrig" },
};

const INCIDENT_STATUS: Record<string, { color: string; label: string }> = {
  open: { color: "#ef4444", label: "Offen" },
  in_progress: { color: "#f59e0b", label: "In Bearbeitung" },
  resolved: { color: "#10b981", label: "Gelöst" },
  closed: { color: "#62666d", label: "Geschlossen" },
};

const ALERT_STATUS: Record<string, { color: string; label: string }> = {
  open: { color: "#ef4444", label: "Offen" },
  acknowledged: { color: "#f59e0b", label: "Bestätigt" },
  resolved: { color: "#10b981", label: "Gelöst" },
};

const WO_STATUS: Record<string, { color: string; label: string }> = {
  scheduled: { color: "#5e6ad2", label: "Geplant" },
  in_progress: { color: "#f59e0b", label: "In Bearbeitung" },
  completed: { color: "#10b981", label: "Abgeschlossen" },
  cancelled: { color: "#62666d", label: "Abgebrochen" },
};

const TIME_RANGES: { value: DetailTimeRange; label: string; days: number }[] = [
  { value: "day", label: "Tag", days: 1 },
  { value: "week", label: "Woche", days: 7 },
  { value: "month", label: "Monat", days: 30 },
  { value: "year", label: "Jahr", days: 365 },
];

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

// ═══════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(iso: string) {
  return new Date(iso).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `vor ${mins} Min.`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `vor ${hours} Std.`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `vor ${days} Tagen`;
  return formatDate(iso);
}

// ═══════════════════════════════════════════════════════
// Pill / Badge
// ═══════════════════════════════════════════════════════

function StatusPill({
  color,
  bg,
  label,
  size = "sm",
}: {
  color: string;
  bg: string;
  label: string;
  size?: "sm" | "md";
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        padding: size === "md" ? "4px 12px" : "3px 10px",
        borderRadius: "9999px",
        fontSize: size === "md" ? "12px" : "11px",
        fontWeight: 510,
        color,
        background: bg,
      }}
    >
      <span
        style={{
          width: size === "md" ? "7px" : "6px",
          height: size === "md" ? "7px" : "6px",
          borderRadius: "50%",
          backgroundColor: color,
        }}
      />
      {label}
    </span>
  );
}

// ═══════════════════════════════════════════════════════
// Chart Tooltip
// ═══════════════════════════════════════════════════════

function DetailChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid rgba(255,255,255,0.12)`,
        borderRadius: "10px",
        padding: "14px 18px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5), 0 0px 0px 1px rgba(0,0,0,0.2)",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        minWidth: "160px",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          fontWeight: 510,
          color: C.textTertiary,
          marginBottom: "10px",
          letterSpacing: "0.02em",
          textTransform: "uppercase",
        }}
      >
        {formatDate(label || "")}
      </div>
      {payload.map((entry) => {
        const labelMap: Record<string, string> = {
          productionKwh: "Produktion",
          efficiencyPercent: "Effizienz",
          avgFlowLps: "Durchfluss",
        };
        const unitMap: Record<string, string> = {
          productionKwh: " kWh",
          efficiencyPercent: "%",
          avgFlowLps: " l/s",
        };
        return (
          <div
            key={entry.dataKey}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "20px",
              padding: "3px 0",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <div
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: entry.color,
                }}
              />
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 400,
                  color: C.textSecondary,
                }}
              >
                {labelMap[entry.dataKey] ?? entry.dataKey}
              </span>
            </div>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 590,
                color: C.textPrimary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {typeof entry.value === "number"
                ? entry.value.toLocaleString("de-DE", {
                    maximumFractionDigits: 1,
                  })
                : entry.value}
              {unitMap[entry.dataKey] ?? ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Main Component
// ═══════════════════════════════════════════════════════

export function TurbineDetailView({
  turbine,
  detail,
  selectedTimeRange: initialTimeRange = "month",
  onTimeRangeChange,
  onIncidentClick,
  onCreateWorkorder,
  onToggleActive,
  onAddNote,
  onEditStammdaten,
  onBack,
}: TurbineDetailProps) {
  const [timeRange, setTimeRange] = useState<DetailTimeRange>(initialTimeRange);
  const [activeTab, setActiveTab] = useState<
    "incidents" | "alerts" | "workorders" | "notes"
  >("incidents");
  const [noteText, setNoteText] = useState("");
  const [showNoteInput, setShowNoteInput] = useState(false);

  const statusCfg = STATUS_CONFIG[turbine.status] ?? STATUS_CONFIG.offline;

  // Filter time series by range
  const chartData = useMemo(() => {
    const rangeDays =
      TIME_RANGES.find((r) => r.value === timeRange)?.days ?? 30;
    return detail.productionTimeSeries.slice(-rangeDays);
  }, [detail.productionTimeSeries, timeRange]);

  const handleTimeRange = (range: DetailTimeRange) => {
    setTimeRange(range);
    onTimeRangeChange?.(range);
  };

  const handleAddNote = () => {
    if (noteText.trim()) {
      onAddNote?.(turbine.id, noteText.trim());
      setNoteText("");
      setShowNoteInput(false);
    }
  };

  const formatXTick = (date: string) => {
    const d = new Date(date);
    if (timeRange === "day")
      return d.toLocaleDateString("de-DE", { hour: "2-digit" });
    if (timeRange === "week")
      return d.toLocaleDateString("de-DE", {
        weekday: "short",
        day: "2-digit",
      });
    if (timeRange === "month")
      return d.toLocaleDateString("de-DE", { day: "2-digit", month: "short" });
    return d.toLocaleDateString("de-DE", { month: "short" });
  };

  const tabs = [
    {
      key: "incidents" as const,
      label: "Incidents",
      count: detail.incidents.length,
    },
    { key: "alerts" as const, label: "Alerts", count: detail.alerts.length },
    {
      key: "workorders" as const,
      label: "Workorders",
      count: detail.workorders.length,
    },
    { key: "notes" as const, label: "Notizen", count: detail.notes.length },
  ];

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
      {/* ═══════════════ HEADER ═══════════════ */}
      <div style={{ padding: "20px 24px 0 24px" }}>
        {/* Back + Actions row */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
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
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                "rgba(255,255,255,0.07)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                "rgba(255,255,255,0.04)";
            }}
          >
            <ArrowLeft size={14} />
            Zurück
          </button>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={() => setShowNoteInput(!showNoteInput)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "rgba(255,255,255,0.04)",
                border: `1px solid ${C.borderStandard}`,
                borderRadius: "8px",
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: 510,
                color: C.textSecondary,
                cursor: "pointer",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
              }}
            >
              <MessageSquarePlus size={14} />
              <span className='hidden sm:inline'>Notiz</span>
            </button>
            <button
              onClick={() =>
                onToggleActive?.(turbine.id, turbine.status === "offline")
              }
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background:
                  turbine.status === "offline"
                    ? "rgba(16,185,129,0.12)"
                    : "rgba(239,68,68,0.08)",
                border: `1px solid ${
                  turbine.status === "offline"
                    ? "rgba(16,185,129,0.25)"
                    : "rgba(239,68,68,0.2)"
                }`,
                borderRadius: "8px",
                padding: "6px 14px",
                fontSize: "12px",
                fontWeight: 510,
                color: turbine.status === "offline" ? C.success : C.error,
                cursor: "pointer",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
              }}
            >
              <Power size={14} />
              <span className='hidden sm:inline'>
                {turbine.status === "offline" ? "Aktivieren" : "Deaktivieren"}
              </span>
            </button>
            <button
              onClick={() => onEditStammdaten?.(turbine.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: C.brand,
                border: "none",
                borderRadius: "8px",
                padding: "6px 16px",
                fontSize: "12px",
                fontWeight: 510,
                color: "#ffffff",
                cursor: "pointer",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
              }}
            >
              <Pencil size={13} />
              <span className='hidden sm:inline'>Bearbeiten</span>
            </button>
          </div>
        </div>

        {/* Turbine name + status */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              flexWrap: "wrap",
              marginBottom: "6px",
            }}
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
              }}
            >
              {turbine.name}
            </h1>
            <StatusPill {...statusCfg} size='md' />
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "16px",
              flexWrap: "wrap",
              fontSize: "13px",
              color: C.textTertiary,
              fontWeight: 400,
            }}
          >
            <span>{turbine.siteName}</span>
            <span style={{ color: C.textQuaternary }}>·</span>
            <span>
              {turbine.regionName}, {turbine.countryName}
            </span>
            <span style={{ color: C.textQuaternary }}>·</span>
            <span>{turbine.customerName}</span>
            <span style={{ color: C.textQuaternary }}>·</span>
            <span style={{ fontSize: "12px", color: C.textQuaternary }}>
              {detail.stammdaten.model} — {detail.stammdaten.serialNumber}
            </span>
          </div>
        </motion.div>
      </div>

      {/* ═══════════════ NOTE INPUT (conditional) ═══════════════ */}
      {showNoteInput && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.2 }}
          style={{ padding: "16px 24px 0 24px" }}
        >
          <div
            style={{
              display: "flex",
              gap: "8px",
              alignItems: "flex-end",
            }}
          >
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder='Notiz zur Turbine hinzufügen...'
              rows={2}
              style={{
                flex: 1,
                background: "rgba(255,255,255,0.02)",
                border: `1px solid ${C.borderStandard}`,
                borderRadius: "8px",
                padding: "10px 14px",
                fontSize: "13px",
                fontWeight: 400,
                color: C.textSecondary,
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
                resize: "vertical",
                outline: "none",
              }}
            />
            <button
              onClick={handleAddNote}
              disabled={!noteText.trim()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: noteText.trim()
                  ? C.brand
                  : "rgba(255,255,255,0.04)",
                border: "none",
                borderRadius: "8px",
                padding: "10px 16px",
                fontSize: "12px",
                fontWeight: 510,
                color: noteText.trim() ? "#fff" : C.textQuaternary,
                cursor: noteText.trim() ? "pointer" : "not-allowed",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
              }}
            >
              <Send size={13} />
            </button>
          </div>
        </motion.div>
      )}

      {/* ═══════════════ KPI CARDS ═══════════════ */}
      <div style={{ padding: "24px 24px 0 24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "12px",
          }}
        >
          {[
            {
              label: "Produktion (30T)",
              value: `${detail.kpis.productionKwh30d.toLocaleString("de-DE")} kWh`,
              delta: detail.kpis.productionDelta,
              accent: false,
            },
            {
              label: "Betriebszeit",
              value: `${detail.kpis.uptimeDays30d}/30 Tage`,
              delta: null,
              sub: `${detail.kpis.uptimePercent}%`,
              accent: false,
            },
            {
              label: "Ø Effizienz",
              value: `${detail.kpis.avgEfficiency}%`,
              delta: null,
              accent: false,
            },
            {
              label: "CO₂ eingespart (30T)",
              value: `${detail.kpis.co2SavedKg30d.toLocaleString("de-DE")} kg`,
              delta: null,
              accent: true,
            },
          ].map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.06 * i,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
              style={{
                background: kpi.accent
                  ? "linear-gradient(135deg, #D25E6F 0%, #B64253 100%)"
                  : C.surfaceBg,
                border: kpi.accent ? "none" : `1px solid ${C.borderStandard}`,
                borderRadius: "12px",
                padding: "20px",
                boxShadow: kpi.accent
                  ? "0 8px 32px rgba(210, 94, 111, 0.2), 0 0 0 1px rgba(255,255,255,0.08) inset"
                  : "none",
              }}
            >
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 510,
                  color: kpi.accent ? "rgba(255,255,255,0.7)" : C.textTertiary,
                  marginBottom: "8px",
                  letterSpacing: "0.01em",
                }}
              >
                {kpi.label}
              </div>
              <div
                style={{
                  fontFamily: FONT.heading,
                  fontSize: "28px",
                  fontWeight: 580,
                  color: kpi.accent ? "#ffffff" : C.textPrimary,
                  lineHeight: 1,
                  letterSpacing: "-0.5px",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {kpi.value}
              </div>
              {kpi.delta !== null && kpi.delta !== undefined && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "4px",
                    marginTop: "8px",
                  }}
                >
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 510,
                      color:
                        kpi.delta > 0
                          ? C.success
                          : kpi.delta < 0
                            ? C.error
                            : C.textQuaternary,
                    }}
                  >
                    {kpi.delta > 0 ? "▲" : kpi.delta < 0 ? "▼" : "—"}{" "}
                    {Math.abs(kpi.delta)}%
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      color: C.textQuaternary,
                    }}
                  >
                    vs. Vormonat
                  </span>
                </div>
              )}
              {kpi.sub && (
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 510,
                    color: C.textQuaternary,
                    marginTop: "6px",
                  }}
                >
                  {kpi.sub}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      {/* ═══════════════ PRODUCTION CHART ═══════════════ */}
      <div style={{ padding: "28px 24px 0 24px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "12px",
            marginBottom: "16px",
          }}
        >
          <h2
            style={{
              fontFamily: FONT.heading,
              fontSize: "20px",
              fontWeight: 590,
              color: C.textPrimary,
              letterSpacing: "-0.24px",
              margin: 0,
            }}
          >
            Produktion
          </h2>
          <div
            style={{
              display: "flex",
              gap: "2px",
              background: "rgba(255,255,255,0.03)",
              borderRadius: "10px",
              padding: "3px",
              border: `1px solid ${C.borderSubtle}`,
            }}
          >
            {TIME_RANGES.map((tr) => (
              <button
                key={tr.value}
                onClick={() => handleTimeRange(tr.value)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "8px",
                  fontSize: "12px",
                  fontWeight: 510,
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
                  background:
                    timeRange === tr.value
                      ? "rgba(255,255,255,0.08)"
                      : "transparent",
                  color:
                    timeRange === tr.value ? C.textPrimary : C.textQuaternary,
                }}
              >
                {tr.label}
              </button>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          style={{
            width: "100%",
            height: "clamp(240px, 35vh, 400px)",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: "5%",
              right: "5%",
              height: "1px",
              background: `linear-gradient(90deg, transparent, ${C.borderStandard}, transparent)`,
            }}
          />
          <ResponsiveContainer width='100%' height='100%'>
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id='prod-grad' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='0%' stopColor={C.accent} stopOpacity={0.15} />
                  <stop offset='60%' stopColor={C.accent} stopOpacity={0.04} />
                  <stop offset='100%' stopColor={C.accent} stopOpacity={0} />
                </linearGradient>
                <linearGradient id='eff-grad' x1='0' y1='0' x2='0' y2='1'>
                  <stop offset='0%' stopColor={C.brand} stopOpacity={0.1} />
                  <stop offset='100%' stopColor={C.brand} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis
                dataKey='date'
                tickFormatter={formatXTick}
                tick={{
                  fontSize: 11,
                  fontWeight: 400,
                  fill: C.textQuaternary,
                }}
                axisLine={false}
                tickLine={false}
                interval='preserveStartEnd'
                minTickGap={50}
              />
              <YAxis
                yAxisId='kwh'
                tick={{
                  fontSize: 11,
                  fontWeight: 400,
                  fill: C.textQuaternary,
                }}
                axisLine={false}
                tickLine={false}
                width={50}
                tickFormatter={(v: number) => `${v}`}
              />
              <YAxis
                yAxisId='eff'
                orientation='right'
                domain={[0, 100]}
                tick={{
                  fontSize: 11,
                  fontWeight: 400,
                  fill: C.textQuaternary,
                }}
                axisLine={false}
                tickLine={false}
                width={40}
                tickFormatter={(v: number) => `${v}%`}
              />
              <Tooltip
                content={(props: any) => (
                  <DetailChartTooltip
                    active={props.active}
                    payload={props.payload}
                    label={props.label}
                  />
                )}
                cursor={{
                  stroke: "rgba(255,255,255,0.15)",
                  strokeWidth: 1,
                  strokeDasharray: "4 3",
                }}
              />
              <Area
                yAxisId='kwh'
                type='monotone'
                dataKey='productionKwh'
                stroke={C.accent}
                strokeWidth={2}
                fill='url(#prod-grad)'
                dot={false}
                activeDot={{
                  r: 4,
                  fill: C.accent,
                  stroke: "#0A1219",
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={1200}
              />
              <Area
                yAxisId='eff'
                type='monotone'
                dataKey='efficiencyPercent'
                stroke={C.brand}
                strokeWidth={1.5}
                fill='url(#eff-grad)'
                dot={false}
                activeDot={{
                  r: 3,
                  fill: C.brand,
                  stroke: "#0A1219",
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={1400}
                strokeDasharray='4 2'
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Chart legend */}
        <div
          style={{
            display: "flex",
            gap: "20px",
            justifyContent: "center",
            padding: "12px 0 0 0",
          }}
        >
          {[
            { color: C.accent, label: "Produktion (kWh)", dashed: false },
            { color: C.brand, label: "Effizienz (%)", dashed: true },
          ].map((l) => (
            <div
              key={l.label}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                fontSize: "11px",
                fontWeight: 510,
                color: C.textTertiary,
              }}
            >
              <div
                style={{
                  width: "16px",
                  height: "2px",
                  backgroundColor: l.color,
                  borderStyle: l.dashed ? "dashed" : "solid",
                }}
              />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      {/* ═══════════════ TABS ═══════════════ */}
      <div style={{ padding: "28px 24px 40px 24px" }}>
        {/* Tab buttons */}
        <div
          style={{
            display: "flex",
            gap: "2px",
            borderBottom: `1px solid ${C.borderSubtle}`,
            marginBottom: "0",
          }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 16px",
                borderRadius: "8px 8px 0 0",
                fontSize: "13px",
                fontWeight: activeTab === tab.key ? 590 : 510,
                border: "none",
                borderBottom:
                  activeTab === tab.key
                    ? `2px solid ${C.accent}`
                    : "2px solid transparent",
                cursor: "pointer",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
                background:
                  activeTab === tab.key
                    ? "rgba(255,255,255,0.04)"
                    : "transparent",
                color: activeTab === tab.key ? C.textPrimary : C.textTertiary,
                transition: "all 0.15s ease",
              }}
            >
              {tab.label}
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 510,
                  color: activeTab === tab.key ? C.accent : C.textQuaternary,
                  background:
                    activeTab === tab.key
                      ? "rgba(231,110,128,0.12)"
                      : "rgba(255,255,255,0.04)",
                  padding: "1px 7px",
                  borderRadius: "9999px",
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div
          style={{
            border: `1px solid ${C.borderStandard}`,
            borderTop: "none",
            borderRadius: "0 0 12px 12px",
            overflow: "hidden",
            background: C.surfaceBg,
          }}
        >
          {activeTab === "incidents" && (
            <IncidentsTab
              incidents={detail.incidents}
              workorders={detail.workorders}
              onIncidentClick={onIncidentClick}
              onCreateWorkorder={onCreateWorkorder}
            />
          )}
          {activeTab === "alerts" && <AlertsTab alerts={detail.alerts} />}
          {activeTab === "workorders" && (
            <WorkordersTab workorders={detail.workorders} />
          )}
          {activeTab === "notes" && <NotesTab notes={detail.notes} />}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Incidents Tab
// ═══════════════════════════════════════════════════════

function IncidentsTab({
  incidents,
  workorders,
  onIncidentClick,
  onCreateWorkorder,
}: {
  incidents: Incident[];
  workorders: Workorder[];
  onIncidentClick?: (id: string) => void;
  onCreateWorkorder?: (id: string) => void;
}) {
  const woByIncident = useMemo(() => {
    const map = new Map<string, Workorder>();
    workorders.forEach((wo) => map.set(wo.incidentId, wo));
    return map;
  }, [workorders]);

  if (!incidents.length) {
    return (
      <div
        style={{
          padding: "48px 24px",
          textAlign: "center",
          color: C.textQuaternary,
          fontSize: "13px",
        }}
      >
        Keine Incidents vorhanden.
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}
      >
        <thead>
          <tr>
            {[
              "Schweregrad",
              "Titel",
              "Status",
              "Erstellt",
              "Workorder",
              "",
            ].map((h) => (
              <th
                key={h}
                style={{
                  padding: "12px 16px",
                  textAlign: "left",
                  fontSize: "11px",
                  fontWeight: 510,
                  color: C.textQuaternary,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  borderBottom: `1px solid ${C.borderSubtle}`,
                  background: "rgba(255,255,255,0.01)",
                  whiteSpace: "nowrap",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {incidents.map((inc) => {
            const sevCfg = SEVERITY_CONFIG[inc.severity] ?? SEVERITY_CONFIG.low;
            const stsCfg = INCIDENT_STATUS[inc.status] ?? INCIDENT_STATUS.open;
            const hasWo = woByIncident.has(inc.id);
            return (
              <tr
                key={inc.id}
                style={{
                  cursor: "pointer",
                  transition: "background 0.15s ease",
                }}
                onClick={() => onIncidentClick?.(inc.id)}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background =
                    "rgba(255,255,255,0.03)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background =
                    "transparent";
                }}
              >
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  <StatusPill {...sevCfg} />
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    fontSize: "13px",
                    fontWeight: 510,
                    color: C.textPrimary,
                  }}
                >
                  {inc.title}
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: 400,
                      color: C.textTertiary,
                      marginTop: "2px",
                    }}
                  >
                    {inc.description.slice(0, 80)}
                    {inc.description.length > 80 ? "…" : ""}
                  </div>
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 510,
                      color: stsCfg.color,
                    }}
                  >
                    {stsCfg.label}
                  </span>
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    fontSize: "12px",
                    color: C.textTertiary,
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {timeAgo(inc.createdAt)}
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  {hasWo ? (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 510,
                        color: C.success,
                        background: "rgba(16,185,129,0.1)",
                        padding: "2px 8px",
                        borderRadius: "9999px",
                      }}
                    >
                      Verknüpft
                    </span>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onCreateWorkorder?.(inc.id);
                      }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        background: "rgba(255,255,255,0.04)",
                        border: `1px solid ${C.borderStandard}`,
                        borderRadius: "6px",
                        padding: "3px 10px",
                        fontSize: "11px",
                        fontWeight: 510,
                        color: C.textSecondary,
                        cursor: "pointer",
                        fontFamily: FONT.family,
                        fontFeatureSettings: FONT.features,
                      }}
                    >
                      <Plus size={11} />
                      WO
                    </button>
                  )}
                </td>
                <td
                  style={{
                    padding: "11px 8px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    color: C.textQuaternary,
                  }}
                >
                  <ChevronRight size={14} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Alerts Tab
// ═══════════════════════════════════════════════════════

function AlertsTab({ alerts }: { alerts: Alert[] }) {
  if (!alerts.length) {
    return (
      <div
        style={{
          padding: "48px 24px",
          textAlign: "center",
          color: C.textQuaternary,
          fontSize: "13px",
        }}
      >
        Keine Alerts vorhanden.
      </div>
    );
  }

  return (
    <div style={{ maxHeight: "480px", overflowY: "auto" }}>
      {alerts.map((alert, i) => {
        const sevCfg = SEVERITY_CONFIG[alert.severity] ?? SEVERITY_CONFIG.low;
        const stsCfg = ALERT_STATUS[alert.status] ?? ALERT_STATUS.open;
        return (
          <div
            key={alert.id}
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "14px",
              padding: "14px 20px",
              borderBottom:
                i < alerts.length - 1 ? `1px solid ${C.borderSubtle}` : "none",
              transition: "background 0.15s ease",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background =
                "rgba(255,255,255,0.02)";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: sevCfg.color,
                marginTop: "6px",
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 510,
                  color: C.textPrimary,
                  marginBottom: "4px",
                }}
              >
                {alert.message}
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  fontSize: "11px",
                  color: C.textQuaternary,
                }}
              >
                <StatusPill {...sevCfg} size='sm' />
                <span
                  style={{
                    color: stsCfg.color,
                    fontWeight: 510,
                  }}
                >
                  {stsCfg.label}
                </span>
                <span style={{ fontVariantNumeric: "tabular-nums" }}>
                  {formatDateTime(alert.timestamp)}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Workorders Tab
// ═══════════════════════════════════════════════════════

function WorkordersTab({ workorders }: { workorders: Workorder[] }) {
  if (!workorders.length) {
    return (
      <div
        style={{
          padding: "48px 24px",
          textAlign: "center",
          color: C.textQuaternary,
          fontSize: "13px",
        }}
      >
        Keine Workorders vorhanden.
      </div>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", minWidth: "650px" }}
      >
        <thead>
          <tr>
            {["Status", "Titel", "Techniker", "Zeitraum", "Priorität"].map(
              (h) => (
                <th
                  key={h}
                  style={{
                    padding: "12px 16px",
                    textAlign: "left",
                    fontSize: "11px",
                    fontWeight: 510,
                    color: C.textQuaternary,
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    background: "rgba(255,255,255,0.01)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {h}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody>
          {workorders.map((wo) => {
            const woSts = WO_STATUS[wo.status] ?? WO_STATUS.scheduled;
            const priCfg =
              SEVERITY_CONFIG[wo.priority] ?? SEVERITY_CONFIG.medium;
            return (
              <tr
                key={wo.id}
                style={{ transition: "background 0.15s ease" }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLElement).style.background =
                    "rgba(255,255,255,0.03)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.background =
                    "transparent";
                }}
              >
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      fontSize: "11px",
                      fontWeight: 510,
                      color: woSts.color,
                    }}
                  >
                    <span
                      style={{
                        width: "6px",
                        height: "6px",
                        borderRadius: "50%",
                        backgroundColor: woSts.color,
                      }}
                    />
                    {woSts.label}
                  </span>
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    fontSize: "13px",
                    fontWeight: 510,
                    color: C.textPrimary,
                    maxWidth: "280px",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {wo.title}
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    fontSize: "13px",
                    color: C.textSecondary,
                    whiteSpace: "nowrap",
                  }}
                >
                  {wo.assignedTechnician.name}
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    fontSize: "12px",
                    color: C.textTertiary,
                    whiteSpace: "nowrap",
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {formatDate(wo.scheduledStart)} —{" "}
                  {formatDate(wo.scheduledEnd)}
                </td>
                <td
                  style={{
                    padding: "11px 16px",
                    borderBottom: `1px solid ${C.borderSubtle}`,
                    whiteSpace: "nowrap",
                  }}
                >
                  <StatusPill {...priCfg} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// Notes Tab
// ═══════════════════════════════════════════════════════

function NotesTab({ notes }: { notes: Note[] }) {
  if (!notes.length) {
    return (
      <div
        style={{
          padding: "48px 24px",
          textAlign: "center",
          color: C.textQuaternary,
          fontSize: "13px",
        }}
      >
        Noch keine Notizen vorhanden.
      </div>
    );
  }

  return (
    <div style={{ maxHeight: "480px", overflowY: "auto" }}>
      {notes.map((note, i) => (
        <div
          key={note.id}
          style={{
            padding: "16px 20px",
            borderBottom:
              i < notes.length - 1 ? `1px solid ${C.borderSubtle}` : "none",
          }}
        >
          <div
            style={{
              fontSize: "13px",
              fontWeight: 400,
              color: C.textSecondary,
              lineHeight: 1.55,
              marginBottom: "8px",
            }}
          >
            {note.text}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "11px",
              color: C.textQuaternary,
            }}
          >
            <span style={{ fontWeight: 510 }}>{note.author.name}</span>
            <span>·</span>
            <span style={{ fontVariantNumeric: "tabular-nums" }}>
              {formatDateTime(note.createdAt)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

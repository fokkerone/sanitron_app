import { useState, useMemo, useCallback } from "react";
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
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import {
  Filters,
  createFilter,
  type Filter,
  type FilterFieldConfig,
} from "@/components/reui/filters";
import {
  Globe,
  MapPin,
  Building2,
  Navigation,
  Activity,
  Search,
} from "lucide-react";
import type {
  DashboardProps,
  TimeRange,
  ChartMetric,
  Turbine,
  TurbineStatus,
  KpiCard as KpiCardType,
  TimeSeriesDataPoint,
} from "@/../product/sections/dashboard/types";

// ═══════════════════════════════════════════════════════
// Design Tokens (from DESIGN.md & design-system.json)
// ═══════════════════════════════════════════════════════

const COLORS = {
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

const CHART_COLORS: Record<ChartMetric, { stroke: string; fill: string }> = {
  energy: { stroke: "#E76E80", fill: "rgba(231,110,128,0.08)" },
  co2: { stroke: "#5e6ad2", fill: "rgba(94,106,210,0.06)" },
  revenue: { stroke: "#10b981", fill: "rgba(16,185,129,0.06)" },
};

const METRIC_LABELS: Record<ChartMetric, string> = {
  energy: "Energie (MWh)",
  co2: "CO₂ (t)",
  revenue: "Revenue (€)",
};

const TIME_RANGES: { value: TimeRange; label: string }[] = [
  { value: "7d", label: "7D" },
  { value: "30d", label: "30D" },
  { value: "90d", label: "90D" },
  { value: "12m", label: "12M" },
  { value: "all", label: "All" },
];

const STATUS_CONFIG: Record<
  TurbineStatus,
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

// ═══════════════════════════════════════════════════════
// Custom Tooltip for the Hero Chart
// ═══════════════════════════════════════════════════════

function ChartTooltip({
  active,
  payload,
  label,
  activeMetrics,
}: {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number; color: string }>;
  label?: string;
  activeMetrics: ChartMetric[];
}) {
  if (!active || !payload?.length) return null;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div
      style={{
        background: "#152738",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: "10px",
        padding: "14px 18px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.5), 0 0px 0px 1px rgba(0,0,0,0.2)",
        fontFamily: 'Inter Variable, "Inter", system-ui, sans-serif',
        fontFeatureSettings: '"cv01", "ss03"',
        minWidth: "180px",
      }}
    >
      <div
        style={{
          fontSize: "11px",
          fontWeight: 510,
          color: COLORS.textTertiary,
          marginBottom: "10px",
          letterSpacing: "0.02em",
          textTransform: "uppercase",
        }}
      >
        {formatDate(label || "")}
      </div>
      {payload
        .filter((p) => activeMetrics.includes(p.dataKey as ChartMetric))
        .map((entry) => (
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
                  color: COLORS.textSecondary,
                }}
              >
                {METRIC_LABELS[entry.dataKey as ChartMetric]}
              </span>
            </div>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 590,
                color: COLORS.textPrimary,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {entry.dataKey === "revenue"
                ? `€${entry.value.toLocaleString("de-DE")}`
                : entry.value.toLocaleString("de-DE")}
            </span>
          </div>
        ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// KPI Sparkline Card
// ═══════════════════════════════════════════════════════

function KpiCardComponent({
  kpi,
  isHero = false,
}: {
  kpi: KpiCardType;
  isHero?: boolean;
}) {
  const sparkData = kpi.sparkline;
  const isPositive = kpi.trend === "up";
  const isNeutral = kpi.trend === "neutral";
  const deltaColor = isNeutral
    ? isHero
      ? "rgba(255,255,255,0.5)"
      : COLORS.textTertiary
    : kpi.id === "active-incidents"
      ? isPositive
        ? COLORS.error
        : COLORS.success
      : isPositive
        ? COLORS.success
        : COLORS.error;

  const sparkColor = isHero
    ? "rgba(255,255,255,0.7)"
    : kpi.id === "active-incidents"
      ? isPositive
        ? COLORS.error
        : COLORS.success
      : isPositive
        ? COLORS.success
        : COLORS.error;

  const formatValue = (value: number, unit: string) => {
    if (unit === "€") return `€${value.toLocaleString("de-DE")}`;
    if (unit === "GWh") return value.toFixed(2);
    if (unit === "t") return value.toLocaleString("de-DE");
    if (unit === "%") return `${value}`;
    if (unit.startsWith("/")) return `${value}`;
    return value.toLocaleString("de-DE");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        background: isHero
          ? "linear-gradient(135deg, #D25E6F 0%, #B64253 100%)"
          : COLORS.surfaceBg,
        border: isHero ? "none" : `1px solid ${COLORS.borderStandard}`,
        borderRadius: "12px",
        padding: isHero ? "24px" : "20px",
        minWidth: 0,
        height: "100%",
        display: "flex",
        flexDirection: "column" as const,
        cursor: "default",
        transition: "background 0.2s ease",
        boxShadow: isHero
          ? "0 8px 32px rgba(210, 94, 111, 0.25), 0 0 0 1px rgba(255,255,255,0.08) inset"
          : "none",
      }}
      whileHover={{
        background: isHero
          ? "linear-gradient(135deg, #D25E6F 0%, #B64253 100%)"
          : COLORS.surfaceBgHover,
      }}
    >
      {/* Label */}
      <div
        style={{
          fontSize: isHero ? "13px" : "12px",
          fontWeight: 510,
          color: isHero ? "rgba(255,255,255,0.7)" : COLORS.textTertiary,
          marginBottom: isHero ? "10px" : "8px",
          letterSpacing: "0.01em",
        }}
      >
        {kpi.label}
      </div>

      {/* Value row */}
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: "8px",
          marginBottom: isHero ? "18px" : "14px",
        }}
      >
        <span
          style={{
            fontFamily: 'Quicksand, "Inter Variable", system-ui, sans-serif',
            fontSize: isHero ? "40px" : "28px",
            fontWeight: 580,
            color: isHero ? "#ffffff" : COLORS.textPrimary,
            lineHeight: 1,
            letterSpacing: isHero ? "-1px" : "-0.5px",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {formatValue(kpi.value, kpi.unit)}
        </span>
        {kpi.unit && (
          <span
            style={{
              fontSize: isHero ? "15px" : "13px",
              fontWeight: 400,
              color: isHero ? "rgba(255,255,255,0.5)" : COLORS.textQuaternary,
            }}
          >
            {kpi.unit}
          </span>
        )}
      </div>

      {/* Sparkline */}
      <div style={{ flex: 1, minHeight: "36px", marginBottom: "10px" }}>
        <ResponsiveContainer width='100%' height='100%'>
          <AreaChart data={sparkData}>
            <defs>
              <linearGradient
                id={`spark-grad-${kpi.id}`}
                x1='0'
                y1='0'
                x2='0'
                y2='1'
              >
                <stop
                  offset='0%'
                  stopColor={sparkColor}
                  stopOpacity={isHero ? 0.35 : 0.2}
                />
                <stop offset='100%' stopColor={sparkColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type='monotone'
              dataKey='value'
              stroke={sparkColor}
              strokeWidth={isHero ? 2 : 1.5}
              fill={`url(#spark-grad-${kpi.id})`}
              dot={false}
              isAnimationActive={true}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Delta */}
      <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
        <span
          style={{
            fontSize: "11px",
            color: isHero ? "rgba(255,255,255,0.85)" : deltaColor,
            fontWeight: 510,
          }}
        >
          {isPositive ? "▲" : isNeutral ? "—" : "▼"}
        </span>
        <span
          style={{
            fontSize: "12px",
            fontWeight: 510,
            color: isHero ? "rgba(255,255,255,0.85)" : deltaColor,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {Math.abs(kpi.delta)}%
        </span>
        <span
          style={{
            fontSize: "11px",
            color: isHero ? "rgba(255,255,255,0.45)" : COLORS.textQuaternary,
            marginLeft: "2px",
          }}
        >
          vs. Vorperiode
        </span>
      </div>
    </motion.div>
  );
}

// ═══════════════════════════════════════════════════════
// Main Dashboard Component
// ═══════════════════════════════════════════════════════

export function Dashboard({
  timeSeries,
  kpis,
  turbines,
  filterOptions,
  selectedTimeRange: initialTimeRange = "90d",
  activeMetrics: initialMetrics = ["energy", "co2", "revenue"],
  onTurbineClick,
  onFilterChange,
  onTimeRangeChange,
  onMetricToggle,
  onSearch,
}: DashboardProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>(initialTimeRange);
  const [activeMetrics, setActiveMetrics] =
    useState<ChartMetric[]>(initialMetrics);
  const [reFilters, setReFilters] = useState<Filter<string>[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);

  // --- reui Filter Field Configuration ---
  const filterFields = useMemo<FilterFieldConfig<string>[]>(
    () => [
      {
        key: "country",
        label: "Land",
        type: "multiselect",
        icon: <Globe size={14} />,
        options: filterOptions.countries.map((c) => ({
          value: c.code,
          label: c.name,
        })),
      },
      {
        key: "region",
        label: "Region",
        type: "multiselect",
        icon: <MapPin size={14} />,
        options: filterOptions.countries.flatMap((c) =>
          c.regions.map((r) => ({
            value: r.id,
            label: r.name,
          })),
        ),
      },
      {
        key: "customer",
        label: "Kunde",
        type: "multiselect",
        icon: <Building2 size={14} />,
        searchable: true,
        options: filterOptions.customers.map((c) => ({
          value: c.id,
          label: c.name,
        })),
      },
      {
        key: "site",
        label: "Standort",
        type: "multiselect",
        icon: <Navigation size={14} />,
        searchable: true,
        options: filterOptions.sites.map((s) => ({
          value: s.id,
          label: s.name,
        })),
      },
      {
        key: "status",
        label: "Status",
        type: "multiselect",
        icon: <Activity size={14} />,
        options: filterOptions.statuses.map((s) => ({
          value: s,
          label: STATUS_CONFIG[s].label,
        })),
      },
    ],
    [filterOptions],
  );

  // --- Derive active filters from reui Filter state ---
  const activeFilterValues = useMemo(() => {
    const result: Record<string, string[]> = {};
    for (const f of reFilters) {
      if (f.values && f.values.length > 0) {
        result[f.field] = f.values;
      }
    }
    return result;
  }, [reFilters]);

  // --- Time Range Filter ---
  const filteredTimeSeries = useMemo(() => {
    const rangeMap: Record<TimeRange, number> = {
      "7d": 7,
      "30d": 30,
      "90d": 90,
      "12m": 365,
      all: timeSeries.length,
    };
    const days = rangeMap[timeRange];
    return timeSeries.slice(-days);
  }, [timeSeries, timeRange]);

  // --- Filter Turbines ---
  const filteredTurbines = useMemo(() => {
    return turbines.filter((t) => {
      if (
        activeFilterValues.country?.length &&
        !activeFilterValues.country.includes(t.countryCode)
      )
        return false;
      if (activeFilterValues.region?.length) {
        const regionNames = filterOptions.countries
          .flatMap((c) => c.regions)
          .filter((r) => activeFilterValues.region.includes(r.id))
          .map((r) => r.name);
        if (!regionNames.includes(t.regionName)) return false;
      }
      if (activeFilterValues.customer?.length) {
        const custNames = filterOptions.customers
          .filter((c) => activeFilterValues.customer.includes(c.id))
          .map((c) => c.name);
        if (!custNames.includes(t.customerName)) return false;
      }
      if (activeFilterValues.site?.length) {
        const siteNames = filterOptions.sites
          .filter((s) => activeFilterValues.site.includes(s.id))
          .map((s) => s.name);
        if (!siteNames.includes(t.siteName)) return false;
      }
      if (
        activeFilterValues.status?.length &&
        !activeFilterValues.status.includes(t.status)
      )
        return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          t.name.toLowerCase().includes(q) ||
          t.siteName.toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [turbines, activeFilterValues, searchQuery, filterOptions]);

  // --- Hero Number (latest energy total) ---
  const heroValue = useMemo(() => {
    if (!filteredTimeSeries.length) return 0;
    const last30 = filteredTimeSeries.slice(-30);
    return last30.reduce((sum, d) => sum + d.energy, 0);
  }, [filteredTimeSeries]);

  // --- Metric Toggle ---
  const handleMetricToggle = useCallback(
    (metric: ChartMetric) => {
      setActiveMetrics((prev) => {
        if (prev.length === 1 && prev.includes(metric)) return prev;
        return prev.includes(metric)
          ? prev.filter((m) => m !== metric)
          : [...prev, metric];
      });
      onMetricToggle?.(metric);
    },
    [onMetricToggle],
  );

  const handleTimeRangeChange = useCallback(
    (range: TimeRange) => {
      setTimeRange(range);
      onTimeRangeChange?.(range);
    },
    [onTimeRangeChange],
  );

  const handleFiltersChange = useCallback(
    (newFilters: Filter<string>[]) => {
      setReFilters(newFilters);
      const derived: Record<string, string[]> = {};
      for (const f of newFilters) {
        if (f.values?.length) derived[f.field] = f.values;
      }
      onFilterChange?.({
        countryCode: derived.country?.[0],
        status: derived.status?.[0] as TurbineStatus | undefined,
      });
    },
    [onFilterChange],
  );

  const handleSearch = useCallback(
    (q: string) => {
      setSearchQuery(q);
      onSearch?.(q);
    },
    [onSearch],
  );

  // --- Table Columns ---
  const columns = useMemo<ColumnDef<Turbine>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Turbine",
        size: 150,
        cell: ({ row }) => (
          <span style={{ fontWeight: 510, color: COLORS.textPrimary }}>
            {row.original.name}
          </span>
        ),
      },
      {
        accessorKey: "siteName",
        header: "Standort",
        size: 220,
      },
      {
        accessorKey: "countryName",
        header: "Land",
        size: 120,
        cell: ({ row }) => (
          <span>
            {row.original.countryCode === "DE"
              ? "🇩🇪"
              : row.original.countryCode === "AT"
                ? "🇦🇹"
                : row.original.countryCode === "CH"
                  ? "🇨🇭"
                  : row.original.countryCode === "NL"
                    ? "🇳🇱"
                    : row.original.countryCode === "FR"
                      ? "🇫🇷"
                      : "🇸🇪"}{" "}
            {row.original.countryName}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        size: 100,
        cell: ({ row }) => {
          const cfg = STATUS_CONFIG[row.original.status];
          return (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "3px 10px",
                borderRadius: "9999px",
                fontSize: "11px",
                fontWeight: 510,
                color: cfg.color,
                background: cfg.bg,
              }}
            >
              <span
                style={{
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  backgroundColor: cfg.color,
                }}
              />
              {cfg.label}
            </span>
          );
        },
      },
      {
        accessorKey: "currentPowerKw",
        header: "Leistung",
        size: 100,
        cell: ({ row }) => (
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {row.original.currentPowerKw.toFixed(1)} kW
          </span>
        ),
      },
      {
        accessorKey: "dailyProductionKwh",
        header: "Tagesproduktion",
        size: 130,
        cell: ({ row }) => (
          <span style={{ fontVariantNumeric: "tabular-nums" }}>
            {row.original.dailyProductionKwh.toFixed(1)} kWh
          </span>
        ),
      },
      {
        accessorKey: "openIncidents",
        header: "Incidents",
        size: 90,
        cell: ({ row }) => {
          const count = row.original.openIncidents;
          return (
            <span
              style={{
                fontVariantNumeric: "tabular-nums",
                color: count > 0 ? COLORS.error : COLORS.textQuaternary,
                fontWeight: count > 0 ? 590 : 400,
              }}
            >
              {count}
            </span>
          );
        },
      },
      {
        accessorKey: "efficiency",
        header: "Effizienz",
        size: 100,
        cell: ({ row }) => {
          const eff = row.original.efficiency;
          const color =
            eff >= 80
              ? COLORS.success
              : eff >= 60
                ? COLORS.warning
                : eff > 0
                  ? COLORS.error
                  : COLORS.textQuaternary;
          return (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {/* mini bar */}
              <div
                style={{
                  width: "40px",
                  height: "4px",
                  borderRadius: "2px",
                  background: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${eff}%`,
                    height: "100%",
                    borderRadius: "2px",
                    background: color,
                  }}
                />
              </div>
              <span
                style={{
                  fontVariantNumeric: "tabular-nums",
                  color,
                  fontSize: "12px",
                  fontWeight: 510,
                }}
              >
                {eff}%
              </span>
            </div>
          );
        },
      },
      {
        accessorKey: "lastMaintenance",
        header: "Letzte Wartung",
        size: 120,
        cell: ({ row }) => (
          <span
            style={{
              color: COLORS.textTertiary,
              fontSize: "12px",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {new Date(row.original.lastMaintenance).toLocaleDateString("de-DE")}
          </span>
        ),
      },
    ],
    [],
  );

  const table = useReactTable({
    data: filteredTurbines,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 20 } },
  });

  // ── Format X-Axis tick ──
  const formatXTick = (date: string) => {
    const d = new Date(date);
    if (timeRange === "7d")
      return d.toLocaleDateString("de-DE", { weekday: "short" });
    if (timeRange === "30d")
      return d.toLocaleDateString("de-DE", {
        day: "2-digit",
        month: "short",
      });
    return d.toLocaleDateString("de-DE", { day: "2-digit", month: "short" });
  };

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        fontFamily: 'Inter Variable, "Inter", system-ui, sans-serif',
        fontFeatureSettings: '"cv01", "ss03"',
        color: COLORS.textSecondary,
      }}
    >
      {/* ═══════════════ HERO SECTION: Chart Header ═══════════════ */}
      <div style={{ padding: "24px 24px 0 24px" }}>
        {/* Top row: Title + Time Range + Metric toggles */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "16px",
            marginBottom: "8px",
          }}
        >
          {/* Left: Hero metric */}
          <div>
            <div
              style={{
                fontSize: "12px",
                fontWeight: 510,
                color: COLORS.textTertiary,
                letterSpacing: "0.04em",
                textTransform: "uppercase",
                marginBottom: "8px",
              }}
            >
              Gesamtproduktion (
              {timeRange === "7d"
                ? "7 Tage"
                : timeRange === "30d"
                  ? "30 Tage"
                  : timeRange === "90d"
                    ? "90 Tage"
                    : timeRange === "12m"
                      ? "12 Monate"
                      : "Gesamt"}
              )
            </div>
            <motion.div
              key={heroValue}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              style={{
                fontFamily:
                  'Quicksand, "Inter Variable", system-ui, sans-serif',
                fontSize: "clamp(36px, 5vw, 64px)",
                fontWeight: 580,
                color: COLORS.textPrimary,
                lineHeight: 1,
                letterSpacing: "-1.4px",
              }}
            >
              {heroValue.toLocaleString("de-DE", { maximumFractionDigits: 0 })}
              <span
                style={{
                  fontSize: "clamp(16px, 2vw, 24px)",
                  fontWeight: 400,
                  color: COLORS.textQuaternary,
                  marginLeft: "8px",
                  letterSpacing: "normal",
                }}
              >
                MWh
              </span>
            </motion.div>
          </div>

          {/* Right: Controls */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-end",
              gap: "10px",
            }}
          >
            {/* Time Range Pills */}
            <div
              style={{
                display: "flex",
                gap: "2px",
                background: "rgba(255,255,255,0.03)",
                borderRadius: "10px",
                padding: "3px",
                border: `1px solid ${COLORS.borderSubtle}`,
              }}
            >
              {TIME_RANGES.map((tr) => (
                <button
                  key={tr.value}
                  onClick={() => handleTimeRangeChange(tr.value)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "8px",
                    fontSize: "12px",
                    fontWeight: 510,
                    border: "none",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    fontFamily:
                      'Inter Variable, "Inter", system-ui, sans-serif',
                    fontFeatureSettings: '"cv01", "ss03"',
                    background:
                      timeRange === tr.value
                        ? "rgba(255,255,255,0.08)"
                        : "transparent",
                    color:
                      timeRange === tr.value
                        ? COLORS.textPrimary
                        : COLORS.textQuaternary,
                  }}
                >
                  {tr.label}
                </button>
              ))}
            </div>

            {/* Metric Toggles */}
            <div style={{ display: "flex", gap: "6px" }}>
              {(["energy", "co2", "revenue"] as ChartMetric[]).map((metric) => {
                const isActive = activeMetrics.includes(metric);
                return (
                  <button
                    key={metric}
                    onClick={() => handleMetricToggle(metric)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "5px 12px",
                      borderRadius: "9999px",
                      fontSize: "11px",
                      fontWeight: 510,
                      border: `1px solid ${isActive ? CHART_COLORS[metric].stroke + "40" : COLORS.borderSubtle}`,
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                      fontFamily:
                        'Inter Variable, "Inter", system-ui, sans-serif',
                      fontFeatureSettings: '"cv01", "ss03"',
                      background: isActive
                        ? CHART_COLORS[metric].fill
                        : "transparent",
                      color: isActive
                        ? CHART_COLORS[metric].stroke
                        : COLORS.textQuaternary,
                      opacity: isActive ? 1 : 0.6,
                    }}
                  >
                    <span
                      style={{
                        width: "7px",
                        height: "7px",
                        borderRadius: "50%",
                        background: CHART_COLORS[metric].stroke,
                        opacity: isActive ? 1 : 0.3,
                      }}
                    />
                    {METRIC_LABELS[metric]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ═══════════════ HERO CHART (~60vh, no box, full width) ═══════════════ */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        style={{
          width: "100%",
          height: "clamp(340px, 55vh, 700px)",
          position: "relative",
        }}
      >
        {/* Subtle grid glow at bottom */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: "5%",
            right: "5%",
            height: "1px",
            background: `linear-gradient(90deg, transparent, ${COLORS.borderStandard}, transparent)`,
          }}
        />

        <ResponsiveContainer width='100%' height='100%'>
          <AreaChart
            data={filteredTimeSeries}
            margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
          >
            <defs>
              {(["energy", "co2", "revenue"] as ChartMetric[]).map((metric) => (
                <linearGradient
                  key={metric}
                  id={`hero-grad-${metric}`}
                  x1='0'
                  y1='0'
                  x2='0'
                  y2='1'
                >
                  <stop
                    offset='0%'
                    stopColor={CHART_COLORS[metric].stroke}
                    stopOpacity={0.15}
                  />
                  <stop
                    offset='60%'
                    stopColor={CHART_COLORS[metric].stroke}
                    stopOpacity={0.04}
                  />
                  <stop
                    offset='100%'
                    stopColor={CHART_COLORS[metric].stroke}
                    stopOpacity={0}
                  />
                </linearGradient>
              ))}
            </defs>

            <XAxis
              dataKey='date'
              tickFormatter={formatXTick}
              tick={{
                fontSize: 11,
                fontWeight: 400,
                fill: COLORS.textQuaternary,
              }}
              axisLine={false}
              tickLine={false}
              interval='preserveStartEnd'
              minTickGap={60}
            />
            <YAxis
              tick={{
                fontSize: 11,
                fontWeight: 400,
                fill: COLORS.textQuaternary,
              }}
              axisLine={false}
              tickLine={false}
              width={50}
              tickFormatter={(v) =>
                v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v
              }
            />

            {/* Subtle horizontal reference lines */}
            {[200, 400, 600, 800, 1000].map((v) => (
              <ReferenceLine
                key={v}
                y={v}
                stroke='rgba(255,255,255,0.03)'
                strokeWidth={1}
              />
            ))}

            <Tooltip
              content={(props: any) => (
                <ChartTooltip
                  active={props.active}
                  payload={props.payload}
                  label={props.label}
                  activeMetrics={activeMetrics}
                />
              )}
              cursor={{
                stroke: "rgba(255,255,255,0.15)",
                strokeWidth: 1,
                strokeDasharray: "4 3",
              }}
            />

            {activeMetrics.includes("revenue") && (
              <Area
                key='revenue'
                type='monotone'
                dataKey='revenue'
                stroke={CHART_COLORS.revenue.stroke}
                strokeWidth={2}
                fill='url(#hero-grad-revenue)'
                dot={false}
                activeDot={{
                  r: 4,
                  fill: CHART_COLORS.revenue.stroke,
                  stroke: "#0A1219",
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={1400}
                animationEasing='ease-out'
              />
            )}
            {activeMetrics.includes("co2") && (
              <Area
                key='co2'
                type='monotone'
                dataKey='co2'
                stroke={CHART_COLORS.co2.stroke}
                strokeWidth={2}
                fill='url(#hero-grad-co2)'
                dot={false}
                activeDot={{
                  r: 4,
                  fill: CHART_COLORS.co2.stroke,
                  stroke: "#0A1219",
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={1200}
                animationEasing='ease-out'
              />
            )}
            {activeMetrics.includes("energy") && (
              <Area
                key='energy'
                type='monotone'
                dataKey='energy'
                stroke={CHART_COLORS.energy.stroke}
                strokeWidth={2.5}
                fill='url(#hero-grad-energy)'
                dot={false}
                activeDot={{
                  r: 5,
                  fill: CHART_COLORS.energy.stroke,
                  stroke: "#0A1219",
                  strokeWidth: 2,
                }}
                isAnimationActive={true}
                animationDuration={1000}
                animationEasing='ease-out'
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* ═══════════════ KPI CARDS ═══════════════ */}
      <div style={{ padding: "28px 24px" }}>
        <div
          style={{
            display: "flex",
            gap: "12px",
            overflowX: "auto",
            paddingBottom: "4px",
            scrollSnapType: "x mandatory",
            alignItems: "stretch",
          }}
        >
          {kpis.slice(0, 4).map((kpi, i) => (
            <motion.div
              key={kpi.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.05 * i,
                ease: [0.25, 0.46, 0.45, 0.94],
              }}
              style={{
                scrollSnapAlign: "start",
                flex: i === 0 ? "1.6 1 280px" : "1 1 200px",
                minWidth: 0,
              }}
            >
              <KpiCardComponent kpi={kpi} isHero={i === 0} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* ═══════════════ FILTER BAR + DATA TABLE ═══════════════ */}
      <div style={{ padding: "0 24px 40px 24px" }}>
        {/* Section header */}
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            justifyContent: "space-between",
            marginBottom: "16px",
          }}
        >
          <div>
            <h2
              style={{
                fontFamily:
                  'Quicksand, "Inter Variable", system-ui, sans-serif',
                fontSize: "20px",
                fontWeight: 590,
                color: COLORS.textPrimary,
                letterSpacing: "-0.24px",
                margin: 0,
              }}
            >
              Turbinen
            </h2>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 400,
                color: COLORS.textTertiary,
              }}
            >
              {filteredTurbines.length} von {turbines.length} Anlagen
            </span>
          </div>
        </div>

        {/* reui Filters + Search */}
        <div
          className='sanitron-theme'
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap",
            marginBottom: "16px",
          }}
        >
          {/* Search input */}
          <div style={{ position: "relative", flex: "0 1 220px" }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: COLORS.textQuaternary,
              }}
            />
            <input
              type='text'
              placeholder='Turbine suchen...'
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: `1px solid ${COLORS.borderStandard}`,
                borderRadius: "8px",
                padding: "7px 12px 7px 32px",
                fontSize: "13px",
                fontWeight: 510,
                color: COLORS.textSecondary,
                outline: "none",
                width: "100%",
                fontFamily: 'Inter Variable, "Inter", system-ui, sans-serif',
                fontFeatureSettings: '"cv01", "ss03"',
              }}
            />
          </div>
          {/* reui Filter Bar */}
          <div style={{ flex: "1 1 auto" }}>
            <Filters
              filters={reFilters}
              fields={filterFields}
              onChange={handleFiltersChange}
              size='sm'
              i18n={{
                addFilter: "Filter hinzufügen",
                searchFields: "Filter suchen...",
                noFieldsFound: "Keine Filter gefunden",
                noResultsFound: "Keine Ergebnisse",
                select: "Auswählen",
                true: "Ja",
                false: "Nein",
                operators: {
                  is: "ist",
                  is_not: "ist nicht",
                  is_any_of: "ist einer von",
                  is_none_of: "ist keiner von",
                  contains: "enthält",
                  does_not_contain: "enthält nicht",
                  starts_with: "beginnt mit",
                  ends_with: "endet mit",
                  is_empty: "ist leer",
                  is_not_empty: "ist nicht leer",
                  is_true: "ist wahr",
                  is_false: "ist falsch",
                },
              }}
            />
          </div>
        </div>

        {/* Table */}
        <div
          style={{
            border: `1px solid ${COLORS.borderStandard}`,
            borderRadius: "12px",
            overflow: "hidden",
            background: COLORS.surfaceBg,
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "900px",
              }}
            >
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        onClick={header.column.getToggleSortingHandler()}
                        style={{
                          padding: "12px 16px",
                          textAlign: "left",
                          fontSize: "11px",
                          fontWeight: 510,
                          color: COLORS.textQuaternary,
                          letterSpacing: "0.04em",
                          textTransform: "uppercase",
                          borderBottom: `1px solid ${COLORS.borderSubtle}`,
                          cursor: header.column.getCanSort()
                            ? "pointer"
                            : "default",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          background: "rgba(255,255,255,0.01)",
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          {header.column.getIsSorted() === "asc" ? (
                            <span style={{ opacity: 0.6 }}>↑</span>
                          ) : header.column.getIsSorted() === "desc" ? (
                            <span style={{ opacity: 0.6 }}>↓</span>
                          ) : null}
                        </span>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => onTurbineClick?.(row.original.id)}
                    style={{
                      cursor: "pointer",
                      transition: "background 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      (e.currentTarget as HTMLElement).style.background =
                        "rgba(255,255,255,0.03)";
                    }}
                    onMouseLeave={(e) => {
                      (e.currentTarget as HTMLElement).style.background =
                        "transparent";
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td
                        key={cell.id}
                        style={{
                          padding: "11px 16px",
                          fontSize: "13px",
                          fontWeight: 400,
                          color: COLORS.textSecondary,
                          borderBottom: `1px solid ${COLORS.borderSubtle}`,
                          whiteSpace: "nowrap",
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 16px",
              borderTop: `1px solid ${COLORS.borderSubtle}`,
              background: "rgba(255,255,255,0.01)",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                color: COLORS.textQuaternary,
                fontWeight: 400,
              }}
            >
              Seite {table.getState().pagination.pageIndex + 1} von{" "}
              {table.getPageCount()}
            </span>
            <div style={{ display: "flex", gap: "4px" }}>
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                style={{
                  padding: "5px 12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: 510,
                  border: `1px solid ${COLORS.borderStandard}`,
                  background: "rgba(255,255,255,0.03)",
                  color: table.getCanPreviousPage()
                    ? COLORS.textSecondary
                    : COLORS.textQuaternary,
                  cursor: table.getCanPreviousPage()
                    ? "pointer"
                    : "not-allowed",
                  fontFamily: 'Inter Variable, "Inter", system-ui, sans-serif',
                  fontFeatureSettings: '"cv01", "ss03"',
                  opacity: table.getCanPreviousPage() ? 1 : 0.4,
                }}
              >
                Zurück
              </button>
              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                style={{
                  padding: "5px 12px",
                  borderRadius: "6px",
                  fontSize: "12px",
                  fontWeight: 510,
                  border: `1px solid ${COLORS.borderStandard}`,
                  background: "rgba(255,255,255,0.03)",
                  color: table.getCanNextPage()
                    ? COLORS.textSecondary
                    : COLORS.textQuaternary,
                  cursor: table.getCanNextPage() ? "pointer" : "not-allowed",
                  fontFamily: 'Inter Variable, "Inter", system-ui, sans-serif',
                  fontFeatureSettings: '"cv01", "ss03"',
                  opacity: table.getCanNextPage() ? 1 : 0.4,
                }}
              >
                Weiter
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useMemo, useCallback } from "react";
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
  type Filter,
  type FilterFieldConfig,
} from "@/components/reui/filters";
import {
  Search,
  Plus,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Clock,
  User,
  MapPin,
  Activity,
  Flame,
  ArrowUpDown,
} from "lucide-react";
import type {
  WorkorderListProps,
  Workorder,
  WorkorderStatus,
  WorkorderPriority,
} from "@/../product/sections/workorders/types";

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

// Status + Priority config (spec.md)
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

// ═══════════════════════════════════════════════════════
// WorkorderList Component
// ═══════════════════════════════════════════════════════

export function WorkorderList({
  workorders,
  filterOptions,
  onWorkorderClick,
  onCreate,
  onSearch,
}: WorkorderListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [reFilters, setReFilters] = useState<Filter<string>[]>([]);

  const handleSearch = useCallback(
    (q: string) => {
      setSearchQuery(q);
      onSearch?.(q);
    },
    [onSearch],
  );

  // --- reui Filter Field Configuration ---
  const filterFields = useMemo<FilterFieldConfig<string>[]>(
    () => [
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
      {
        key: "priority",
        label: "Priorität",
        type: "multiselect",
        icon: <Flame size={14} />,
        options: filterOptions.priorities.map((p) => ({
          value: p,
          label: PRIORITY_CONFIG[p].label,
        })),
      },
      {
        key: "technician",
        label: "Techniker",
        type: "multiselect",
        icon: <User size={14} />,
        searchable: true,
        options: filterOptions.technicians.map((t) => ({
          value: t.id,
          label: t.name,
        })),
      },
      {
        key: "turbine",
        label: "Turbine / Standort",
        type: "multiselect",
        icon: <MapPin size={14} />,
        searchable: true,
        options: filterOptions.turbines.map((t) => ({
          value: t.id,
          label: `${t.name} — ${t.siteName}`,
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

  const filteredWorkorders = useMemo(() => {
    return workorders.filter((wo) => {
      if (
        activeFilterValues.status?.length &&
        !activeFilterValues.status.includes(wo.status)
      )
        return false;
      if (
        activeFilterValues.priority?.length &&
        !activeFilterValues.priority.includes(wo.priority)
      )
        return false;
      if (activeFilterValues.technician?.length) {
        const hasMatch = wo.assignees.some((a) =>
          activeFilterValues.technician.includes(a.id),
        );
        if (!hasMatch) return false;
      }
      if (
        activeFilterValues.turbine?.length &&
        !activeFilterValues.turbine.includes(wo.turbineId)
      )
        return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          wo.title.toLowerCase().includes(q) ||
          wo.turbineName.toLowerCase().includes(q) ||
          wo.siteName.toLowerCase().includes(q) ||
          wo.assignees.some((a) => a.name.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [workorders, activeFilterValues, searchQuery]);

  const columns = useMemo<ColumnDef<Workorder>[]>(
    () => [
      {
        accessorKey: "priority",
        header: "",
        size: 6,
        cell: ({ row }) => {
          const cfg = PRIORITY_CONFIG[row.original.priority];
          return (
            <div
              style={{
                width: "4px",
                height: "28px",
                borderRadius: "2px",
                background: cfg.color,
                opacity: 0.8,
              }}
            />
          );
        },
      },
      {
        accessorKey: "title",
        header: "Auftrag",
        size: 320,
        cell: ({ row }) => (
          <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <span
              style={{
                fontWeight: 510,
                color: C.textPrimary,
                fontSize: "13px",
              }}
            >
              {row.original.title}
            </span>
            <span style={{ fontSize: "11px", color: C.textQuaternary }}>
              {row.original.id}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        size: 120,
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
        accessorKey: "turbineName",
        header: "Turbine",
        size: 160,
        cell: ({ row }) => (
          <div style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
            <span
              style={{
                fontSize: "13px",
                fontWeight: 510,
                color: C.textSecondary,
              }}
            >
              {row.original.turbineName}
            </span>
            <span style={{ fontSize: "11px", color: C.textQuaternary }}>
              {row.original.siteName}
            </span>
          </div>
        ),
      },
      {
        id: "assignees",
        header: "Techniker",
        size: 160,
        cell: ({ row }) => (
          <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
            <div style={{ display: "flex", marginRight: "4px" }}>
              {row.original.assignees.slice(0, 3).map((a, i) => (
                <img
                  key={a.id}
                  src={a.avatarUrl}
                  alt={a.name}
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "50%",
                    border: "2px solid #0A1219",
                    marginLeft: i > 0 ? "-6px" : 0,
                    objectFit: "cover",
                  }}
                />
              ))}
            </div>
            <span style={{ fontSize: "12px", color: C.textTertiary }}>
              {row.original.assignees.length === 1
                ? row.original.assignees[0].name
                : `${row.original.assignees.length} Techniker`}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "scheduledStart",
        header: "Zeitraum",
        size: 160,
        cell: ({ row }) => {
          const start = new Date(row.original.scheduledStart);
          const end = new Date(row.original.scheduledEnd);
          const fmt = (d: Date) =>
            d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
          return (
            <span
              style={{
                fontSize: "12px",
                fontVariantNumeric: "tabular-nums",
                color: C.textTertiary,
              }}
            >
              {fmt(start)} – {fmt(end)}
            </span>
          );
        },
      },
      {
        id: "hours",
        header: "Stunden",
        size: 100,
        cell: ({ row }) => {
          const { plannedHours, actualHours } = row.original;
          const pct =
            plannedHours > 0
              ? Math.min((actualHours / plannedHours) * 100, 100)
              : 0;
          const overBudget = actualHours > plannedHours;
          return (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <div
                style={{
                  width: "36px",
                  height: "4px",
                  borderRadius: "2px",
                  background: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: "100%",
                    borderRadius: "2px",
                    background: overBudget ? "#ef4444" : "#22c55e",
                  }}
                />
              </div>
              <span
                style={{
                  fontSize: "12px",
                  fontVariantNumeric: "tabular-nums",
                  color: overBudget ? "#ef4444" : C.textTertiary,
                  fontWeight: overBudget ? 510 : 400,
                }}
              >
                {actualHours}/{plannedHours}h
              </span>
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "",
        size: 48,
        cell: ({ row }) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onWorkorderClick?.(row.original.id);
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              border: `1px solid ${C.borderSubtle}`,
              background: "transparent",
              color: C.textQuaternary,
              cursor: "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.06)";
              e.currentTarget.style.color = C.textSecondary;
              e.currentTarget.style.borderColor = C.borderStandard;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = C.textQuaternary;
              e.currentTarget.style.borderColor = C.borderSubtle;
            }}
            title='Details anzeigen'
          >
            <ChevronRight size={14} />
          </button>
        ),
      },
    ],
    [onWorkorderClick],
  );

  const table = useReactTable({
    data: filteredWorkorders,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 25 } },
  });

  return (
    <div
      style={{
        width: "100%",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textSecondary,
      }}
    >
      {/* Filters + Search + Create */}
      <div style={{ padding: "20px 24px 0 24px" }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <Filters
              filters={reFilters}
              fields={filterFields}
              onChange={setReFilters}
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
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{ position: "relative", width: "240px" }}>
              <Search
                size={14}
                style={{
                  position: "absolute",
                  left: "10px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: C.textQuaternary,
                }}
              />
              <input
                type='text'
                placeholder='Workorder suchen...'
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                style={{
                  background: "rgba(255,255,255,0.03)",
                  border: `1px solid ${C.borderStandard}`,
                  borderRadius: "8px",
                  padding: "7px 12px 7px 32px",
                  fontSize: "13px",
                  fontWeight: 510,
                  color: C.textSecondary,
                  outline: "none",
                  width: "100%",
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
                }}
              />
            </div>
            <button
              onClick={() => onCreate?.()}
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
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#828fff";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = C.brand;
              }}
            >
              <Plus size={14} />
              Neue Workorder
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={{ padding: "16px 24px 40px 24px" }}>
        <div style={{ marginBottom: "12px" }}>
          <span
            style={{ fontSize: "13px", fontWeight: 400, color: C.textTertiary }}
          >
            {filteredWorkorders.length} von {workorders.length} Aufträgen
          </span>
        </div>

        <div
          style={{
            border: `1px solid ${C.borderStandard}`,
            borderRadius: "12px",
            overflow: "hidden",
            background: C.surfaceBg,
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "1000px",
              }}
            >
              <thead>
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        onClick={
                          header.column.getCanSort()
                            ? header.column.getToggleSortingHandler()
                            : undefined
                        }
                        style={{
                          padding: "12px 16px",
                          textAlign: "left",
                          fontSize: "11px",
                          fontWeight: 510,
                          color: C.textQuaternary,
                          letterSpacing: "0.04em",
                          textTransform: "uppercase",
                          borderBottom: `1px solid ${C.borderSubtle}`,
                          cursor: header.column.getCanSort()
                            ? "pointer"
                            : "default",
                          userSelect: "none",
                          whiteSpace: "nowrap",
                          background: "rgba(255,255,255,0.01)",
                          width: header.getSize()
                            ? `${header.getSize()}px`
                            : undefined,
                        }}
                      >
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          {header.isPlaceholder
                            ? null
                            : flexRender(
                                header.column.columnDef.header,
                                header.getContext(),
                              )}
                          {header.column.getIsSorted() === "asc" && (
                            <ArrowUpDown size={10} style={{ opacity: 0.6 }} />
                          )}
                          {header.column.getIsSorted() === "desc" && (
                            <ArrowUpDown
                              size={10}
                              style={{ opacity: 0.6, transform: "scaleY(-1)" }}
                            />
                          )}
                        </span>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody>
                {table.getRowModel().rows.map((row, i) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15, delay: i * 0.02 }}
                    onClick={() => onWorkorderClick?.(row.original.id)}
                    style={{
                      cursor: "pointer",
                      borderBottom: `1px solid ${C.borderSubtle}`,
                      transition: "background 0.12s ease",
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
                          padding: "10px 16px",
                          fontSize: "13px",
                          verticalAlign: "middle",
                        }}
                      >
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        {table.getPageCount() > 1 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: "16px",
              fontSize: "13px",
              color: C.textTertiary,
            }}
          >
            <span>
              Seite {table.getState().pagination.pageIndex + 1} von{" "}
              {table.getPageCount()}
            </span>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: `1px solid ${C.borderStandard}`,
                  background: "rgba(255,255,255,0.03)",
                  color: table.getCanPreviousPage()
                    ? C.textSecondary
                    : C.textQuaternary,
                  fontSize: "12px",
                  fontWeight: 510,
                  cursor: table.getCanPreviousPage()
                    ? "pointer"
                    : "not-allowed",
                  opacity: table.getCanPreviousPage() ? 1 : 0.5,
                  fontFamily: FONT.family,
                }}
              >
                <ChevronLeft size={12} /> Zurück
              </button>
              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "6px 12px",
                  borderRadius: "8px",
                  border: `1px solid ${C.borderStandard}`,
                  background: "rgba(255,255,255,0.03)",
                  color: table.getCanNextPage()
                    ? C.textSecondary
                    : C.textQuaternary,
                  fontSize: "12px",
                  fontWeight: 510,
                  cursor: table.getCanNextPage() ? "pointer" : "not-allowed",
                  opacity: table.getCanNextPage() ? 1 : 0.5,
                  fontFamily: FONT.family,
                }}
              >
                Weiter <ChevronRight size={12} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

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
  Globe,
  MapPin,
  Building2,
  Navigation,
  Activity,
  ChevronRight,
} from "lucide-react";
import type {
  TurbineListProps,
  Turbine,
  TurbineStatus,
} from "@/../product/sections/turbine-detail/types";

// ═══════════════════════════════════════════════════════
// Design Tokens
// ═══════════════════════════════════════════════════════

const C = {
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  accent: "#E76E80",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  surfaceBg: "rgba(255,255,255,0.02)",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
};

const STATUS_CONFIG: Record<
  TurbineStatus,
  { color: string; bg: string; label: string }
> = {
  online: { color: "#10b981", bg: "rgba(16,185,129,0.12)", label: "Online" },
  offline: { color: "#62666d", bg: "rgba(255,255,255,0.04)", label: "Offline" },
  error: { color: "#ef4444", bg: "rgba(239,68,68,0.12)", label: "Error" },
  warning: { color: "#f59e0b", bg: "rgba(245,158,11,0.12)", label: "Warning" },
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

// ═══════════════════════════════════════════════════════
// TurbineList Component
// ═══════════════════════════════════════════════════════

export function TurbineList({
  turbines,
  filterOptions,
  onTurbineClick,
  onSearch,
}: TurbineListProps) {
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
          t.customerName.toLowerCase().includes(q) ||
          t.regionName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [turbines, activeFilterValues, searchQuery, filterOptions]);

  const columns = useMemo<ColumnDef<Turbine>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Turbine",
        size: 140,
        cell: ({ row }) => (
          <span style={{ fontWeight: 510, color: C.textPrimary }}>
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
        cell: ({ row }) => {
          const flags: Record<string, string> = {
            DE: "🇩🇪",
            AT: "🇦🇹",
            CH: "🇨🇭",
            NL: "🇳🇱",
            FR: "🇫🇷",
            SE: "🇸🇪",
          };
          return (
            <span>
              {flags[row.original.countryCode] ?? ""} {row.original.countryName}
            </span>
          );
        },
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
                color: count > 0 ? C.error : C.textQuaternary,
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
              ? C.success
              : eff >= 60
                ? C.warning
                : eff > 0
                  ? C.error
                  : C.textQuaternary;
          return (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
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
        id: "actions",
        header: "",
        size: 48,
        cell: ({ row }) => (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTurbineClick?.(row.original.id);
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
    [onTurbineClick],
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
    initialState: { pagination: { pageSize: 25 } },
  });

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
      <div style={{ padding: "24px 24px 0 24px" }}>
        {/* Page header */}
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
            Turbinen
          </h1>
          <p
            style={{
              fontSize: "14px",
              fontWeight: 400,
              color: C.textTertiary,
              margin: 0,
            }}
          >
            {turbines.length} Mikro-Wasserkraftanlagen im Netzwerk
          </p>
        </motion.div>
      </div>

      {/* Filters + Search */}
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
          <div
            style={{
              position: "relative",
              width: "280px",
              flexShrink: 0,
            }}
          >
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
              placeholder='Turbine, Standort oder Kunde suchen...'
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
        </div>
      </div>

      {/* Table */}
      <div style={{ padding: "16px 24px 40px 24px" }}>
        {/* Count */}
        <div style={{ marginBottom: "12px" }}>
          <span
            style={{
              fontSize: "13px",
              fontWeight: 400,
              color: C.textTertiary,
            }}
          >
            {filteredTurbines.length} von {turbines.length} Anlagen
          </span>
        </div>

        {/* Table */}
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
                          color: C.textSecondary,
                          borderBottom: `1px solid ${C.borderSubtle}`,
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
              borderTop: `1px solid ${C.borderSubtle}`,
              background: "rgba(255,255,255,0.01)",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                color: C.textQuaternary,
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
                  border: `1px solid ${C.borderStandard}`,
                  background: "rgba(255,255,255,0.03)",
                  color: table.getCanPreviousPage()
                    ? C.textSecondary
                    : C.textQuaternary,
                  cursor: table.getCanPreviousPage()
                    ? "pointer"
                    : "not-allowed",
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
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
                  border: `1px solid ${C.borderStandard}`,
                  background: "rgba(255,255,255,0.03)",
                  color: table.getCanNextPage()
                    ? C.textSecondary
                    : C.textQuaternary,
                  cursor: table.getCanNextPage() ? "pointer" : "not-allowed",
                  fontFamily: FONT.family,
                  fontFeatureSettings: FONT.features,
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

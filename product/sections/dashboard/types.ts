// =============================================================================
// UI Data Shapes — Dashboard Section
// =============================================================================

export type TurbineStatus = "online" | "offline" | "error" | "warning";

export type TimeRange = "7d" | "30d" | "90d" | "12m" | "all";

export type ChartMetric = "energy" | "co2" | "revenue";

// --- Filter Entities ---

export interface Country {
  code: string;
  name: string;
  regions: Region[];
}

export interface Region {
  id: string;
  name: string;
  countryCode: string;
}

export interface Customer {
  id: string;
  name: string;
  countryCode: string;
}

export interface Site {
  id: string;
  name: string;
  customerId: string;
  regionId: string;
  countryCode: string;
  address: string;
}

// --- Chart Data ---

export interface TimeSeriesDataPoint {
  date: string;
  energy: number;
  co2: number;
  revenue: number;
}

// --- KPI Data ---

export interface KpiSparklinePoint {
  date: string;
  value: number;
}

export interface KpiCard {
  id: string;
  label: string;
  value: number;
  unit: string;
  delta: number;
  trend: "up" | "down" | "neutral";
  sparkline: KpiSparklinePoint[];
}

// --- Turbine Table Row ---

export interface Turbine {
  id: string;
  name: string;
  siteId: string;
  siteName: string;
  regionName: string;
  countryCode: string;
  countryName: string;
  customerName: string;
  status: TurbineStatus;
  currentPowerKw: number;
  dailyProductionKwh: number;
  openIncidents: number;
  lastMaintenance: string;
  efficiency: number;
}

// --- Filter Options ---

export interface FilterOptions {
  countries: Country[];
  customers: Customer[];
  sites: Site[];
  statuses: TurbineStatus[];
}

// --- Active Filters ---

export interface ActiveFilters {
  countryCode?: string;
  regionId?: string;
  customerId?: string;
  siteId?: string;
  status?: TurbineStatus;
  dateRange?: { from: string; to: string };
  search?: string;
}

// =============================================================================
// Component Props
// =============================================================================

export interface DashboardProps {
  /** 90-day time series for the hero line chart (energy, co2, revenue per day) */
  timeSeries: TimeSeriesDataPoint[];
  /** 7 KPI cards with sparklines and deltas */
  kpis: KpiCard[];
  /** All turbines for the data table (~400 records) */
  turbines: Turbine[];
  /** Available filter options (countries, customers, sites, statuses) */
  filterOptions: FilterOptions;
  /** Currently selected time range tab */
  selectedTimeRange?: TimeRange;
  /** Currently active chart metric toggles */
  activeMetrics?: ChartMetric[];
  /** Called when user clicks a turbine row to navigate to detail */
  onTurbineClick?: (turbineId: string) => void;
  /** Called when filters change */
  onFilterChange?: (filters: ActiveFilters) => void;
  /** Called when user selects a different time range tab */
  onTimeRangeChange?: (range: TimeRange) => void;
  /** Called when user toggles a chart metric line on/off */
  onMetricToggle?: (metric: ChartMetric) => void;
  /** Called when user searches in the turbine table */
  onSearch?: (query: string) => void;
}

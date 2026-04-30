// =============================================================================
// UI Data Shapes — Turbine Detail Section
// =============================================================================
// The turbine list (400 entries) is imported from the Dashboard section.
// This file defines the detail-specific types for a single turbine view.

import type { Turbine, TurbineStatus, FilterOptions } from "../dashboard/types";

export type { Turbine, TurbineStatus, FilterOptions };

// --- Incident ---

export type IncidentType =
  | "blockage"
  | "odor"
  | "power_drop"
  | "vibration"
  | "sensor_fault"
  | "overtemp"
  | "comm_loss"
  | "low_flow"
  | "bearing_wear"
  | "control_error";

export type IncidentSeverity = "critical" | "high" | "medium" | "low";

export type IncidentStatus = "open" | "in_progress" | "resolved" | "closed";

export interface Incident {
  id: string;
  turbineId: string;
  type: IncidentType;
  title: string;
  description: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  createdAt: string;
  resolvedAt: string | null;
  reportedBy: string;
}

// --- Alert ---

export type AlertSeverity = "critical" | "high" | "medium" | "low";

export type AlertStatus = "open" | "acknowledged" | "resolved";

export interface Alert {
  id: string;
  turbineId: string;
  severity: AlertSeverity;
  message: string;
  status: AlertStatus;
  timestamp: string;
}

// --- Workorder ---

export type WorkorderStatus =
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface AssignedTechnician {
  id: string;
  name: string;
}

export interface Workorder {
  id: string;
  turbineId: string;
  incidentId: string;
  title: string;
  description: string;
  status: WorkorderStatus;
  priority: IncidentSeverity;
  assignedTechnician: AssignedTechnician;
  scheduledStart: string;
  scheduledEnd: string;
  materials: string[];
  createdAt: string;
}

// --- Note ---

export interface NoteAuthor {
  id: string;
  name: string;
}

export interface Note {
  id: string;
  turbineId: string;
  text: string;
  author: NoteAuthor;
  createdAt: string;
}

// --- Production Time Series ---

export interface ProductionDataPoint {
  date: string;
  productionKwh: number;
  efficiencyPercent: number;
  avgFlowLps: number;
}

// --- Stammdaten (Master Data) ---

export interface TurbineStammdaten {
  model: string;
  serialNumber: string;
  installedAt: string;
  nominalPowerKw: number;
  nominalFlowLps: number;
  firmwareVersion: string;
  lastServiceDate: string;
  warrantyExpires: string;
  latitude: number;
  longitude: number;
}

// --- KPIs ---

export interface TurbineKpis {
  productionKwh30d: number;
  productionDelta: number;
  uptimeDays30d: number;
  uptimePercent: number;
  avgEfficiency: number;
  co2SavedKg30d: number;
  totalProductionKwh: number;
  totalCo2SavedKg: number;
}

// --- Turbine Detail (combined) ---

export interface TurbineDetail {
  turbineId: string;
  stammdaten: TurbineStammdaten;
  kpis: TurbineKpis;
  productionTimeSeries: ProductionDataPoint[];
  incidents: Incident[];
  alerts: Alert[];
  workorders: Workorder[];
  notes: Note[];
}

// --- Time Range for Graph ---

export type DetailTimeRange = "day" | "week" | "month" | "year";

// =============================================================================
// Component Props
// =============================================================================

export interface TurbineListProps {
  /** All 400 turbines for the data table (imported from Dashboard) */
  turbines: Turbine[];
  /** Filter options (countries, customers, sites, statuses) from Dashboard */
  filterOptions: FilterOptions;
  /** Called when user clicks a turbine row to navigate to detail */
  onTurbineClick?: (turbineId: string) => void;
  /** Called when user searches/filters the table */
  onSearch?: (query: string) => void;
}

export interface TurbineDetailProps {
  /** The turbine summary from the list */
  turbine: Turbine;
  /** Full detail data for this turbine */
  detail: TurbineDetail;
  /** Currently selected time range for the production graph */
  selectedTimeRange?: DetailTimeRange;
  /** Called when user changes the graph time range */
  onTimeRangeChange?: (range: DetailTimeRange) => void;
  /** Called when user clicks an incident to view details */
  onIncidentClick?: (incidentId: string) => void;
  /** Called when user wants to create a workorder from an incident */
  onCreateWorkorder?: (incidentId: string) => void;
  /** Called when user toggles turbine active/inactive */
  onToggleActive?: (turbineId: string, active: boolean) => void;
  /** Called when user adds a note/comment */
  onAddNote?: (turbineId: string, text: string) => void;
  /** Called when user navigates to the edit page */
  onEditStammdaten?: (turbineId: string) => void;
  /** Called when user navigates back to the list */
  onBack?: () => void;
}

export interface IncidentDetailProps {
  /** The incident to display */
  incident: Incident;
  /** The turbine this incident belongs to */
  turbine: Turbine;
  /** Linked workorder if one exists */
  workorder?: Workorder;
  /** Called when user wants to create a workorder from this incident */
  onCreateWorkorder?: (incidentId: string) => void;
  /** Called when user navigates back */
  onBack?: () => void;
}

export interface TurbineEditProps {
  /** The turbine summary */
  turbine: Turbine;
  /** Current master data */
  stammdaten: TurbineStammdaten;
  /** Called when user saves changes */
  onSave?: (turbineId: string, data: Partial<TurbineStammdaten>) => void;
  /** Called when user cancels editing */
  onCancel?: () => void;
}

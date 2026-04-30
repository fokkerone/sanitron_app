// =============================================================================
// UI Data Shapes — Alerts Section
// =============================================================================

export type AlertSeverity = "critical" | "warning" | "info";

export type AlertStatus = "open" | "acknowledged" | "resolved" | "muted";

export type AlertType =
  | "blockage"
  | "performance_drop"
  | "system_failure"
  | "sensor_fault"
  | "maintenance_due"
  | "flow_anomaly";

export interface Alert {
  id: string;
  title: string;
  description: string;
  type: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  turbineId: string;
  turbineName: string;
  siteName: string;
  createdAt: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  workorderId: string | null;
}

export interface AlertFilterOption {
  value: string;
  label: string;
  count?: number;
}

export interface AlertFilterOptions {
  severities: AlertFilterOption[];
  statuses: AlertFilterOption[];
  types: AlertFilterOption[];
  turbines: AlertFilterOption[];
  timeRanges: AlertFilterOption[];
}

// =============================================================================
// Component Props
// =============================================================================

export interface AlertFeedProps {
  /** The list of alerts to display, sorted chronologically (newest first) */
  alerts: Alert[];
  /** Filter options for the filter bar */
  filterOptions: AlertFilterOptions;
  /** Called when user acknowledges an alert */
  onAcknowledge?: (id: string) => void;
  /** Called when user resolves an alert */
  onResolve?: (id: string) => void;
  /** Called when user mutes an alert type */
  onMute?: (id: string) => void;
  /** Called when user wants to create a workorder from an alert */
  onCreateWorkorder?: (id: string) => void;
  /** Called when user clicks the linked turbine */
  onTurbineClick?: (turbineId: string) => void;
  /** Called when user clicks a linked workorder */
  onWorkorderClick?: (workorderId: string) => void;
}

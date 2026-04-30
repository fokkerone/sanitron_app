// =============================================================================
// UI Data Shapes — Workorders Section
// =============================================================================

export type WorkorderStatus =
  | "open"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "cancelled";

export type WorkorderPriority = "critical" | "high" | "medium" | "low";

export interface Technician {
  id: string;
  name: string;
  initials: string;
  avatarUrl: string;
  role: string;
  specialization: string;
  email: string;
}

export interface TechnicianRef {
  id: string;
  name: string;
  initials: string;
  avatarUrl: string;
}

export interface Material {
  id: string;
  name: string;
  articleNo: string;
  quantity: number;
  unit: string;
}

export interface WorkorderComment {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  createdAt: string;
}

export interface Workorder {
  id: string;
  title: string;
  description: string;
  status: WorkorderStatus;
  priority: WorkorderPriority;
  turbineId: string;
  turbineName: string;
  siteName: string;
  incidentId: string | null;
  assignees: TechnicianRef[];
  scheduledStart: string;
  scheduledEnd: string;
  actualStart: string | null;
  actualEnd: string | null;
  plannedHours: number;
  actualHours: number;
  materials: Material[];
  comments: WorkorderComment[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkorderFilterOptions {
  statuses: WorkorderStatus[];
  priorities: WorkorderPriority[];
  technicians: { id: string; name: string }[];
  turbines: { id: string; name: string; siteName: string }[];
}

// =============================================================================
// Component Props
// =============================================================================

/** Props for the Workorder list view (DataGrid with filters) */
export interface WorkorderListProps {
  workorders: Workorder[];
  filterOptions: WorkorderFilterOptions;
  /** Called when user clicks a workorder row */
  onWorkorderClick?: (id: string) => void;
  /** Called when user clicks "Neue Workorder" */
  onCreate?: () => void;
  /** Called when search query changes */
  onSearch?: (query: string) => void;
}

/** Props for the Gantt chart view */
export interface WorkorderGanttProps {
  workorders: Workorder[];
  filterOptions: WorkorderFilterOptions;
  /** Called when user clicks a workorder bar in the Gantt */
  onWorkorderClick?: (id: string) => void;
}

/** Props for the Kanban board view */
export interface WorkorderKanbanProps {
  workorders: Workorder[];
  /** Called when user clicks a workorder card */
  onWorkorderClick?: (id: string) => void;
  /** Called when user clicks "Neue Workorder" */
  onCreate?: () => void;
}

/** Props for the Workorder detail view */
export interface WorkorderDetailProps {
  workorder: Workorder;
  /** Called when user clicks "Bearbeiten" */
  onEdit?: (id: string) => void;
  /** Called when user clicks the linked turbine */
  onTurbineClick?: (turbineId: string) => void;
  /** Called when user clicks the linked incident */
  onIncidentClick?: (incidentId: string) => void;
  /** Called when user adds a comment */
  onAddComment?: (workorderId: string, text: string) => void;
  /** Called when user clicks back */
  onBack?: () => void;
}

/** Props for the Workorder create/edit form */
export interface WorkorderFormProps {
  /** Existing workorder for edit mode, undefined for create mode */
  workorder?: Workorder;
  /** Available technicians for assignment */
  technicians: Technician[];
  /** Available turbines for selection */
  turbines: { id: string; name: string; siteName: string }[];
  /** Called on form submit */
  onSave?: (data: WorkorderFormData) => void;
  /** Called when user cancels */
  onCancel?: () => void;
}

export interface WorkorderFormData {
  title: string;
  description: string;
  status: WorkorderStatus;
  priority: WorkorderPriority;
  turbineId: string;
  assigneeIds: string[];
  scheduledStart: string;
  scheduledEnd: string;
  materials: Omit<Material, "id">[];
}

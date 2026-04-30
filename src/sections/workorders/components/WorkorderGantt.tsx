import { useMemo } from "react";
import {
  GanttProvider,
  GanttSidebar,
  GanttSidebarHeader,
  GanttSidebarItem,
  GanttSidebarGroup,
  GanttTimeline,
  GanttHeader,
  GanttColumns,
  GanttFeatureList,
  GanttFeatureListGroup,
  GanttFeatureItem,
  GanttToday,
  GanttMarker,
  type GanttFeature,
  type GanttStatus,
  type GanttMarkerProps,
} from "@/components/kibo-ui/gantt";
import { formatDistance } from "date-fns";
import { de } from "date-fns/locale";
import type {
  WorkorderGanttProps,
  Workorder,
  WorkorderStatus,
  WorkorderPriority,
} from "@/../product/sections/workorders/types";

// ═══════════════════════════════════════════════════════
// Design Tokens
// ═══════════════════════════════════════════════════════

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

const STATUS_COLORS: Record<WorkorderStatus, { color: string; label: string }> =
  {
    open: { color: "#3b82f6", label: "Offen" },
    scheduled: { color: "#6366f1", label: "Geplant" },
    in_progress: { color: "#22c55e", label: "In Arbeit" },
    completed: { color: "#10b981", label: "Erledigt" },
    cancelled: { color: "#62666d", label: "Abgebrochen" },
  };

const PRIORITY_COLORS: Record<WorkorderPriority, string> = {
  critical: "#ef4444",
  high: "#f97316",
  medium: "#eab308",
  low: "#62666d",
};

// Map workorders to Gantt features
function toGanttFeatures(workorders: Workorder[]): GanttFeature[] {
  return workorders
    .filter((wo) => wo.status !== "cancelled")
    .map((wo) => ({
      id: wo.id,
      name: wo.title,
      startAt: new Date(wo.scheduledStart),
      endAt: new Date(wo.scheduledEnd),
      status: {
        id: wo.status,
        name: STATUS_COLORS[wo.status].label,
        color: STATUS_COLORS[wo.status].color,
      } satisfies GanttStatus,
    }));
}

// Deadline markers for critical/high workorders that aren't completed
function toGanttMarkers(workorders: Workorder[]): GanttMarkerProps[] {
  return workorders
    .filter(
      (wo) =>
        (wo.priority === "critical" || wo.priority === "high") &&
        wo.status !== "completed" &&
        wo.status !== "cancelled",
    )
    .map((wo) => ({
      id: `marker-${wo.id}`,
      date: new Date(wo.scheduledEnd),
      label: `${wo.title.slice(0, 30)}…`,
    }));
}

// ═══════════════════════════════════════════════════════
// WorkorderGantt Component
// ═══════════════════════════════════════════════════════

export function WorkorderGantt({
  workorders,
  filterOptions,
  onWorkorderClick,
}: WorkorderGanttProps) {
  const features = useMemo(() => toGanttFeatures(workorders), [workorders]);
  const markers = useMemo(() => toGanttMarkers(workorders), [workorders]);

  return (
    <div
      style={{
        width: "100%",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
      }}
    >
      <div style={{ padding: "0 24px 24px 24px" }}>
        {/* Legend */}
        <div
          style={{
            display: "flex",
            gap: "16px",
            marginBottom: "16px",
            flexWrap: "wrap",
          }}
        >
          {Object.entries(STATUS_COLORS)
            .filter(([key]) => key !== "cancelled")
            .map(([key, { color, label }]) => (
              <div
                key={key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  fontSize: "12px",
                  color: "#8a8f98",
                  fontWeight: 510,
                }}
              >
                <span
                  style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "2px",
                    background: color,
                  }}
                />
                {label}
              </div>
            ))}
        </div>

        <div
          style={{
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "12px",
            overflow: "hidden",
            height: "calc(100vh - 260px)",
            minHeight: "400px",
          }}
        >
          <GanttProvider range='monthly' zoom={100}>
            <GanttSidebar>
              <GanttSidebarHeader />
              <GanttSidebarGroup name='Workorders'>
                {features.map((feature) => {
                  const wo = workorders.find((w) => w.id === feature.id);
                  return (
                    <GanttSidebarItem key={feature.id} feature={feature}>
                      <button
                        onClick={() => onWorkorderClick?.(feature.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                          background: "none",
                          border: "none",
                          cursor: "pointer",
                          padding: 0,
                          width: "100%",
                          textAlign: "left",
                        }}
                      >
                        {wo && wo.assignees.length > 0 && (
                          <img
                            src={wo.assignees[0].avatarUrl}
                            alt={wo.assignees[0].name}
                            style={{
                              width: "20px",
                              height: "20px",
                              borderRadius: "50%",
                              objectFit: "cover",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span
                          style={{
                            fontSize: "12px",
                            fontWeight: 510,
                            color: "#d0d6e0",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {feature.name}
                        </span>
                      </button>
                    </GanttSidebarItem>
                  );
                })}
              </GanttSidebarGroup>
            </GanttSidebar>
            <GanttTimeline>
              <GanttHeader />
              <GanttColumns />
              <GanttFeatureList>
                <GanttFeatureListGroup>
                  {features.map((feature) => {
                    const wo = workorders.find((w) => w.id === feature.id);
                    const priorityColor = wo
                      ? PRIORITY_COLORS[wo.priority]
                      : "#62666d";

                    return (
                      <GanttFeatureItem key={feature.id} {...feature}>
                        <button
                          onClick={() => onWorkorderClick?.(feature.id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            width: "100%",
                            height: "100%",
                            background: "none",
                            border: "none",
                            cursor: "pointer",
                            padding: "0 8px",
                            overflow: "hidden",
                          }}
                        >
                          <span
                            style={{
                              width: "4px",
                              height: "14px",
                              borderRadius: "1px",
                              background: priorityColor,
                              flexShrink: 0,
                            }}
                          />
                          {wo && wo.assignees.length > 0 && (
                            <img
                              src={wo.assignees[0].avatarUrl}
                              alt={wo.assignees[0].name}
                              style={{
                                width: "18px",
                                height: "18px",
                                borderRadius: "50%",
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                          )}
                          <span
                            style={{
                              flex: 1,
                              fontSize: "11px",
                              fontWeight: 510,
                              color: "#f7f8f8",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {feature.name}
                          </span>
                        </button>
                      </GanttFeatureItem>
                    );
                  })}
                </GanttFeatureListGroup>
              </GanttFeatureList>
              {markers.map((marker) => (
                <GanttMarker key={marker.id} {...marker} />
              ))}
              <GanttToday />
            </GanttTimeline>
          </GanttProvider>
        </div>
      </div>
    </div>
  );
}

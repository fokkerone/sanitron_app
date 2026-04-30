import { useSearchParams } from "react-router-dom";
import data from "@/../product/sections/workorders/data.json";
import { WorkorderDetail } from "./components/WorkorderDetail";

const nav = (path: string) => {
  if (window.__CLICKDUMMY_NAVIGATE__) {
    window.__CLICKDUMMY_NAVIGATE__(path);
  } else {
    (window.top ?? window).location.href = path;
  }
};

export default function WorkorderDetailPreview() {
  const [searchParams] = useSearchParams();
  const workorderId = searchParams.get("workorderId");

  // Fallback to first workorder if no ID provided (e.g. opened directly from Design OS)
  const workorder = workorderId
    ? (data.workorders as any[]).find((w) => w.id === workorderId)
    : (data.workorders as any[])[0];

  if (!workorder) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "60vh",
          color: "#8a8f98",
          fontSize: "14px",
          fontFamily: "Inter Variable, system-ui, sans-serif",
        }}
      >
        Workorder nicht gefunden. Wähle eine Workorder aus der Liste.
      </div>
    );
  }

  return (
    <WorkorderDetail
      workorder={workorder}
      onEdit={(id) =>
        nav(
          `/sections/workorders/screen-designs/WorkorderFormPreview?workorderId=${id}`,
        )
      }
      onTurbineClick={(turbineId) =>
        nav(
          `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${turbineId}`,
        )
      }
      onIncidentClick={(incidentId) =>
        console.log("Navigate to incident:", incidentId)
      }
      onAddComment={(woId, text) =>
        console.log("Add comment to", woId, ":", text)
      }
      onBack={() =>
        nav("/sections/workorders/screen-designs/WorkorderListPreview")
      }
    />
  );
}

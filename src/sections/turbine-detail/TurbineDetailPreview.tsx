import { useSearchParams, useNavigate } from "react-router-dom";
import dashboardData from "@/../product/sections/dashboard/data.json";
import detailData from "@/../product/sections/turbine-detail/data.json";
import { TurbineDetailView } from "./components/TurbineDetailView";
import type { TurbineDetail } from "@/../product/sections/turbine-detail/types";

const allDetails = detailData.turbineDetails as unknown as TurbineDetail[];

export default function TurbineDetailPreview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const turbineId = searchParams.get("turbineId") ?? allDetails[0].turbineId;

  const turbineDetail =
    allDetails.find((d) => d.turbineId === turbineId) ?? allDetails[0];
  const turbine = dashboardData.turbines.find(
    (t) => t.id === turbineDetail.turbineId,
  )!;

  const nav = (path: string) => {
    if (window.__CLICKDUMMY_NAVIGATE__) {
      window.__CLICKDUMMY_NAVIGATE__(path);
    } else {
      (window.top ?? window).location.href = path;
    }
  };

  return (
    <TurbineDetailView
      turbine={turbine as any}
      detail={turbineDetail}
      selectedTimeRange='month'
      onTimeRangeChange={(r) => console.log("Time range:", r)}
      onIncidentClick={(id) =>
        nav(
          `/sections/turbine-detail/screen-designs/IncidentDetailPreview?turbineId=${turbineDetail.turbineId}&incidentId=${id}`,
        )
      }
      onCreateWorkorder={(id) => console.log("Create workorder for:", id)}
      onToggleActive={(id, active) =>
        console.log("Toggle turbine:", id, active)
      }
      onAddNote={(id, text) => console.log("Add note:", id, text)}
      onEditStammdaten={(id) =>
        nav(
          `/sections/turbine-detail/screen-designs/TurbineEditPreview?turbineId=${id}`,
        )
      }
      onBack={() =>
        nav(`/sections/turbine-detail/screen-designs/TurbineListPreview`)
      }
    />
  );
}

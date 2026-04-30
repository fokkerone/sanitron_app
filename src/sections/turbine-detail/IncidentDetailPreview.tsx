import { useSearchParams, useNavigate } from "react-router-dom";
import dashboardData from "@/../product/sections/dashboard/data.json";
import detailData from "@/../product/sections/turbine-detail/data.json";
import { IncidentDetail } from "./components/IncidentDetail";
import type {
  TurbineDetail,
  Incident,
  Workorder,
} from "@/../product/sections/turbine-detail/types";

const allDetails = detailData.turbineDetails as unknown as TurbineDetail[];

export default function IncidentDetailPreview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const turbineId = searchParams.get("turbineId") ?? allDetails[0].turbineId;
  const incidentId = searchParams.get("incidentId");

  const turbineDetail =
    allDetails.find((d) => d.turbineId === turbineId) ?? allDetails[0];
  const turbine = dashboardData.turbines.find(
    (t) => t.id === turbineDetail.turbineId,
  )!;

  // Find requested incident, or fall back to one with a linked workorder
  const incident = incidentId
    ? (turbineDetail.incidents.find((i) => i.id === incidentId) ??
      turbineDetail.incidents[0])
    : (turbineDetail.incidents.find((inc: Incident) =>
        turbineDetail.workorders.some(
          (wo: Workorder) => wo.incidentId === inc.id,
        ),
      ) ?? turbineDetail.incidents[0]);

  const workorder = turbineDetail.workorders.find(
    (wo: Workorder) => wo.incidentId === incident.id,
  );

  const nav = (path: string) => {
    (window.top ?? window).location.href = path;
  };

  return (
    <IncidentDetail
      incident={incident as Incident}
      turbine={turbine as any}
      workorder={workorder as Workorder | undefined}
      onCreateWorkorder={(id) => console.log("Create workorder for:", id)}
      onBack={() =>
        nav(
          `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${turbineDetail.turbineId}`,
        )
      }
    />
  );
}

import { useSearchParams, useNavigate } from "react-router-dom";
import dashboardData from "@/../product/sections/dashboard/data.json";
import detailData from "@/../product/sections/turbine-detail/data.json";
import { TurbineEdit } from "./components/TurbineEdit";
import type { TurbineDetail } from "@/../product/sections/turbine-detail/types";

const allDetails = detailData.turbineDetails as unknown as TurbineDetail[];

export default function TurbineEditPreview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const turbineId = searchParams.get("turbineId") ?? allDetails[0].turbineId;

  const turbineDetail =
    allDetails.find((d) => d.turbineId === turbineId) ?? allDetails[0];
  const turbine = dashboardData.turbines.find(
    (t) => t.id === turbineDetail.turbineId,
  )!;

  const nav = (path: string) => {
    (window.top ?? window).location.href = path;
  };

  return (
    <TurbineEdit
      turbine={turbine as any}
      stammdaten={turbineDetail.stammdaten}
      onSave={(id, data) => {
        console.log("Save stammdaten:", id, data);
        nav(
          `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${turbineDetail.turbineId}`,
        );
      }}
      onCancel={() =>
        nav(
          `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${turbineDetail.turbineId}`,
        )
      }
    />
  );
}

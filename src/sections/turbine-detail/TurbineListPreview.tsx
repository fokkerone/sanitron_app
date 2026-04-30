import { useNavigate } from "react-router-dom";
import dashboardData from "@/../product/sections/dashboard/data.json";
import { TurbineList } from "./components/TurbineList";

export default function TurbineListPreview() {
  const navigate = useNavigate();

  return (
    <TurbineList
      turbines={dashboardData.turbines as any}
      filterOptions={dashboardData.filterOptions as any}
      onTurbineClick={(id) =>
        ((window.top ?? window).location.href =
          `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${id}`)
      }
      onSearch={(q) => console.log("Search:", q)}
    />
  );
}

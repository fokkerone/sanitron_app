import dashboardData from "@/../product/sections/dashboard/data.json";
import { TurbineList } from "./components/TurbineList";

export default function TurbineListPreview() {
  return (
    <TurbineList
      turbines={dashboardData.turbines as any}
      filterOptions={dashboardData.filterOptions as any}
      onTurbineClick={(id) => {
        const path = `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${id}`;
        if (window.__CLICKDUMMY_NAVIGATE__) {
          window.__CLICKDUMMY_NAVIGATE__(path);
        } else {
          (window.top ?? window).location.href = path;
        }
      }}
      onSearch={(q) => console.log("Search:", q)}
    />
  );
}

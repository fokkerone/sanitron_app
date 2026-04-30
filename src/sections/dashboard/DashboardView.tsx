import data from "@/../product/sections/dashboard/data.json";
import { Dashboard } from "./components/Dashboard";

export default function DashboardPreview() {
  return (
    <Dashboard
      timeSeries={data.timeSeries}
      kpis={data.kpis as any}
      turbines={data.turbines as any}
      filterOptions={data.filterOptions as any}
      selectedTimeRange='90d'
      activeMetrics={["energy", "co2", "revenue"]}
      onTurbineClick={(id) => {
        const path = `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${id}`;
        if (window.__CLICKDUMMY_NAVIGATE__) {
          window.__CLICKDUMMY_NAVIGATE__(path);
        } else {
          console.log("Navigate to turbine:", id);
        }
      }}
      onFilterChange={(filters) => console.log("Filters changed:", filters)}
      onTimeRangeChange={(range) => console.log("Time range:", range)}
      onMetricToggle={(metric) => console.log("Toggle metric:", metric)}
      onSearch={(query) => console.log("Search:", query)}
    />
  );
}

import data from "@/../product/sections/alerts/data.json";
import { AlertFeed } from "./components/AlertFeed";

const nav = (path: string) => {
  if (window.__CLICKDUMMY_NAVIGATE__) {
    window.__CLICKDUMMY_NAVIGATE__(path);
  } else {
    (window.top ?? window).location.href = path;
  }
};

export default function AlertFeedPreview() {
  return (
    <AlertFeed
      alerts={data.alerts as any[]}
      filterOptions={data.filterOptions as any}
      onAcknowledge={(id) => console.log("Acknowledge alert:", id)}
      onResolve={(id) => console.log("Resolve alert:", id)}
      onMute={(id) => console.log("Mute alert:", id)}
      onCreateWorkorder={(id) =>
        nav(
          `/sections/workorders/screen-designs/WorkorderFormPreview?fromAlertId=${id}`,
        )
      }
      onTurbineClick={(turbineId) =>
        nav(
          `/sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=${turbineId}`,
        )
      }
      onWorkorderClick={(workorderId) =>
        nav(
          `/sections/workorders/screen-designs/WorkorderDetailPreview?workorderId=${workorderId}`,
        )
      }
    />
  );
}

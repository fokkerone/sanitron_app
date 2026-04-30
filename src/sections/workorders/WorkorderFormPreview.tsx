import { useSearchParams } from "react-router-dom";
import data from "@/../product/sections/workorders/data.json";
import { WorkorderForm } from "./components/WorkorderForm";

const nav = (path: string) => {
  if (window.__CLICKDUMMY_NAVIGATE__) {
    window.__CLICKDUMMY_NAVIGATE__(path);
  } else {
    (window.top ?? window).location.href = path;
  }
};

export default function WorkorderFormPreview() {
  const [searchParams] = useSearchParams();
  const workorderId = searchParams.get("workorderId");

  const workorder = workorderId
    ? (data.workorders as any[]).find((w) => w.id === workorderId)
    : undefined;

  return (
    <WorkorderForm
      workorder={workorder}
      technicians={data.technicians as any}
      turbines={data.filterOptions.turbines}
      onSave={(formData) => {
        console.log("Save workorder:", formData);
        nav("/sections/workorders/screen-designs/WorkorderListPreview");
      }}
      onCancel={() => {
        if (workorderId) {
          nav(
            `/sections/workorders/screen-designs/WorkorderDetailPreview?workorderId=${workorderId}`,
          );
        } else {
          nav("/sections/workorders/screen-designs/WorkorderListPreview");
        }
      }}
    />
  );
}

import data from "@/../product/sections/workorders/data.json";
import { WorkorderGantt } from "./components/WorkorderGantt";
import {
  WorkorderTabNav,
  type WorkorderTab,
} from "./components/WorkorderTabNav";

const nav = (path: string) => {
  if (window.__CLICKDUMMY_NAVIGATE__) {
    window.__CLICKDUMMY_NAVIGATE__(path);
  } else {
    (window.top ?? window).location.href = path;
  }
};

const TAB_PREVIEW_MAP: Record<WorkorderTab, string> = {
  list: "WorkorderListPreview",
  gantt: "WorkorderGanttPreview",
  kanban: "WorkorderKanbanPreview",
};

export default function WorkorderGanttPreview() {
  return (
    <div>
      <WorkorderTabNav
        active='gantt'
        onTabChange={(tab) =>
          nav(`/sections/workorders/screen-designs/${TAB_PREVIEW_MAP[tab]}`)
        }
        totalCount={data.workorders.length}
      />
      <WorkorderGantt
        workorders={data.workorders as any}
        filterOptions={data.filterOptions as any}
        onWorkorderClick={(id) =>
          nav(
            `/sections/workorders/screen-designs/WorkorderDetailPreview?workorderId=${id}`,
          )
        }
      />
    </div>
  );
}

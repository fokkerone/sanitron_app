import data from "@/../product/sections/workorders/data.json";
import { WorkorderKanban } from "./components/WorkorderKanban";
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

export default function WorkorderKanbanPreview() {
  return (
    <div>
      <WorkorderTabNav
        active='kanban'
        onTabChange={(tab) =>
          nav(`/sections/workorders/screen-designs/${TAB_PREVIEW_MAP[tab]}`)
        }
        totalCount={data.workorders.length}
      />
      <WorkorderKanban
        workorders={data.workorders as any}
        onWorkorderClick={(id) =>
          nav(
            `/sections/workorders/screen-designs/WorkorderDetailPreview?workorderId=${id}`,
          )
        }
        onCreate={() =>
          nav("/sections/workorders/screen-designs/WorkorderFormPreview")
        }
      />
    </div>
  );
}

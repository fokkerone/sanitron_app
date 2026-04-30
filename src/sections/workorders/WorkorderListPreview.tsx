import data from "@/../product/sections/workorders/data.json";
import { WorkorderList } from "./components/WorkorderList";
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

export default function WorkorderListPreview() {
  return (
    <div>
      <WorkorderTabNav
        active='list'
        onTabChange={(tab) =>
          nav(`/sections/workorders/screen-designs/${TAB_PREVIEW_MAP[tab]}`)
        }
        totalCount={data.workorders.length}
      />
      <WorkorderList
        workorders={data.workorders as any}
        filterOptions={data.filterOptions as any}
        onWorkorderClick={(id) =>
          nav(
            `/sections/workorders/screen-designs/WorkorderDetailPreview?workorderId=${id}`,
          )
        }
        onCreate={() =>
          nav("/sections/workorders/screen-designs/WorkorderFormPreview")
        }
        onSearch={(q) => console.log("Search:", q)}
      />
    </div>
  );
}

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { GaugeIcon } from "@/components/ui/gauge";
import { ZapIcon } from "@/components/ui/zap";
import { ClipboardCheckIcon } from "@/components/ui/clipboard-check";
import { BellIcon } from "@/components/ui/bell";
import { ActivityIcon } from "@/components/ui/activity";
import { DropletIcon } from "@/components/ui/droplet";
import { DollarSignIcon } from "@/components/ui/dollar-sign";
import { BadgeAlertIcon } from "@/components/ui/badge-alert";
import { TrendingUpIcon } from "@/components/ui/trending-up";
import { TrendingDownIcon } from "@/components/ui/trending-down";
import { AppShell } from "./components/AppShell";

const sections = [
  { label: "Dashboard", href: "/dashboard", icon: <GaugeIcon size={19} /> },
  { label: "Turbines", href: "/turbines", icon: <ZapIcon size={19} /> },
  { label: "Workorders", href: "/workorders", icon: <ClipboardCheckIcon size={19} /> },
  { label: "Alerts", href: "/alerts", icon: <BellIcon size={19} /> },
];

const user = {
  name: "Alex Morgan",
  role: "Plant Operator",
  avatarUrl: undefined,
};

// Mini sparkline SVG — lightweight visual like dash.jpg KPI cards
function Sparkline({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const w = 80;
  const h = 28;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * w},${h - ((v - min) / range) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      {/* Glow */}
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.15"
      />
    </svg>
  );
}

export default function ShellPreview() {
  const [activeHref, setActiveHref] = useState("/dashboard");

  const navigationItems = sections.map((s) => ({
    ...s,
    isActive: s.href === activeHref,
  }));

  const activeSection = sections.find((s) => s.href === activeHref);

  const breadcrumb = (
    <div className="flex items-center gap-1.5">
      <span
        className="cursor-pointer transition-colors duration-100 hover:text-[#d0d6e0]!"
        style={{ color: "#62666d" }}
        onClick={() => setActiveHref("/dashboard")}
      >
        Sanitron
      </span>
      <ChevronRight size={11} style={{ color: "#62666d" }} />
      <span style={{ color: "#8a8f98" }}>{activeSection?.label}</span>
    </div>
  );

  return (
    <AppShell
      navigationItems={navigationItems}
      user={user}
      onNavigate={(href) => {
        setActiveHref(href);
        console.log("Navigate to:", href);
      }}
      onLogout={() => console.log("Logout")}
      breadcrumb={breadcrumb}
      pageTitle={activeSection?.label}
    >
      <div className="p-6 md:p-8 max-w-350">
        {/* Page title — Quicksand heading */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1
              style={{
                fontFamily: "Quicksand, system-ui, sans-serif",
                fontSize: "28px",
                fontWeight: 510,
                lineHeight: 1.13,
                letterSpacing: "-0.6px",
                color: "#f7f8f8",
              }}
            >
              <span style={{ color: "#E76E80", marginRight: "3px" }}>—</span>{" "}
              {activeSection?.label}
            </h1>
            <p
              className="mt-1.5"
              style={{
                fontSize: "14px",
                fontWeight: 400,
                color: "#62666d",
                letterSpacing: "-0.15px",
              }}
            >
              Overview of all micro turbines and production data
            </p>
          </div>

          {/* Period filter pills — like dash.jpg "Revenue Share / Sub Affiliate" tabs */}
          <div
            className="hidden md:flex items-center gap-1 p-1 rounded-lg"
            style={{
              backgroundColor: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            {["24h", "7d", "30d", "1y"].map((period, i) => (
              <button
                key={period}
                className="px-3 py-1.5 rounded-md transition-all duration-150"
                style={{
                  fontSize: "12px",
                  fontWeight: 510,
                  letterSpacing: "0.01em",
                  color: i === 2 ? "#f7f8f8" : "#62666d",
                  backgroundColor: i === 2 ? "rgba(231,110,128,0.15)" : "transparent",
                }}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        {/* ════════ KPI Cards — dash.jpg inspired with large numbers + mini charts ════════ */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <KpiCard
            icon={<ActivityIcon size={16} />}
            label="Total Energy"
            value="12.4"
            unit="GWh"
            change="+8.2%"
            trend="up"
            sparkData={[3, 5, 4, 7, 6, 8, 9, 10, 9, 12]}
            accentColor="#E76E80"
          />
          <KpiCard
            icon={<DropletIcon size={16} />}
            label="CO₂ Saved"
            value="3,240"
            unit="t"
            change="+12.1%"
            trend="up"
            sparkData={[2, 3, 4, 3, 5, 6, 7, 8, 9, 11]}
            accentColor="#10b981"
          />
          <KpiCard
            icon={<DollarSignIcon size={16} />}
            label="Revenue"
            value="€284k"
            unit=""
            change="+4.7%"
            trend="up"
            sparkData={[5, 4, 6, 5, 7, 6, 8, 7, 9, 8]}
            accentColor="#E76E80"
          />
          <KpiCard
            icon={<BadgeAlertIcon size={16} />}
            label="Open Alerts"
            value="23"
            unit=""
            change="-15.3%"
            trend="down"
            sparkData={[12, 14, 11, 9, 10, 8, 7, 5, 4, 3]}
            accentColor="#E76E80"
          />
        </div>

        {/* ════════ Chart Area — large graph placeholder like dash.jpg center ════════ */}
        <div
          className="rounded-xl p-6 mb-6"
          style={{
            backgroundColor: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <div
                style={{
                  fontFamily: "Quicksand, system-ui, sans-serif",
                  fontSize: "18px",
                  fontWeight: 510,
                  color: "#f7f8f8",
                  letterSpacing: "-0.3px",
                }}
              >
                Production Overview
              </div>
              <div
                className="mt-1"
                style={{ fontSize: "13px", fontWeight: 400, color: "#62666d" }}
              >
                Energy output across all connected turbines
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: "#E76E80" }}
                />
                <span style={{ fontSize: "12px", fontWeight: 510, color: "#8a8f98" }}>
                  This Month
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: "rgba(255,255,255,0.15)" }}
                />
                <span style={{ fontSize: "12px", fontWeight: 510, color: "#62666d" }}>
                  Last Month
                </span>
              </div>
            </div>
          </div>

          {/* Chart bars — stylized like dash.jpg bar chart */}
          <div className="flex items-end justify-between gap-2 h-48 px-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, i) => {
              const heights = [65, 78, 55, 82, 90, 45, 70];
              const prevHeights = [50, 60, 70, 55, 75, 40, 58];
              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-2">
                  <div className="flex items-end gap-0.5 h-40 w-full justify-center">
                    {/* Previous month bar */}
                    <div
                      className="rounded-t transition-all duration-300"
                      style={{
                        width: "30%",
                        height: `${prevHeights[i]}%`,
                        backgroundColor: "rgba(255,255,255,0.06)",
                      }}
                    />
                    {/* Current month bar */}
                    <div
                      className="rounded-t transition-all duration-300"
                      style={{
                        width: "30%",
                        height: `${heights[i]}%`,
                        backgroundColor: "#E76E80",
                        boxShadow: "0 0 12px rgba(231,110,128,0.2)",
                      }}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 510,
                      color: "#62666d",
                    }}
                  >
                    {day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ════════ Turbine Table Preview ════════ */}
        <div
          className="rounded-xl overflow-hidden"
          style={{
            backgroundColor: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex items-center justify-between p-5">
            <div
              style={{
                fontFamily: "Quicksand, system-ui, sans-serif",
                fontSize: "16px",
                fontWeight: 510,
                color: "#f7f8f8",
                letterSpacing: "-0.2px",
              }}
            >
              Recent Turbines
            </div>
            <button
              className="px-3 py-1.5 rounded-lg transition-all duration-150"
              style={{
                fontSize: "12px",
                fontWeight: 510,
                color: "#E76E80",
                backgroundColor: "rgba(231,110,128,0.08)",
                border: "1px solid rgba(231,110,128,0.15)",
              }}
            >
              View All →
            </button>
          </div>

          {/* Table header */}
          <div
            className="grid px-5 py-2.5"
            style={{
              gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
              borderTop: "1px solid rgba(255,255,255,0.04)",
              borderBottom: "1px solid rgba(255,255,255,0.04)",
            }}
          >
            {["Turbine", "Status", "Output", "Efficiency", "Location"].map(
              (header) => (
                <span
                  key={header}
                  style={{
                    fontSize: "11px",
                    fontWeight: 510,
                    color: "#62666d",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase" as const,
                  }}
                >
                  {header}
                </span>
              )
            )}
          </div>

          {/* Table rows */}
          {[
            { name: "TRB-001 Riverside", status: "Online", output: "2.4 kW", eff: "94%", loc: "Berlin" },
            { name: "TRB-002 Parkside", status: "Warning", output: "1.8 kW", eff: "72%", loc: "Hamburg" },
            { name: "TRB-003 Central", status: "Online", output: "3.1 kW", eff: "98%", loc: "Munich" },
            { name: "TRB-004 Eastgate", status: "Error", output: "0.0 kW", eff: "0%", loc: "Cologne" },
            { name: "TRB-005 Lakefront", status: "Online", output: "2.7 kW", eff: "91%", loc: "Frankfurt" },
          ].map((row) => (
            <div
              key={row.name}
              className="grid px-5 py-3.5 cursor-pointer transition-all duration-100"
              style={{
                gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr",
                borderBottom: "1px solid rgba(255,255,255,0.03)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(231,110,128,0.04)";
                const nameEl = e.currentTarget.querySelector('span');
                if (nameEl) nameEl.style.color = "#f0919f";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "transparent";
                const nameEl = e.currentTarget.querySelector('span');
                if (nameEl) nameEl.style.color = "#f7f8f8";
              }}
            >
              <span
                className="transition-colors duration-100"
                style={{
                  fontSize: "13px",
                  fontWeight: 510,
                  color: "#f7f8f8",
                  letterSpacing: "-0.13px",
                }}
              >
                {row.name}
              </span>
              <span>
                <StatusDot status={row.status} />
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 510,
                  color: "#d0d6e0",
                  fontFamily: "ui-monospace, SF Mono, Menlo, monospace",
                }}
              >
                {row.output}
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 510,
                  color: "#d0d6e0",
                  fontFamily: "ui-monospace, SF Mono, Menlo, monospace",
                }}
              >
                {row.eff}
              </span>
              <span
                style={{
                  fontSize: "13px",
                  fontWeight: 400,
                  color: "#8a8f98",
                }}
              >
                {row.loc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

// ═══════ KPI Card Component ═══════
function KpiCard({
  icon,
  label,
  value,
  unit,
  change,
  trend,
  sparkData,
  accentColor,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  unit: string;
  change: string;
  trend: "up" | "down";
  sparkData: number[];
  accentColor: string;
}) {
  return (
    <div
      className="rounded-xl p-5 transition-all duration-200 group"
      style={{
        backgroundColor: "rgba(255,255,255,0.02)",
        border: "1px solid rgba(255,255,255,0.06)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "rgba(231,110,128,0.18)";
        e.currentTarget.style.backgroundColor = "rgba(231,110,128,0.03)";
        e.currentTarget.style.boxShadow = "0 0 20px rgba(231,110,128,0.06)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
        e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.02)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="flex items-center justify-center w-7 h-7 rounded-lg"
            style={{
              backgroundColor: `${accentColor}18`,
              color: accentColor,
            }}
          >{icon}</span>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 510,
              color: "#8a8f98",
              letterSpacing: "0.01em",
            }}
          >
            {label}
          </span>
        </div>
        <Sparkline data={sparkData} color={accentColor} />
      </div>
      <div className="flex items-baseline gap-1.5">
        <span
          style={{
            fontFamily: "Quicksand, system-ui, sans-serif",
            fontSize: "28px",
            fontWeight: 510,
            color: "#f7f8f8",
            letterSpacing: "-0.5px",
            lineHeight: 1,
          }}
        >
          {value}
        </span>
        {unit && (
          <span
            style={{
              fontSize: "14px",
              fontWeight: 400,
              color: "#8a8f98",
            }}
          >
            {unit}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1 mt-2">
        {trend === "up" ? (
          <TrendingUpIcon size={13} />
        ) : (
          <TrendingDownIcon size={13} />
        )}
        <span
          style={{
            fontSize: "12px",
            fontWeight: 510,
            color: "#10b981",
          }}
        >
          {change}
        </span>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 400,
            color: "#62666d",
            marginLeft: "2px",
          }}
        >
          vs. last period
        </span>
      </div>
    </div>
  );
}

// ═══════ Status Dot ═══════
function StatusDot({ status }: { status: string }) {
  const colors: Record<string, { bg: string; text: string; glow: string }> = {
    Online: { bg: "rgba(16,185,129,0.15)", text: "#10b981", glow: "0 0 8px rgba(16,185,129,0.2)" },
    Warning: { bg: "rgba(245,158,11,0.15)", text: "#f59e0b", glow: "0 0 8px rgba(245,158,11,0.2)" },
    Error: { bg: "rgba(239,68,68,0.15)", text: "#ef4444", glow: "0 0 8px rgba(239,68,68,0.2)" },
  };
  const c = colors[status] ?? colors.Online;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full"
      style={{
        backgroundColor: c.bg,
        fontSize: "12px",
        fontWeight: 510,
        color: c.text,
      }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: c.text, boxShadow: c.glow }}
      />
      {status}
    </span>
  );
}

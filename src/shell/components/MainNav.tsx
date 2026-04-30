import type { ReactNode } from "react";
import { useState, useRef } from "react";
import { SettingsIcon } from "@/components/ui/settings";
import type { SettingsIconHandle } from "@/components/ui/settings";

export interface NavItem {
  label: string;
  href: string;
  icon: ReactNode;
  isActive?: boolean;
}

interface MainNavProps {
  items: NavItem[];
  onNavigate?: (href: string) => void;
}

export function MainNav({ items, onNavigate }: MainNavProps) {
  return (
    <nav className="flex flex-col items-center w-full gap-1 px-2">
      {items.map((item) => (
        <NavButton key={item.href} item={item} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}

function NavTooltip({ label, visible }: { label: string; visible: boolean }) {
  return (
    <span
      className="absolute left-full top-1/2 -translate-y-1/2 ml-3 whitespace-nowrap pointer-events-none transition-all duration-150"
      style={{
        fontSize: "12px",
        fontWeight: 510,
        color: "#f7f8f8",
        backgroundColor: "#1F2F3F",
        border: "1px solid rgba(255,255,255,0.08)",
        borderRadius: "8px",
        padding: "5px 10px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateX(0)" : "translateX(-4px)",
      }}
    >
      {label}
    </span>
  );
}

function NavButton({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: (href: string) => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={() => onNavigate?.(item.href)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200"
      style={{
        backgroundColor: item.isActive
          ? "rgba(231,110,128,0.14)"
          : isHovered
            ? "rgba(231,110,128,0.07)"
            : "transparent",
        boxShadow: item.isActive
          ? "0 0 20px rgba(231,110,128,0.12), inset 0 0 12px rgba(231,110,128,0.05)"
          : "none",
      }}
      aria-label={item.label}
      aria-current={item.isActive ? "page" : undefined}
    >
      {/* Active indicator — thin left bar */}
      {item.isActive && (
        <span
          className="absolute left-0 top-1/2 -translate-y-1/2 h-5 rounded-r-sm"
          style={{
            width: "2.5px",
            backgroundColor: "#E76E80",
            boxShadow: "0 0 8px rgba(231,110,128,0.5)",
          }}
        />
      )}

      {/* Icon */}
      <span
        className="transition-colors duration-150"
        style={{
          color: item.isActive
            ? "#E76E80"
            : isHovered
              ? "#f0919f"
              : "#8a8f98",
        }}
      >
        {item.icon}
      </span>

      {/* Hover tooltip */}
      <NavTooltip label={item.label} visible={isHovered} />
    </button>
  );
}

export function SettingsButton({
  onNavigate,
  isActive,
}: {
  onNavigate?: (href: string) => void;
  isActive?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const settingsRef = useRef<SettingsIconHandle>(null);

  return (
    <button
      onClick={() => onNavigate?.("/settings")}
      onMouseEnter={() => {
        setIsHovered(true);
        settingsRef.current?.startAnimation();
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        settingsRef.current?.stopAnimation();
      }}
      className="relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200"
      style={{
        backgroundColor: isActive
          ? "rgba(231,110,128,0.14)"
          : isHovered
            ? "rgba(231,110,128,0.07)"
            : "transparent",
      }}
      aria-label="Settings"
    >
      <span
        style={{
          color: isActive
            ? "#E76E80"
            : isHovered
              ? "#f0919f"
              : "#8a8f98",
          transition: "color 150ms",
        }}
      >
        <SettingsIcon ref={settingsRef} size={19} />
      </span>

      {/* Hover tooltip */}
      <NavTooltip label="Settings" visible={isHovered} />
    </button>
  );
}

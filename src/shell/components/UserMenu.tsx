import { useState, useRef, useEffect } from "react";
import { UserIcon } from "@/components/ui/user";
import { LogoutIcon } from "@/components/ui/logout";
import { SettingsIcon } from "@/components/ui/settings";

interface UserMenuProps {
  user: { name: string; avatarUrl?: string; role?: string };
  onNavigate?: (href: string) => void;
  onLogout?: () => void;
}

export function UserMenu({ user, onNavigate, onLogout }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  // Close menu when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  return (
    <div className="relative w-full px-2" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex flex-col items-center justify-center gap-1 w-full py-2.5 rounded-xl transition-all duration-200"
        style={{
          backgroundColor: isOpen
            ? "rgba(231,110,128,0.1)"
            : isHovered
              ? "rgba(255,255,255,0.04)"
              : "transparent",
        }}
        aria-label="User menu"
        aria-expanded={isOpen}
      >
        {/* Avatar */}
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-8 h-8 rounded-full object-cover"
            style={{
              border: "2px solid rgba(231,110,128,0.25)",
              boxShadow: isHovered || isOpen
                ? "0 0 12px rgba(231,110,128,0.15)"
                : "none",
              transition: "box-shadow 200ms",
            }}
          />
        ) : (
          <div
            className="flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200"
            style={{
              backgroundColor: isOpen
                ? "rgba(231,110,128,0.25)"
                : "rgba(231,110,128,0.15)",
              color: "#E76E80",
              fontSize: "11px",
              fontWeight: 590,
              letterSpacing: "0.02em",
              border: "1.5px solid rgba(231,110,128,0.25)",
              boxShadow: isHovered || isOpen
                ? "0 0 12px rgba(231,110,128,0.15)"
                : "none",
            }}
          >
            {initials}
          </div>
        )}
        {/* Label */}
        <span
          style={{
            fontSize: "10px",
            fontWeight: 510,
            color: isHovered || isOpen ? "#8a8f98" : "#62666d",
            transition: "color 150ms",
          }}
        >
          Profile
        </span>
      </button>

      {/* ════════ Dropdown Popover ════════ */}
      {isOpen && (
        <div
          className="absolute left-full bottom-0 ml-3 rounded-xl overflow-hidden z-50"
          style={{
            width: "240px",
            backgroundColor: "#152738",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: [
              "rgba(0,0,0,0.08) 0px 0px 1px",
              "rgba(0,0,0,0.07) 0px 1px 1px",
              "rgba(0,0,0,0.04) 0px 3px 2px",
              "rgba(0,0,0,0.01) 0px 5px 2px",
              "rgba(0,0,0,0) 0px 8px 2px",
            ].join(", "),
          }}
        >
          {/* User info header — inspired by nav.jpg profile panel */}
          <div
            className="p-4 flex items-center gap-3"
            style={{
              borderBottom: "1px solid rgba(255,255,255,0.05)",
              background:
                "linear-gradient(135deg, rgba(231,110,128,0.06) 0%, transparent 60%)",
            }}
          >
            <div
              className="flex items-center justify-center w-10 h-10 rounded-full shrink-0"
              style={{
                backgroundColor: "rgba(231,110,128,0.15)",
                color: "#E76E80",
                fontSize: "13px",
                fontWeight: 590,
                border: "1.5px solid rgba(231,110,128,0.25)",
              }}
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0">
              <div
                className="truncate"
                style={{
                  color: "#f7f8f8",
                  fontSize: "14px",
                  fontWeight: 510,
                  letterSpacing: "-0.182px",
                }}
              >
                {user.name}
              </div>
              <div
                className="truncate mt-0.5"
                style={{
                  color: "#62666d",
                  fontSize: "12px",
                  fontWeight: 400,
                }}
              >
                {user.role ?? "Operator"}
              </div>
            </div>
          </div>

          {/* Menu items */}
          <div className="py-1.5 px-1.5">
            <MenuButton
              icon={<UserIcon size={15} />}
              label="View Profile"
              onClick={() => {
                onNavigate?.("/profile");
                setIsOpen(false);
              }}
            />
            <MenuButton
              icon={<SettingsIcon size={15} />}
              label="Settings"
              onClick={() => {
                onNavigate?.("/settings");
                setIsOpen(false);
              }}
            />
            <div
              className="my-1.5 mx-2"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            />
            <MenuButton
              icon={<LogoutIcon size={15} />}
              label="Log out"
              onClick={() => {
                onLogout?.();
                setIsOpen(false);
              }}
              danger
            />
          </div>
        </div>
      )}
    </div>
  );
}

function MenuButton({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-left transition-all duration-100"
      style={{
        color: danger
          ? isHovered
            ? "#f87171"
            : "#ef4444"
          : isHovered
            ? "#f7f8f8"
            : "#d0d6e0",
        backgroundColor: isHovered ? "rgba(255,255,255,0.05)" : "transparent",
        fontSize: "13px",
        fontWeight: 510,
        letterSpacing: "-0.13px",
      }}
    >
      {icon}
      {label}
    </button>
  );
}

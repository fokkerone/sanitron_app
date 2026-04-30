import type { ReactNode } from "react";
import { MainNav } from "./MainNav";
import { UserMenu } from "./UserMenu";
import { SanitronLogo } from "./SanitronLogo";
import type { SanitronLogoHandle } from "./SanitronLogo";
import { Menu, X, Command } from "lucide-react";
import { SearchIcon } from "@/components/ui/search";
import { useState, useRef } from "react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: ReactNode;
  isActive?: boolean;
}

export interface AppShellProps {
  children: ReactNode;
  navigationItems: NavigationItem[];
  user?: { name: string; avatarUrl?: string; role?: string };
  onNavigate?: (href: string) => void;
  onLogout?: () => void;
  breadcrumb?: ReactNode;
  pageTitle?: string;
  logo?: ReactNode;
}

export function AppShell({
  children,
  navigationItems,
  user,
  onNavigate,
  onLogout,
  breadcrumb,
  pageTitle,
  logo,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const logoRef = useRef<SanitronLogoHandle>(null);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{
        backgroundColor: "#0A1219",
        fontFamily: 'Inter Variable, "Inter", system-ui, sans-serif',
        fontFeatureSettings: '"cv01", "ss03"',
      }}
    >
      {/* ═══════════════ Desktop Sidebar ═══════════════ */}
      <aside
        className="hidden md:flex flex-col items-center shrink-0 z-30"
        style={{
          width: "56px",
          backgroundColor: "#0C1824",
          borderRight: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        {/* Logo area — branded circle */}
        <div className="flex items-center justify-center w-full pt-5 pb-6">
          <button
            onClick={() => onNavigate?.("/dashboard")}
            onMouseEnter={() => logoRef.current?.startAnimation()}
            onMouseLeave={() => logoRef.current?.stopAnimation()}
            className="group relative flex items-center justify-center w-10 h-10 rounded-xl transition-all duration-200"
            style={{
              background: "linear-gradient(135deg, #E76E80 0%, #cc5568 100%)",
              boxShadow: "0 2px 12px rgba(231,110,128,0.35), 0 0 20px rgba(231,110,128,0.15)",
            }}
            aria-label="Home"
          >
            {/* Hover glow pulse */}
            <div
              className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                boxShadow: "0 0 28px rgba(231,110,128,0.45)",
              }}
            />
            <span style={{ color: "#ffffff" }}>
              {logo ?? <SanitronLogo ref={logoRef} size={22} />}
            </span>
          </button>
        </div>

        {/* Divider line */}
        <div
          className="w-8 mb-4"
          style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
        />

        {/* Main navigation — icons with tiny labels (like dash.jpg) */}
        <MainNav items={navigationItems} onNavigate={onNavigate} />

        {/* Bottom section — settings + user */}
        <div
          className="mt-auto flex flex-col items-center gap-1.5 pb-5 pt-4"
          style={{ borderTop: "1px solid rgba(255,255,255,0.04)" }}
        >
          {user && (
            <UserMenu
              user={user}
              onNavigate={onNavigate}
              onLogout={onLogout}
            />
          )}
        </div>
      </aside>

      {/* ═══════════════ Mobile Header ═══════════════ */}
      <div
        className="md:hidden fixed top-0 left-0 right-0 z-40 flex items-center justify-between h-14 px-4"
        style={{
          backgroundColor: "#0C1824",
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center w-9 h-9 rounded-lg transition-all duration-150"
            style={{
              color: "#f7f8f8",
              backgroundColor: mobileMenuOpen
                ? "rgba(255,255,255,0.08)"
                : "transparent",
            }}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <span
            style={{
              color: "#f7f8f8",
              fontFamily: "Quicksand, system-ui, sans-serif",
              fontWeight: 580,
              fontSize: "16px",
              letterSpacing: "-0.3px",
            }}
          >
            Sanitron
          </span>
        </div>
        {user && (
          <div
            className="flex items-center justify-center w-8 h-8 rounded-full"
            style={{
              backgroundColor: "rgba(231,110,128,0.15)",
              color: "#E76E80",
              fontSize: "11px",
              fontWeight: 590,
            }}
          >
            {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
          </div>
        )}
      </div>

      {/* ═══════════════ Mobile Menu Overlay ═══════════════ */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 z-30 pt-14"
          style={{ backgroundColor: "rgba(0,0,0,0.85)" }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="flex flex-col h-full"
            style={{ backgroundColor: "#0C1824" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile search */}
            <div className="px-5 pt-5 pb-3">
              <div
                className="flex items-center gap-3 px-4 py-2.5 rounded-lg"
                style={{
                  backgroundColor: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
              >
                <span style={{ color: "#62666d" }}><SearchIcon size={15} /></span>
                <span style={{ color: "#62666d", fontSize: "14px", fontWeight: 400 }}>
                  Search...
                </span>
              </div>
            </div>

            {/* Mobile nav items */}
            <div className="flex-1 flex flex-col px-3 gap-0.5 overflow-y-auto">
              {navigationItems.map((item) => (
                <button
                  key={item.href}
                  onClick={() => {
                    onNavigate?.(item.href);
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-3.5 px-4 py-3 rounded-lg text-left transition-all duration-150"
                  style={{
                    color: item.isActive ? "#f7f8f8" : "#8a8f98",
                    backgroundColor: item.isActive
                      ? "rgba(231,110,128,0.1)"
                      : "transparent",
                    fontWeight: 510,
                    fontSize: "15px",
                    letterSpacing: "-0.165px",
                  }}
                >
                  <span
                    className="flex items-center justify-center w-9 h-9 rounded-lg"
                    style={{
                      color: item.isActive ? "#E76E80" : "#8a8f98",
                      backgroundColor: item.isActive
                        ? "rgba(231,110,128,0.12)"
                        : "rgba(255,255,255,0.03)",
                    }}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              ))}
            </div>

            {/* Mobile user section */}
            {user && (
              <div
                className="px-5 py-4"
                style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-center w-9 h-9 rounded-full"
                    style={{
                      backgroundColor: "rgba(231,110,128,0.15)",
                      color: "#E76E80",
                      fontSize: "12px",
                      fontWeight: 590,
                    }}
                  >
                    {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                  </div>
                  <div>
                    <div style={{ color: "#f7f8f8", fontSize: "14px", fontWeight: 510 }}>
                      {user.name}
                    </div>
                    {user.role && (
                      <div style={{ color: "#62666d", fontSize: "12px", fontWeight: 400 }}>
                        {user.role}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════ Content Area ═══════════════ */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Mobile spacer */}
        <div className="md:hidden h-14 shrink-0" />

        {/* Top Header Bar — search, breadcrumb, user info (like dash.jpg top bar) */}
        <header
          className="shrink-0 hidden md:flex items-center justify-between px-7 h-14"
          style={{
            backgroundColor: "#0A1219",
            borderBottom: "1px solid rgba(255,255,255,0.04)",
          }}
        >
          {/* Left: breadcrumb */}
          <div className="flex items-center gap-4">
            {breadcrumb && (
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 510,
                  color: "#62666d",
                  letterSpacing: "-0.13px",
                }}
              >
                {breadcrumb}
              </div>
            )}
          </div>

          {/* Right: search trigger + user */}
          <div className="flex items-center gap-3">
            {/* Search trigger — command palette style */}
            <button
              className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg transition-all duration-150 group"
              style={{
                backgroundColor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.05)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.03)";
                e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
              }}
              aria-label="Search"
            >
              <span style={{ color: "#62666d" }}><SearchIcon size={14} /></span>
              <span
                style={{
                  color: "#62666d",
                  fontSize: "13px",
                  fontWeight: 400,
                  minWidth: "80px",
                }}
              >
                Search...
              </span>
              <kbd
                className="hidden lg:flex items-center gap-0.5 px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  color: "#62666d",
                  fontSize: "11px",
                  fontWeight: 510,
                  fontFamily: "ui-monospace, SF Mono, Menlo, monospace",
                }}
              >
                <Command size={10} />K
              </kbd>
            </button>

            {/* User name + avatar in header (like dash.jpg right side) */}
            {user && (
              <div className="flex items-center gap-2.5 pl-2">
                <span
                  className="hidden lg:block"
                  style={{
                    color: "#d0d6e0",
                    fontSize: "13px",
                    fontWeight: 510,
                    letterSpacing: "-0.13px",
                  }}
                >
                  {user.name}
                </span>
                <div
                  className="flex items-center justify-center w-7 h-7 rounded-full"
                  style={{
                    backgroundColor: "rgba(231,110,128,0.15)",
                    color: "#E76E80",
                    fontSize: "10px",
                    fontWeight: 590,
                    border: "1px solid rgba(231,110,128,0.2)",
                  }}
                >
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

import { Suspense, useMemo, useState, useCallback, useEffect, lazy } from "react";
import { ChevronRight } from "lucide-react";
import { GaugeIcon } from "@/components/ui/gauge";
import { ZapIcon } from "@/components/ui/zap";
import { ClipboardCheckIcon } from "@/components/ui/clipboard-check";
import { BellIcon } from "@/components/ui/bell";
import { UserIcon } from "@/components/ui/user";
import { AppShell } from "@/shell/components/AppShell";
import type { NavigationItem } from "@/shell/components/AppShell";
import { loadProductData } from "@/lib/product-loader";
import { loadScreenDesignComponent } from "@/lib/section-loader";
import type { ComponentType, ReactNode } from "react";

// Declare the global clickdummy navigate function
declare global {
  interface Window {
    __CLICKDUMMY_NAVIGATE__?: (path: string) => void;
  }
}

// =============================================================================
// Icon mapping for roadmap sections
// =============================================================================

const ICON_MAP: Record<string, (size: number) => ReactNode> = {
  dashboard: (s) => <GaugeIcon size={s} />,
  "turbine-detail": (s) => <ZapIcon size={s} />,
  workorders: (s) => <ClipboardCheckIcon size={s} />,
  alerts: (s) => <BellIcon size={s} />,
  profile: (s) => <UserIcon size={s} />,
};

// Preferred (default) screen design per section — overrides alphabetical order
const PREFERRED_SCREEN: Record<string, string> = {
  dashboard: "DashboardView",
  "turbine-detail": "TurbineListPreview",
  workorders: "WorkorderListPreview",
  alerts: "AlertFeedPreview",
  profile: "ProfilePagePreview",
};

// =============================================================================
// Lazy Login Page
// =============================================================================

const LoginPageLazy = lazy(() =>
  import("@/sections/login-and-registration/components/LoginPage").then(
    (mod) => ({ default: mod.LoginPage }),
  ),
);

// =============================================================================
// ClickdummyApp
// =============================================================================

export default function ClickdummyApp() {
  const productData = useMemo(() => loadProductData(), []);
  const sections = useMemo(() => {
    const all = productData.roadmap?.sections ?? [];
    // Exclude login-and-registration from shell nav — it's the entry gate
    return all.filter((s) => s.id !== "login-and-registration");
  }, [productData.roadmap]);

  // Start on login screen; after "login" switch to authenticated shell
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [activeSectionId, setActiveSectionId] = useState(
    () => sections[0]?.id ?? "",
  );

  // Active view: which specific screen design is shown (null = preferred/default)
  const [activeView, setActiveView] = useState<string | null>(null);
  // Query params for the active view (e.g., turbineId)
  const [viewParams, setViewParams] = useState<Record<string, string>>({});

  // Parse a Design OS internal path and navigate within clickdummy
  const clickdummyNavigate = useCallback(
    (path: string) => {
      // Paths like: /sections/turbine-detail/screen-designs/TurbineDetailPreview?turbineId=trb-001
      const match = path.match(
        /\/sections\/([^/]+)\/screen-designs\/([^?]+)(?:\?(.*))?/,
      );
      if (match) {
        const [, sectionId, viewName, queryString] = match;
        const matched = sections.find((s) => s.id === sectionId);
        if (matched) {
          setActiveSectionId(matched.id);
          setActiveView(viewName);
          if (queryString) {
            const params: Record<string, string> = {};
            new URLSearchParams(queryString).forEach((v, k) => {
              params[k] = v;
            });
            setViewParams(params);
          } else {
            setViewParams({});
          }
          return;
        }
      }
      // Fallback: try to extract just a section ID
      const sectionMatch = path.match(/^\/([a-z-]+)/);
      if (sectionMatch) {
        const sId = sectionMatch[1];
        const matched = sections.find((s) => s.id === sId);
        if (matched) {
          setActiveSectionId(matched.id);
          setActiveView(null);
          setViewParams({});
        }
      }
    },
    [sections],
  );

  // Expose global navigate function for preview wrappers
  useEffect(() => {
    window.__CLICKDUMMY_NAVIGATE__ = clickdummyNavigate;
    return () => {
      delete window.__CLICKDUMMY_NAVIGATE__;
    };
  }, [clickdummyNavigate]);

  const navigationItems: NavigationItem[] = useMemo(
    () =>
      sections.map((section) => ({
        label: section.title,
        href: `/${section.id}`,
        icon: ICON_MAP[section.id]?.(19) ?? <GaugeIcon size={19} />,
        isActive: section.id === activeSectionId,
      })),
    [sections, activeSectionId],
  );

  const handleNavigate = useCallback(
    (href: string) => {
      const sectionId = href.startsWith("/") ? href.slice(1) : href;
      const matched = sections.find((s) => s.id === sectionId);
      if (matched) {
        setActiveSectionId(matched.id);
        setActiveView(null); // Reset to preferred view on nav click
        setViewParams({});
      }
    },
    [sections],
  );

  // Determine which screen design to show
  const currentViewName = activeView ?? PREFERRED_SCREEN[activeSectionId];

  // Inject query params into URL so useSearchParams() works in sub-components
  useEffect(() => {
    const params = new URLSearchParams(viewParams);
    const qs = params.toString();
    const newUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState({}, "", newUrl);
  }, [viewParams]);

  // Load the active screen design component
  const ActiveComponent = useMemo(() => {
    if (!currentViewName) return null;
    const loader = loadScreenDesignComponent(activeSectionId, currentViewName);
    if (!loader) return null;
    return lazy(async () => {
      try {
        const mod = await loader();
        if (mod?.default) return mod as { default: ComponentType };
        return {
          default: () => <FallbackContent sectionId={activeSectionId} />,
        };
      } catch {
        return {
          default: () => <FallbackContent sectionId={activeSectionId} />,
        };
      }
    });
  }, [activeSectionId, currentViewName]);

  const activeSection = sections.find((s) => s.id === activeSectionId);

  const breadcrumb = (
    <div className='flex items-center gap-1.5'>
      <span
        className='cursor-pointer transition-colors duration-100 hover:text-[#d0d6e0]!'
        style={{ color: "#62666d" }}
        onClick={() => setActiveSectionId(sections[0]?.id ?? "")}
      >
        Sanitron
      </span>
      <ChevronRight size={11} style={{ color: "#62666d" }} />
      <span style={{ color: "#8a8f98" }}>{activeSection?.title}</span>
    </div>
  );

  // Theme detection for direct URL access
  useMemo(() => {
    const theme = localStorage.getItem("theme") || "system";
    if (theme === "system") {
      const systemDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      document.documentElement.classList.toggle("dark", systemDark);
    } else {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  }, []);

  // ─── Login Screen ──────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <Suspense fallback={null}>
        <LoginPageLazy
          branding={{
            productName: "Sanitron",
            tagline:
              "Energy from wastewater — visible, controllable, measurable.",
            logoUrl: "/sanitron-logo.svg",
          }}
          socialProviders={[
            {
              id: "google",
              name: "Google",
              icon: "google",
              authUrl: "/auth/google",
            },
            {
              id: "microsoft",
              name: "Microsoft",
              icon: "microsoft",
              authUrl: "/auth/microsoft",
            },
          ]}
          errorMessages={{
            invalidCredentials: "Invalid email or password. Please try again.",
            generic: "Sign in failed. Please try again later.",
          }}
          links={{
            forgotPassword: "/auth/forgot-password",
            adminContact: "mailto:admin@sanitron.de",
          }}
          onLogin={() => setIsAuthenticated(true)}
          onSocialLogin={() => setIsAuthenticated(true)}
          onForgotPassword={() => console.log("Forgot password")}
        />
      </Suspense>
    );
  }

  // ─── Authenticated Shell ───────────────────────────────────────────────────
  return (
    <AppShell
      navigationItems={navigationItems}
      user={{ name: "Alex Morgan", role: "Plant Operator" }}
      onNavigate={handleNavigate}
      onLogout={() => setIsAuthenticated(false)}
      breadcrumb={breadcrumb}
      pageTitle={activeSection?.title}
    >
      <Suspense fallback={<LoadingSkeleton />}>
        {ActiveComponent ? (
          <ActiveComponent />
        ) : (
          <FallbackContent sectionId={activeSectionId} />
        )}
      </Suspense>
    </AppShell>
  );
}

// =============================================================================
// Loading & Fallback
// =============================================================================

function LoadingSkeleton() {
  return (
    <div className='p-8 animate-pulse space-y-4'>
      <div
        className='h-8 rounded w-1/3'
        style={{ background: "rgba(255,255,255,0.05)" }}
      />
      <div
        className='h-4 rounded w-2/3'
        style={{ background: "rgba(255,255,255,0.04)" }}
      />
      <div
        className='h-4 rounded w-1/2'
        style={{ background: "rgba(255,255,255,0.04)" }}
      />
      <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6'>
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className='h-32 rounded-xl'
            style={{ background: "rgba(255,255,255,0.03)" }}
          />
        ))}
      </div>
    </div>
  );
}

function FallbackContent({ sectionId }: { sectionId: string }) {
  return (
    <div className='flex items-center justify-center min-h-[60vh] p-8'>
      <div className='text-center'>
        <p className='text-lg font-medium' style={{ color: "#8a8f98" }}>
          No screen design found for &ldquo;{sectionId}&rdquo;
        </p>
        <p className='text-sm mt-1' style={{ color: "#62666d" }}>
          Use the <code className='font-mono text-xs'>@07-design-screen</code>{" "}
          agent to create one.
        </p>
      </div>
    </div>
  );
}

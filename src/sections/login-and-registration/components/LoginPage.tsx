import { useState } from "react";
import { motion } from "motion/react";
import type { LoginPageProps } from "@/../product/sections/login-and-registration/types";
import { SanitronLogo } from "@/shell/components/SanitronLogo";

// =============================================================================
// Design Tokens (from DESIGN.md)
// =============================================================================

const C = {
  bg: "#030F1C",
  panelDark: "#0A1219",
  surface: "#0C1824",
  surfaceElevated: "#152738",
  surfaceSecondary: "#1F2F3F",
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  brand: "#D25E6F",
  brandHover: "#E76E80",
  accent: "#E76E80",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  borderSolid: "rgb(36, 40, 44)",
  inputBg: "rgba(255,255,255,0.02)",
  buttonGhost: "rgba(255,255,255,0.04)",
  error: "#ef4444",
};

const FONT = {
  body: '"Inter Variable", "SF Pro Display", -apple-system, system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading:
    '"Quicksand", "SF Pro Display", -apple-system, system-ui, sans-serif',
};

// =============================================================================
// Icons
// =============================================================================

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 21 21" fill="none">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}



function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    );
  }
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

// =============================================================================
// LoginPage Component
// =============================================================================

export function LoginPage({
  branding,
  socialProviders,
  errorMessages,
  links,
  onLogin,
  onSocialLogin,
  onForgotPassword,
}: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(errorMessages.invalidCredentials);
      return;
    }
    setIsLoading(true);
    setError(null);
    onLogin?.(email, password);
    // Simulate loading reset (in real app, callback handles navigation)
    setTimeout(() => setIsLoading(false), 2000);
  };

  const providerIcons: Record<string, () => JSX.Element> = {
    google: GoogleIcon,
    microsoft: MicrosoftIcon,
  };

  return (
    <div
      className="min-h-screen flex"
      style={{
        fontFamily: FONT.body,
        fontFeatureSettings: FONT.features,
        background: C.bg,
      }}
    >
      {/* ================================================================= */}
      {/* LEFT SIDE — Abstract Gradient with Branding */}
      {/* ================================================================= */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden items-center justify-center">
        {/* Layered gradient background */}
        <div className="absolute inset-0">
          {/* Base dark gradient */}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${C.bg} 0%, #0d1b2a 30%, #162a3f 60%, ${C.bg} 100%)`,
            }}
          />
          {/* Brand color orbs */}
          <motion.div
            className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-[120px]"
            style={{ background: C.brand, top: "10%", left: "20%" }}
            animate={{
              scale: [1, 1.1, 1],
              x: [0, 30, 0],
              y: [0, -20, 0],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.div
            className="absolute w-[400px] h-[400px] rounded-full opacity-15 blur-[100px]"
            style={{ background: C.accent, bottom: "15%", right: "10%" }}
            animate={{
              scale: [1, 1.15, 1],
              x: [0, -20, 0],
              y: [0, 25, 0],
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2,
            }}
          />
          <motion.div
            className="absolute w-[300px] h-[300px] rounded-full opacity-10 blur-[80px]"
            style={{ background: "#4f46e5", top: "50%", left: "50%" }}
            animate={{
              scale: [1, 1.2, 1],
              x: [0, -40, 0],
              y: [0, -30, 0],
            }}
            transition={{
              duration: 18,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 4,
            }}
          />
          {/* Fine grid overlay for depth */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
                linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
              `,
              backgroundSize: "60px 60px",
            }}
          />
          {/* Radial vignette */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at center, transparent 40%, rgba(3,15,28,0.7) 100%)",
            }}
          />
        </div>

        {/* Branding content */}
        <motion.div
          className="relative z-10 flex flex-col items-center text-center px-12 max-w-lg"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          {/* Logo */}
          <div className="mb-8" style={{ color: C.textPrimary }}>
            <SanitronLogo size={40} />
          </div>

          {/* Product Name */}
          <h1
            className="text-4xl mb-4"
            style={{
              fontFamily: FONT.heading,
              fontWeight: 580,
              color: C.textPrimary,
              letterSpacing: "-0.5px",
            }}
          >
            {branding.productName}
          </h1>

          {/* Tagline */}
          <p
            className="text-base leading-relaxed"
            style={{
              color: C.textSecondary,
              fontWeight: 400,
              maxWidth: "320px",
            }}
          >
            {branding.tagline}
          </p>

          {/* Decorative line */}
          <motion.div
            className="mt-8 h-px w-16"
            style={{
              background: `linear-gradient(90deg, transparent, ${C.brand}, transparent)`,
            }}
            animate={{ width: ["4rem", "6rem", "4rem"] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.div>
      </div>

      {/* ================================================================= */}
      {/* RIGHT SIDE — Login Form */}
      {/* ================================================================= */}
      <div className="w-full lg:w-1/2 xl:w-[45%] flex items-center justify-center px-6 py-12 sm:px-12">
        <motion.div
          className="w-full max-w-[400px]"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {/* Mobile logo (visible only on small screens) */}
          <div className="flex lg:hidden items-center gap-3 mb-10">
            <div style={{ color: C.textPrimary }}>
              <SanitronLogo size={28} />
            </div>
            <span
              className="text-xl"
              style={{
                fontFamily: FONT.heading,
                fontWeight: 580,
                color: C.textPrimary,
              }}
            >
              {branding.productName}
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <h2
              className="text-2xl mb-2"
              style={{
                fontFamily: FONT.heading,
                fontWeight: 580,
                color: C.textPrimary,
                letterSpacing: "-0.3px",
              }}
            >
              Sign in
            </h2>
            <p
              className="text-sm"
              style={{ color: C.textTertiary, fontWeight: 400 }}
            >
              Sign in to your account
            </p>
          </div>

          {/* Social Login Buttons */}
          <div className="flex gap-3 mb-6">
            {socialProviders.map((provider) => {
              const Icon = providerIcons[provider.icon];
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => onSocialLogin?.(provider.id)}
                  className="flex-1 flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-md transition-all duration-200 cursor-pointer"
                  style={{
                    background: C.buttonGhost,
                    border: `1px solid ${C.borderStandard}`,
                    color: C.textSecondary,
                    fontSize: "13px",
                    fontWeight: 510,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(255,255,255,0.08)";
                    e.currentTarget.style.borderColor =
                      "rgba(255,255,255,0.15)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = C.buttonGhost;
                    e.currentTarget.style.borderColor = C.borderStandard;
                  }}
                >
                  {Icon && <Icon />}
                  <span>{provider.name}</span>
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="flex-1 h-px"
              style={{ background: C.borderStandard }}
            />
            <span
              className="text-xs uppercase tracking-wider"
              style={{ color: C.textQuaternary, fontWeight: 510 }}
            >
              or
            </span>
            <div
              className="flex-1 h-px"
              style={{ background: C.borderStandard }}
            />
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-start gap-2.5 p-3 rounded-md"
                style={{
                  background: "rgba(239,68,68,0.08)",
                  border: "1px solid rgba(239,68,68,0.2)",
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={C.error}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 shrink-0"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" x2="12" y1="8" y2="12" />
                  <line x1="12" x2="12.01" y1="16" y2="16" />
                </svg>
                <span
                  className="text-sm"
                  style={{ color: C.error, fontWeight: 400 }}
                >
                  {error}
                </span>
              </motion.div>
            )}

            {/* Email Field */}
            <div>
              <label
                className="block text-xs mb-1.5"
                style={{ color: C.textSecondary, fontWeight: 510 }}
              >
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="name@company.com"
                autoComplete="email"
                className="w-full px-4 py-3 rounded-md text-sm outline-none transition-all duration-200"
                style={{
                  background: C.inputBg,
                  border: `1px solid ${C.borderStandard}`,
                  color: C.textPrimary,
                  fontWeight: 400,
                  fontFeatureSettings: FONT.features,
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderColor = C.brand;
                  e.currentTarget.style.boxShadow = `0 0 0 3px rgba(210,94,111,0.1)`;
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderColor = C.borderStandard;
                  e.currentTarget.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Password Field */}
            <div>
              <label
                className="block text-xs mb-1.5"
                style={{ color: C.textSecondary, fontWeight: 510 }}
              >
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full px-4 py-3 pr-10 rounded-md text-sm outline-none transition-all duration-200"
                  style={{
                    background: C.inputBg,
                    border: `1px solid ${C.borderStandard}`,
                    color: C.textPrimary,
                    fontWeight: 400,
                    fontFeatureSettings: FONT.features,
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = C.brand;
                    e.currentTarget.style.boxShadow = `0 0 0 3px rgba(210,94,111,0.1)`;
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = C.borderStandard;
                    e.currentTarget.style.boxShadow = "none";
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: C.textQuaternary }}
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
            </div>

            {/* Forgot Password */}
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => onForgotPassword?.()}
                className="text-xs cursor-pointer transition-colors duration-200"
                style={{ color: C.brand, fontWeight: 510 }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = C.brandHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = C.brand;
                }}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-md text-sm cursor-pointer transition-all duration-200 mt-2"
              style={{
                background: C.brand,
                color: "#ffffff",
                fontWeight: 590,
                border: "none",
                opacity: isLoading ? 0.7 : 1,
                letterSpacing: "-0.01em",
              }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
              onMouseEnter={(e) => {
                if (!isLoading)
                  e.currentTarget.style.background = C.brandHover;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = C.brand;
              }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.span
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full inline-block"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </motion.button>
          </form>

          {/* Admin Contact Hint */}
          <p
            className="mt-8 text-center text-xs"
            style={{ color: C.textQuaternary, fontWeight: 400 }}
          >
            No account?{" "}
            <a
              href={links.adminContact}
              className="transition-colors duration-200"
              style={{ color: C.textTertiary, fontWeight: 510 }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = C.textPrimary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = C.textTertiary;
              }}
            >
              Contact your administrator
            </a>
          </p>
        </motion.div>
      </div>
    </div>
  );
}

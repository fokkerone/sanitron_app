import { useState, useMemo } from "react";
import { motion } from "motion/react";
import {
  User,
  Mail,
  Phone,
  Building2,
  Shield,
  Bell,
  BellOff,
  Camera,
  Trash2,
  Lock,
  Key,
  Globe,
  Clock,
  Calendar,
  Sun,
  Moon,
  Monitor,
  Code2,
  ExternalLink,
  ClipboardList,
  AlertTriangle,
  CheckCircle2,
  LogIn,
  Settings,
  ChevronRight,
} from "lucide-react";
import type {
  ProfilePageProps,
  UserProfile,
  NotificationChannel,
  SeverityThreshold,
  ActivityLogEntry,
  ActivityAction,
} from "@/../product/sections/profile/types";

// ═══════════════════════════════════════════════════════
// Design Tokens (DESIGN.md)
// ═══════════════════════════════════════════════════════

const C = {
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  brand: "#5e6ad2",
  brandHover: "#828fff",
  accent: "#E76E80",
  security: "#7a7fad",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  surfaceBg: "rgba(255,255,255,0.02)",
  surfaceElevated: "rgba(255,255,255,0.04)",
  surfaceHover: "rgba(255,255,255,0.06)",
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
  mono: "Berkeley Mono, ui-monospace, SF Mono, Menlo, monospace",
};

// ═══════════════════════════════════════════════════════
// Helpers
// ═══════════════════════════════════════════════════════

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Gerade eben";
  if (mins < 60) return `vor ${mins} Min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `vor ${hours} Std`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `vor ${days} Tag${days > 1 ? "en" : ""}`;
  const months = Math.floor(days / 30);
  return `vor ${months} Monat${months > 1 ? "en" : ""}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

const CHANNEL_LABELS: Record<
  NotificationChannel,
  { label: string; icon: typeof Mail }
> = {
  email: { label: "E-Mail", icon: Mail },
  push: { label: "Push", icon: Bell },
  inApp: { label: "In-App", icon: Monitor },
};

const SEVERITY_OPTIONS: {
  value: SeverityThreshold;
  label: string;
  desc: string;
}[] = [
  { value: "info", label: "Info", desc: "Alle Benachrichtigungen" },
  { value: "warning", label: "Warnung", desc: "Warnungen + Kritisch" },
  { value: "critical", label: "Kritisch", desc: "Nur kritische Alerts" },
];

const ACTIVITY_ICONS: Record<
  ActivityAction,
  { icon: typeof ClipboardList; color: string }
> = {
  workorder_created: { icon: ClipboardList, color: C.brand },
  workorder_completed: { icon: CheckCircle2, color: C.success },
  alert_acknowledged: { icon: AlertTriangle, color: C.warning },
  alert_resolved: { icon: CheckCircle2, color: C.success },
  alert_muted: { icon: BellOff, color: C.textTertiary },
  profile_updated: { icon: User, color: C.brand },
  notification_settings_changed: { icon: Settings, color: C.textTertiary },
  password_changed: { icon: Lock, color: C.security },
  login: { icon: LogIn, color: C.textSecondary },
};

const THEME_ICONS: Record<string, typeof Sun> = {
  dark: Moon,
  light: Sun,
  system: Monitor,
};

// ═══════════════════════════════════════════════════════
// Sub-Components
// ═══════════════════════════════════════════════════════

function SectionCard({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      style={{
        background: C.surfaceBg,
        border: `1px solid ${C.borderStandard}`,
        borderRadius: 12,
        padding: "28px 28px",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
      }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof User;
  title: string;
  description?: string;
}) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <Icon size={18} color={C.textTertiary} strokeWidth={1.5} />
        <h2
          style={{
            fontFamily: FONT.heading,
            fontWeight: 580,
            fontSize: 20,
            color: C.textPrimary,
            margin: 0,
            letterSpacing: "-0.24px",
            lineHeight: 1.3,
          }}
        >
          {title}
        </h2>
      </div>
      {description && (
        <p
          style={{
            fontSize: 13,
            color: C.textTertiary,
            margin: "6px 0 0 28px",
            fontWeight: 400,
            lineHeight: 1.5,
          }}
        >
          {description}
        </p>
      )}
    </div>
  );
}

function FormField({
  label,
  value,
  onChange,
  type = "text",
  disabled,
}: {
  label: string;
  value: string;
  onChange?: (val: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: 12,
          fontWeight: 510,
          color: C.textTertiary,
          marginBottom: 6,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        readOnly={!onChange}
        disabled={disabled}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          width: "100%",
          background: disabled ? "transparent" : C.surfaceElevated,
          border: `1px solid ${disabled ? C.borderSubtle : C.borderStandard}`,
          borderRadius: 6,
          padding: "9px 12px",
          fontSize: 14,
          fontWeight: 400,
          color: disabled ? C.textQuaternary : C.textPrimary,
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
          outline: "none",
          transition: "border-color 0.15s",
          boxSizing: "border-box",
        }}
        onFocus={(e) => {
          if (!disabled) e.currentTarget.style.borderColor = C.brand;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = disabled
            ? C.borderSubtle
            : C.borderStandard;
        }}
      />
    </div>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange?: (val: string) => void;
}) {
  return (
    <div>
      <label
        style={{
          display: "block",
          fontSize: 12,
          fontWeight: 510,
          color: C.textTertiary,
          marginBottom: 6,
          letterSpacing: "0.02em",
          textTransform: "uppercase",
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
        }}
      >
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        style={{
          width: "100%",
          background: C.surfaceElevated,
          border: `1px solid ${C.borderStandard}`,
          borderRadius: 6,
          padding: "9px 12px",
          fontSize: 14,
          fontWeight: 400,
          color: C.textPrimary,
          fontFamily: FONT.family,
          fontFeatureSettings: FONT.features,
          outline: "none",
          cursor: "pointer",
          appearance: "none",
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a8f98' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 12px center",
          paddingRight: 32,
          boxSizing: "border-box",
        }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function Toggle({
  enabled,
  onChange,
}: {
  enabled: boolean;
  onChange?: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange?.(!enabled)}
      style={{
        width: 36,
        height: 20,
        borderRadius: 9999,
        border: "none",
        background: enabled ? C.brand : "rgba(255,255,255,0.08)",
        position: "relative",
        cursor: "pointer",
        transition: "background 0.2s ease",
        flexShrink: 0,
      }}
    >
      <div
        style={{
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: enabled ? "#fff" : C.textTertiary,
          position: "absolute",
          top: 3,
          left: enabled ? 19 : 3,
          transition: "left 0.2s ease, background 0.2s ease",
        }}
      />
    </button>
  );
}

function PrimaryButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 13,
        fontWeight: 510,
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: "#fff",
        background: disabled ? C.textQuaternary : C.brand,
        border: "none",
        borderRadius: 6,
        padding: "8px 18px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.5 : 1,
        transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.background = C.brandHover;
      }}
      onMouseLeave={(e) => {
        if (!disabled) e.currentTarget.style.background = C.brand;
      }}
    >
      {label}
    </button>
  );
}

function GhostButton({
  label,
  icon: Icon,
  onClick,
  danger,
}: {
  label: string;
  icon?: typeof User;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        fontWeight: 510,
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: danger ? C.error : C.textSecondary,
        background: C.surfaceElevated,
        border: `1px solid ${C.borderStandard}`,
        borderRadius: 6,
        padding: "6px 14px",
        cursor: "pointer",
        transition: "all 0.15s ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = C.surfaceHover;
        e.currentTarget.style.borderColor = danger
          ? C.error + "40"
          : C.brand + "40";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = C.surfaceElevated;
        e.currentTarget.style.borderColor = C.borderStandard;
      }}
    >
      {Icon && <Icon size={14} />}
      {label}
    </button>
  );
}

// ═══════════════════════════════════════════════════════
// ProfilePage Component
// ═══════════════════════════════════════════════════════

export function ProfilePage({
  user,
  notificationSettings,
  securitySettings,
  appSettings,
  activityLog,
  onSaveProfile,
  onUploadAvatar,
  onRemoveAvatar,
  onToggleNotification,
  onSeverityThresholdChange,
  onChangePassword,
  onToggle2FA,
  onChangeAppSetting,
  onActivityClick,
}: ProfilePageProps) {
  // Local form state for profile editing
  const [profileForm, setProfileForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
  });

  // Password form state
  const [passwordForm, setPasswordForm] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const passwordValid =
    passwordForm.current.length > 0 &&
    passwordForm.new.length >= 8 &&
    passwordForm.new === passwordForm.confirm;

  const profileChanged =
    profileForm.firstName !== user.firstName ||
    profileForm.lastName !== user.lastName ||
    profileForm.email !== user.email ||
    profileForm.phone !== user.phone;

  return (
    <div
      style={{
        maxWidth: 720,
        margin: "0 auto",
        padding: "28px 24px 64px",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
      }}
    >
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        style={{ marginBottom: 32 }}
      >
        <h1
          style={{
            fontFamily: FONT.heading,
            fontWeight: 580,
            fontSize: 26,
            color: C.textPrimary,
            margin: 0,
            letterSpacing: "-0.4px",
            lineHeight: 1.2,
          }}
        >
          Profil & Einstellungen
        </h1>
        <p
          style={{
            fontSize: 14,
            color: C.textTertiary,
            margin: "6px 0 0",
            fontWeight: 400,
          }}
        >
          Verwalte dein Konto, Benachrichtigungen und App-Einstellungen.
        </p>
      </motion.div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {/* ═════════════════════════════════════════════ */}
        {/* Section 1: Personal Data */}
        {/* ═════════════════════════════════════════════ */}
        <SectionCard delay={0.05}>
          <SectionHeading
            icon={User}
            title='Persönliche Daten'
            description='Dein Name, E-Mail und Kontaktdaten.'
          />

          {/* Avatar row — inspired by nav.jpg */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              marginBottom: 24,
              padding: "16px 20px",
              background: C.surfaceElevated,
              borderRadius: 10,
              border: `1px solid ${C.borderSubtle}`,
            }}
          >
            {/* Avatar */}
            <div style={{ position: "relative", flexShrink: 0 }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: "50%",
                  overflow: "hidden",
                  border: `2px solid ${C.borderStandard}`,
                  boxShadow: `0 0 0 4px rgba(94,106,210,0.1)`,
                }}
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={`${user.firstName} ${user.lastName}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: `linear-gradient(135deg, ${C.brand}, ${C.security})`,
                      fontSize: 24,
                      fontWeight: 590,
                      color: "#fff",
                      fontFamily: FONT.heading,
                    }}
                  >
                    {user.initials}
                  </div>
                )}
              </div>
            </div>

            {/* User info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: 18,
                  fontWeight: 580,
                  fontFamily: FONT.heading,
                  color: C.textPrimary,
                  lineHeight: 1.3,
                  letterSpacing: "-0.2px",
                }}
              >
                {user.firstName} {user.lastName}
              </div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 510,
                  color: C.brand,
                  marginTop: 2,
                }}
              >
                {user.role}
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: C.textQuaternary,
                  marginTop: 4,
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Building2 size={12} />
                {user.organization} · Mitglied seit {formatDate(user.joinedAt)}
              </div>
            </div>

            {/* Avatar actions */}
            <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
              <GhostButton
                label='Ändern'
                icon={Camera}
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "image/*";
                  input.onchange = (e) => {
                    const file = (e.target as HTMLInputElement).files?.[0];
                    if (file) onUploadAvatar?.(file);
                  };
                  input.click();
                }}
              />
              <GhostButton
                label='Entfernen'
                icon={Trash2}
                onClick={() => onRemoveAvatar?.()}
                danger
              />
            </div>
          </div>

          {/* Form fields */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 14,
            }}
          >
            <FormField
              label='Vorname'
              value={profileForm.firstName}
              onChange={(v) => setProfileForm((p) => ({ ...p, firstName: v }))}
            />
            <FormField
              label='Nachname'
              value={profileForm.lastName}
              onChange={(v) => setProfileForm((p) => ({ ...p, lastName: v }))}
            />
            <FormField
              label='E-Mail'
              value={profileForm.email}
              type='email'
              onChange={(v) => setProfileForm((p) => ({ ...p, email: v }))}
            />
            <FormField
              label='Telefon'
              value={profileForm.phone}
              type='tel'
              onChange={(v) => setProfileForm((p) => ({ ...p, phone: v }))}
            />
            <FormField label='Rolle' value={user.role} disabled />
            <FormField
              label='Organisation'
              value={user.organization}
              disabled
            />
          </div>

          <div
            style={{
              marginTop: 18,
              display: "flex",
              justifyContent: "flex-end",
            }}
          >
            <PrimaryButton
              label='Änderungen speichern'
              disabled={!profileChanged}
              onClick={() => onSaveProfile?.(profileForm)}
            />
          </div>
        </SectionCard>

        {/* ═════════════════════════════════════════════ */}
        {/* Section 2: Notifications */}
        {/* ═════════════════════════════════════════════ */}
        <SectionCard delay={0.1}>
          <SectionHeading
            icon={Bell}
            title='Benachrichtigungen'
            description='Wähle, wie und wann du benachrichtigt wirst.'
          />

          {/* Toggle grid */}
          <div
            style={{
              border: `1px solid ${C.borderSubtle}`,
              borderRadius: 8,
              overflow: "hidden",
            }}
          >
            {/* Header row */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 80px 80px 80px",
                padding: "10px 16px",
                background: C.surfaceElevated,
                borderBottom: `1px solid ${C.borderSubtle}`,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 510,
                  color: C.textQuaternary,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em",
                }}
              >
                Alert-Typ
              </span>
              {notificationSettings.channels.map((ch) => {
                const cfg = CHANNEL_LABELS[ch];
                return (
                  <span
                    key={ch}
                    style={{
                      fontSize: 11,
                      fontWeight: 510,
                      color: C.textQuaternary,
                      textTransform: "uppercase",
                      letterSpacing: "0.04em",
                      textAlign: "center",
                    }}
                  >
                    {cfg.label}
                  </span>
                );
              })}
            </div>

            {/* Rows */}
            {notificationSettings.alertTypes.map((at, i) => (
              <div
                key={at.type}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 80px 80px 80px",
                  alignItems: "center",
                  padding: "10px 16px",
                  borderBottom:
                    i < notificationSettings.alertTypes.length - 1
                      ? `1px solid ${C.borderSubtle}`
                      : "none",
                  transition: "background 0.1s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = C.surfaceElevated;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 510,
                    color: C.textSecondary,
                  }}
                >
                  {at.label}
                </span>
                {(["email", "push", "inApp"] as NotificationChannel[]).map(
                  (ch) => (
                    <div
                      key={ch}
                      style={{
                        display: "flex",
                        justifyContent: "center",
                      }}
                    >
                      <Toggle
                        enabled={at[ch]}
                        onChange={(v) => onToggleNotification?.(at.type, ch, v)}
                      />
                    </div>
                  ),
                )}
              </div>
            ))}
          </div>

          {/* Severity threshold */}
          <div style={{ marginTop: 20 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 510,
                color: C.textTertiary,
                marginBottom: 8,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Schweregrad-Schwelle
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              {SEVERITY_OPTIONS.map((opt) => {
                const isActive =
                  notificationSettings.severityThreshold === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => onSeverityThresholdChange?.(opt.value)}
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      background: isActive
                        ? "rgba(94,106,210,0.12)"
                        : C.surfaceElevated,
                      border: `1px solid ${
                        isActive ? "rgba(94,106,210,0.3)" : C.borderSubtle
                      }`,
                      borderRadius: 8,
                      cursor: "pointer",
                      textAlign: "left",
                      fontFamily: FONT.family,
                      fontFeatureSettings: FONT.features,
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 510,
                        color: isActive ? C.textPrimary : C.textSecondary,
                      }}
                    >
                      {opt.label}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: C.textQuaternary,
                        marginTop: 2,
                      }}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </SectionCard>

        {/* ═════════════════════════════════════════════ */}
        {/* Section 3: Security */}
        {/* ═════════════════════════════════════════════ */}
        <SectionCard delay={0.15}>
          <SectionHeading
            icon={Shield}
            title='Sicherheit'
            description='Passwort und Zwei-Faktor-Authentifizierung.'
          />

          {/* 2FA Toggle */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 16px",
              background: C.surfaceElevated,
              border: `1px solid ${C.borderSubtle}`,
              borderRadius: 8,
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  background: securitySettings.twoFactorEnabled
                    ? "rgba(16,185,129,0.12)"
                    : "rgba(255,255,255,0.04)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: `1px solid ${
                    securitySettings.twoFactorEnabled
                      ? "rgba(16,185,129,0.2)"
                      : C.borderSubtle
                  }`,
                }}
              >
                <Key
                  size={18}
                  color={
                    securitySettings.twoFactorEnabled
                      ? C.success
                      : C.textQuaternary
                  }
                />
              </div>
              <div>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 510,
                    color: C.textPrimary,
                  }}
                >
                  Zwei-Faktor-Authentifizierung
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: securitySettings.twoFactorEnabled
                      ? C.success
                      : C.textQuaternary,
                    marginTop: 1,
                    fontWeight: 510,
                  }}
                >
                  {securitySettings.twoFactorEnabled
                    ? "Aktiviert"
                    : "Nicht aktiviert"}
                </div>
              </div>
            </div>
            <Toggle
              enabled={securitySettings.twoFactorEnabled}
              onChange={(v) => onToggle2FA?.(v)}
            />
          </div>

          {/* Password change */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                fontSize: 12,
                color: C.textQuaternary,
                marginBottom: 2,
              }}
            >
              Letzte Änderung: {formatDate(securitySettings.lastPasswordChange)}{" "}
              · {securitySettings.activeSessions} aktive Session
              {securitySettings.activeSessions !== 1 ? "s" : ""}
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: 12,
              }}
            >
              <FormField
                label='Aktuelles Passwort'
                value={passwordForm.current}
                type='password'
                onChange={(v) => setPasswordForm((p) => ({ ...p, current: v }))}
              />
              <FormField
                label='Neues Passwort'
                value={passwordForm.new}
                type='password'
                onChange={(v) => setPasswordForm((p) => ({ ...p, new: v }))}
              />
              <FormField
                label='Passwort bestätigen'
                value={passwordForm.confirm}
                type='password'
                onChange={(v) => setPasswordForm((p) => ({ ...p, confirm: v }))}
              />
            </div>
            {passwordForm.new.length > 0 && passwordForm.new.length < 8 && (
              <div
                style={{
                  fontSize: 11,
                  color: C.warning,
                  fontWeight: 510,
                }}
              >
                Mindestens 8 Zeichen erforderlich
              </div>
            )}
            {passwordForm.confirm.length > 0 &&
              passwordForm.new !== passwordForm.confirm && (
                <div
                  style={{
                    fontSize: 11,
                    color: C.error,
                    fontWeight: 510,
                  }}
                >
                  Passwörter stimmen nicht überein
                </div>
              )}
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <PrimaryButton
                label='Passwort ändern'
                disabled={!passwordValid}
                onClick={() => {
                  onChangePassword?.(passwordForm.current, passwordForm.new);
                  setPasswordForm({ current: "", new: "", confirm: "" });
                }}
              />
            </div>
          </div>
        </SectionCard>

        {/* ═════════════════════════════════════════════ */}
        {/* Section 4: App Settings */}
        {/* ═════════════════════════════════════════════ */}
        <SectionCard delay={0.2}>
          <SectionHeading
            icon={Settings}
            title='App-Einstellungen'
            description='Sprache, Zeitzone und Theme.'
          />

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 14,
              marginBottom: 20,
            }}
          >
            <SelectField
              label='Sprache'
              value={appSettings.language}
              options={appSettings.languageOptions}
              onChange={(v) => onChangeAppSetting?.("language", v)}
            />
            <SelectField
              label='Zeitzone'
              value={appSettings.timezone}
              options={appSettings.timezoneOptions}
              onChange={(v) => onChangeAppSetting?.("timezone", v)}
            />
            <SelectField
              label='Datumsformat'
              value={appSettings.dateFormat}
              options={appSettings.dateFormatOptions}
              onChange={(v) => onChangeAppSetting?.("dateFormat", v)}
            />
          </div>

          {/* Theme switcher */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 510,
                color: C.textTertiary,
                marginBottom: 8,
                letterSpacing: "0.02em",
                textTransform: "uppercase",
              }}
            >
              Theme
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              {appSettings.themeOptions.map((opt) => {
                const isActive = appSettings.theme === opt.value;
                const ThemeIcon = THEME_ICONS[opt.value] || Monitor;
                return (
                  <button
                    key={opt.value}
                    onClick={() => onChangeAppSetting?.("theme", opt.value)}
                    style={{
                      flex: 1,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      padding: "10px 14px",
                      background: isActive
                        ? "rgba(94,106,210,0.12)"
                        : C.surfaceElevated,
                      border: `1px solid ${
                        isActive ? "rgba(94,106,210,0.3)" : C.borderSubtle
                      }`,
                      borderRadius: 8,
                      cursor: "pointer",
                      fontFamily: FONT.family,
                      fontFeatureSettings: FONT.features,
                      fontSize: 13,
                      fontWeight: 510,
                      color: isActive ? C.textPrimary : C.textTertiary,
                      transition: "all 0.15s ease",
                    }}
                  >
                    <ThemeIcon size={16} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </SectionCard>

        {/* ═════════════════════════════════════════════ */}
        {/* Section 5: API & Integrations */}
        {/* ═════════════════════════════════════════════ */}
        <SectionCard delay={0.25}>
          <SectionHeading
            icon={Code2}
            title='API & Integrationen'
            description='Zugang zur Sanitron REST API.'
          />

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "18px 20px",
              background: C.surfaceElevated,
              border: `1px solid ${C.borderSubtle}`,
              borderRadius: 8,
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: "rgba(94,106,210,0.08)",
                border: `1px solid rgba(94,106,210,0.15)`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              <Code2 size={22} color={C.brand} />
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 510,
                  color: C.textPrimary,
                  marginBottom: 3,
                }}
              >
                Sanitron REST API
              </div>
              <div
                style={{
                  fontSize: 13,
                  color: C.textTertiary,
                  lineHeight: 1.5,
                }}
              >
                Greife programmatisch auf Turbinen-Daten, Alerts und Workorders
                zu. API-Keys können über den Support angefragt werden.
              </div>
            </div>
            <button
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 13,
                fontWeight: 510,
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
                color: C.brand,
                background: "transparent",
                border: "none",
                cursor: "pointer",
                padding: "6px 0",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.textDecoration = "underline";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.textDecoration = "none";
              }}
            >
              Dokumentation
              <ExternalLink size={13} style={{ opacity: 0.6 }} />
            </button>
          </div>
        </SectionCard>

        {/* ═════════════════════════════════════════════ */}
        {/* Section 6: Activity Log */}
        {/* ═════════════════════════════════════════════ */}
        <SectionCard delay={0.3}>
          <SectionHeading
            icon={Clock}
            title='Aktivitätshistorie'
            description='Deine letzten Aktionen auf der Plattform.'
          />

          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            {activityLog.map((entry, i) => {
              const cfg = ACTIVITY_ICONS[entry.action] || {
                icon: ChevronRight,
                color: C.textTertiary,
              };
              const Icon = cfg.icon;
              const isLast = i === activityLog.length - 1;

              return (
                <div
                  key={entry.id}
                  style={{
                    display: "flex",
                    gap: 14,
                    position: "relative",
                  }}
                >
                  {/* Timeline line */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      width: 28,
                      flexShrink: 0,
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: 8,
                        background: cfg.color + "15",
                        border: `1px solid ${cfg.color}25`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <Icon size={14} color={cfg.color} />
                    </div>
                    {!isLast && (
                      <div
                        style={{
                          width: 1,
                          flex: 1,
                          background: C.borderSubtle,
                          minHeight: 12,
                        }}
                      />
                    )}
                  </div>

                  {/* Content */}
                  <div
                    style={{
                      flex: 1,
                      paddingBottom: isLast ? 0 : 16,
                      minWidth: 0,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 510,
                          color: C.textSecondary,
                        }}
                      >
                        {entry.label}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          color: C.textQuaternary,
                          fontVariantNumeric: "tabular-nums",
                          flexShrink: 0,
                        }}
                      >
                        {timeAgo(entry.timestamp)}
                      </span>
                    </div>
                    {entry.targetLabel && (
                      <button
                        onClick={() => onActivityClick?.(entry)}
                        disabled={!entry.targetId}
                        style={{
                          fontSize: 12,
                          color: entry.targetId ? C.brand : C.textQuaternary,
                          background: "transparent",
                          border: "none",
                          cursor: entry.targetId ? "pointer" : "default",
                          padding: 0,
                          marginTop: 2,
                          fontFamily: FONT.family,
                          fontFeatureSettings: FONT.features,
                          fontWeight: 400,
                          textDecoration: "none",
                        }}
                        onMouseEnter={(e) => {
                          if (entry.targetId)
                            e.currentTarget.style.textDecoration = "underline";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.textDecoration = "none";
                        }}
                      >
                        {entry.targetLabel}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}

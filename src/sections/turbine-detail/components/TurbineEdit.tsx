import { useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, Save, X } from "lucide-react";
import type {
  TurbineEditProps,
  TurbineStammdaten,
} from "@/../product/sections/turbine-detail/types";

// ═══════════════════════════════════════════════════════
// Design Tokens
// ═══════════════════════════════════════════════════════

const C = {
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  brand: "#5e6ad2",
  borderSubtle: "rgba(255,255,255,0.05)",
  borderStandard: "rgba(255,255,255,0.08)",
  surfaceBg: "rgba(255,255,255,0.02)",
  error: "#ef4444",
};

const FONT = {
  family: 'Inter Variable, "Inter", system-ui, sans-serif',
  features: '"cv01", "ss03"',
  heading: 'Quicksand, "Inter Variable", system-ui, sans-serif',
};

// ═══════════════════════════════════════════════════════
// Form Field
// ═══════════════════════════════════════════════════════

function FormField({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  mono = false,
}: {
  label: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: string;
  disabled?: boolean;
  mono?: boolean;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label
        style={{
          fontSize: "12px",
          fontWeight: 510,
          color: C.textTertiary,
          letterSpacing: "0.01em",
        }}
      >
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        style={{
          background: disabled
            ? "rgba(255,255,255,0.01)"
            : "rgba(255,255,255,0.02)",
          border: `1px solid ${C.borderStandard}`,
          borderRadius: "8px",
          padding: "10px 14px",
          fontSize: "14px",
          fontWeight: 400,
          color: disabled ? C.textQuaternary : C.textPrimary,
          fontFamily: mono
            ? "Berkeley Mono, ui-monospace, monospace"
            : FONT.family,
          fontFeatureSettings: mono ? "normal" : FONT.features,
          outline: "none",
          transition: "border-color 0.15s ease",
          cursor: disabled ? "not-allowed" : "text",
        }}
        onFocus={(e) => {
          if (!disabled)
            e.currentTarget.style.borderColor = "rgba(255,255,255,0.15)";
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = C.borderStandard;
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// TurbineEdit Component
// ═══════════════════════════════════════════════════════

export function TurbineEdit({
  turbine,
  stammdaten,
  onSave,
  onCancel,
}: TurbineEditProps) {
  const [form, setForm] = useState<TurbineStammdaten>({ ...stammdaten });

  const updateField = (
    key: keyof TurbineStammdaten,
    value: string | number,
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    const changed: Partial<TurbineStammdaten> = {};
    for (const key of Object.keys(form) as (keyof TurbineStammdaten)[]) {
      if (form[key] !== stammdaten[key]) {
        (changed as any)[key] = form[key];
      }
    }
    onSave?.(turbine.id, changed);
  };

  const hasChanges = JSON.stringify(form) !== JSON.stringify(stammdaten);

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textSecondary,
      }}
    >
      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "20px 24px 60px",
        }}
      >
        {/* Top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "24px",
          }}
        >
          <button
            onClick={onCancel}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(255,255,255,0.04)",
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "8px",
              padding: "6px 14px",
              fontSize: "13px",
              fontWeight: 510,
              color: C.textSecondary,
              cursor: "pointer",
              fontFamily: FONT.family,
              fontFeatureSettings: FONT.features,
            }}
          >
            <ArrowLeft size={14} />
            Abbrechen
          </button>
          <button
            onClick={handleSave}
            disabled={!hasChanges}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              background: hasChanges ? C.brand : "rgba(255,255,255,0.04)",
              border: "none",
              borderRadius: "8px",
              padding: "8px 20px",
              fontSize: "13px",
              fontWeight: 510,
              color: hasChanges ? "#ffffff" : C.textQuaternary,
              cursor: hasChanges ? "pointer" : "not-allowed",
              fontFamily: FONT.family,
              fontFeatureSettings: FONT.features,
              transition: "all 0.15s ease",
            }}
          >
            <Save size={14} />
            Speichern
          </button>
        </div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          style={{ marginBottom: "32px" }}
        >
          <h1
            style={{
              fontFamily: FONT.heading,
              fontSize: "clamp(24px, 3.5vw, 36px)",
              fontWeight: 580,
              color: C.textPrimary,
              lineHeight: 1.15,
              letterSpacing: "-0.7px",
              margin: 0,
              marginBottom: "4px",
            }}
          >
            {turbine.name} bearbeiten
          </h1>
          <p
            style={{
              fontSize: "13px",
              color: C.textTertiary,
              margin: 0,
            }}
          >
            Stammdaten und Konfiguration der Turbine anpassen
          </p>
        </motion.div>

        {/* Form sections */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.06 }}
        >
          {/* === Geräteinformation === */}
          <div
            style={{
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "12px",
              padding: "24px",
              marginBottom: "16px",
            }}
          >
            <h3
              style={{
                fontFamily: FONT.heading,
                fontSize: "16px",
                fontWeight: 590,
                color: C.textPrimary,
                letterSpacing: "-0.2px",
                margin: 0,
                marginBottom: "20px",
              }}
            >
              Geräteinformation
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              <FormField
                label='Modell'
                value={form.model}
                onChange={(v) => updateField("model", v)}
              />
              <FormField
                label='Seriennummer'
                value={form.serialNumber}
                onChange={(v) => updateField("serialNumber", v)}
                mono
              />
              <FormField
                label='Installationsdatum'
                value={form.installedAt}
                onChange={(v) => updateField("installedAt", v)}
                type='date'
              />
              <FormField
                label='Firmware-Version'
                value={form.firmwareVersion}
                onChange={(v) => updateField("firmwareVersion", v)}
                mono
              />
            </div>
          </div>

          {/* === Leistungsdaten === */}
          <div
            style={{
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "12px",
              padding: "24px",
              marginBottom: "16px",
            }}
          >
            <h3
              style={{
                fontFamily: FONT.heading,
                fontSize: "16px",
                fontWeight: 590,
                color: C.textPrimary,
                letterSpacing: "-0.2px",
                margin: 0,
                marginBottom: "20px",
              }}
            >
              Leistungsdaten
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              <FormField
                label='Nennleistung (kW)'
                value={form.nominalPowerKw}
                onChange={(v) =>
                  updateField("nominalPowerKw", parseFloat(v) || 0)
                }
                type='number'
              />
              <FormField
                label='Nenndurchfluss (l/s)'
                value={form.nominalFlowLps}
                onChange={(v) =>
                  updateField("nominalFlowLps", parseFloat(v) || 0)
                }
                type='number'
              />
            </div>
          </div>

          {/* === Wartung === */}
          <div
            style={{
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "12px",
              padding: "24px",
              marginBottom: "16px",
            }}
          >
            <h3
              style={{
                fontFamily: FONT.heading,
                fontSize: "16px",
                fontWeight: 590,
                color: C.textPrimary,
                letterSpacing: "-0.2px",
                margin: 0,
                marginBottom: "20px",
              }}
            >
              Wartung & Garantie
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              <FormField
                label='Letzte Wartung'
                value={form.lastServiceDate}
                onChange={(v) => updateField("lastServiceDate", v)}
                type='date'
              />
              <FormField
                label='Garantie bis'
                value={form.warrantyExpires}
                onChange={(v) => updateField("warrantyExpires", v)}
                type='date'
              />
            </div>
          </div>

          {/* === Standort === */}
          <div
            style={{
              background: C.surfaceBg,
              border: `1px solid ${C.borderStandard}`,
              borderRadius: "12px",
              padding: "24px",
              marginBottom: "16px",
            }}
          >
            <h3
              style={{
                fontFamily: FONT.heading,
                fontSize: "16px",
                fontWeight: 590,
                color: C.textPrimary,
                letterSpacing: "-0.2px",
                margin: 0,
                marginBottom: "20px",
              }}
            >
              GPS-Koordinaten
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
              }}
            >
              <FormField
                label='Breitengrad'
                value={form.latitude}
                onChange={(v) => updateField("latitude", parseFloat(v) || 0)}
                type='number'
                mono
              />
              <FormField
                label='Längengrad'
                value={form.longitude}
                onChange={(v) => updateField("longitude", parseFloat(v) || 0)}
                type='number'
                mono
              />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

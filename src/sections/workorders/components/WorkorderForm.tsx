import { useState, useCallback, useMemo } from "react";
import { motion } from "motion/react";
import { Save, X, Plus, Trash2 } from "lucide-react";
import type {
  WorkorderFormProps,
  WorkorderFormData,
  WorkorderStatus,
  WorkorderPriority,
} from "@/../product/sections/workorders/types";

// ═══════════════════════════════════════════════════════
// Design Tokens
// ═══════════════════════════════════════════════════════

const C = {
  textPrimary: "#f7f8f8",
  textSecondary: "#d0d6e0",
  textTertiary: "#8a8f98",
  textQuaternary: "#62666d",
  brand: "#5e6ad2",
  accent: "#E76E80",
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

const STATUS_OPTIONS: { value: WorkorderStatus; label: string }[] = [
  { value: "open", label: "Offen" },
  { value: "scheduled", label: "Geplant" },
  { value: "in_progress", label: "In Arbeit" },
  { value: "completed", label: "Erledigt" },
  { value: "cancelled", label: "Abgebrochen" },
];

const PRIORITY_OPTIONS: { value: WorkorderPriority; label: string }[] = [
  { value: "critical", label: "Kritisch" },
  { value: "high", label: "Hoch" },
  { value: "medium", label: "Mittel" },
  { value: "low", label: "Niedrig" },
];

// Shared input style
const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.02)",
  border: `1px solid ${C.borderStandard}`,
  borderRadius: "8px",
  padding: "9px 14px",
  fontSize: "13px",
  fontWeight: 510,
  color: C.textSecondary,
  outline: "none",
  fontFamily: FONT.family,
  fontFeatureSettings: FONT.features,
};

const labelStyle: React.CSSProperties = {
  fontSize: "12px",
  fontWeight: 510,
  color: C.textTertiary,
  marginBottom: "6px",
  display: "block",
  textTransform: "uppercase",
  letterSpacing: "0.04em",
};

// ═══════════════════════════════════════════════════════
// WorkorderForm Component
// ═══════════════════════════════════════════════════════

export function WorkorderForm({
  workorder,
  technicians,
  turbines,
  onSave,
  onCancel,
}: WorkorderFormProps) {
  const isEdit = !!workorder;

  const [title, setTitle] = useState(workorder?.title ?? "");
  const [description, setDescription] = useState(workorder?.description ?? "");
  const [status, setStatus] = useState<WorkorderStatus>(
    workorder?.status ?? "open",
  );
  const [priority, setPriority] = useState<WorkorderPriority>(
    workorder?.priority ?? "medium",
  );
  const [turbineId, setTurbineId] = useState(workorder?.turbineId ?? "");
  const [assigneeIds, setAssigneeIds] = useState<string[]>(
    workorder?.assignees.map((a) => a.id) ?? [],
  );
  const [scheduledStart, setScheduledStart] = useState(
    workorder?.scheduledStart ?? "",
  );
  const [scheduledEnd, setScheduledEnd] = useState(
    workorder?.scheduledEnd ?? "",
  );
  const [materials, setMaterials] = useState<
    { name: string; articleNo: string; quantity: number; unit: string }[]
  >(
    workorder?.materials.map((m) => ({
      name: m.name,
      articleNo: m.articleNo,
      quantity: m.quantity,
      unit: m.unit,
    })) ?? [],
  );

  const toggleTechnician = useCallback((id: string) => {
    setAssigneeIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }, []);

  const addMaterial = useCallback(() => {
    setMaterials((prev) => [
      ...prev,
      { name: "", articleNo: "", quantity: 1, unit: "Stk" },
    ]);
  }, []);

  const removeMaterial = useCallback((index: number) => {
    setMaterials((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const updateMaterial = useCallback(
    (
      index: number,
      field: keyof (typeof materials)[0],
      value: string | number,
    ) => {
      setMaterials((prev) =>
        prev.map((m, i) => (i === index ? { ...m, [field]: value } : m)),
      );
    },
    [],
  );

  const handleSubmit = useCallback(() => {
    const data: WorkorderFormData = {
      title,
      description,
      status,
      priority,
      turbineId,
      assigneeIds,
      scheduledStart,
      scheduledEnd,
      materials,
    };
    onSave?.(data);
  }, [
    title,
    description,
    status,
    priority,
    turbineId,
    assigneeIds,
    scheduledStart,
    scheduledEnd,
    materials,
    onSave,
  ]);

  const isValid =
    title.trim() &&
    turbineId &&
    assigneeIds.length > 0 &&
    scheduledStart &&
    scheduledEnd;

  return (
    <div
      style={{
        width: "100%",
        fontFamily: FONT.family,
        fontFeatureSettings: FONT.features,
        color: C.textSecondary,
      }}
    >
      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "24px" }}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <h1
            style={{
              fontFamily: FONT.heading,
              fontSize: "clamp(24px, 4vw, 32px)",
              fontWeight: 580,
              color: C.textPrimary,
              lineHeight: 1.15,
              letterSpacing: "-0.6px",
              margin: "0 0 24px 0",
            }}
          >
            {isEdit ? "Workorder bearbeiten" : "Neue Workorder"}
          </h1>
        </motion.div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          {/* Title */}
          <div>
            <label style={labelStyle}>Titel *</label>
            <input
              type='text'
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder='Wartung, Reparatur, Inspektion...'
              style={inputStyle}
            />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>Beschreibung</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder='Detaillierte Beschreibung der Aufgabe...'
              rows={3}
              style={{ ...inputStyle, resize: "vertical", minHeight: "80px" }}
            />
          </div>

          {/* Status + Priority row */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <div>
              <label style={labelStyle}>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as WorkorderStatus)}
                style={{ ...inputStyle, cursor: "pointer", appearance: "none" }}
              >
                {STATUS_OPTIONS.map((o) => (
                  <option
                    key={o.value}
                    value={o.value}
                    style={{ background: "#0A1219", color: C.textSecondary }}
                  >
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priorität *</label>
              <select
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as WorkorderPriority)
                }
                style={{ ...inputStyle, cursor: "pointer", appearance: "none" }}
              >
                {PRIORITY_OPTIONS.map((o) => (
                  <option
                    key={o.value}
                    value={o.value}
                    style={{ background: "#0A1219", color: C.textSecondary }}
                  >
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Turbine */}
          <div>
            <label style={labelStyle}>Turbine *</label>
            <select
              value={turbineId}
              onChange={(e) => setTurbineId(e.target.value)}
              style={{ ...inputStyle, cursor: "pointer", appearance: "none" }}
            >
              <option
                value=''
                style={{ background: "#0A1219", color: C.textQuaternary }}
              >
                Turbine auswählen...
              </option>
              {turbines.map((t) => (
                <option
                  key={t.id}
                  value={t.id}
                  style={{ background: "#0A1219", color: C.textSecondary }}
                >
                  {t.name} — {t.siteName}
                </option>
              ))}
            </select>
          </div>

          {/* Dates */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px",
            }}
          >
            <div>
              <label style={labelStyle}>Geplanter Start *</label>
              <input
                type='date'
                value={scheduledStart}
                onChange={(e) => setScheduledStart(e.target.value)}
                style={{ ...inputStyle, cursor: "pointer" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Geplantes Ende *</label>
              <input
                type='date'
                value={scheduledEnd}
                onChange={(e) => setScheduledEnd(e.target.value)}
                style={{ ...inputStyle, cursor: "pointer" }}
              />
            </div>
          </div>

          {/* Techniker */}
          <div>
            <label style={labelStyle}>Techniker *</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {technicians.map((t) => {
                const selected = assigneeIds.includes(t.id);
                return (
                  <button
                    key={t.id}
                    onClick={() => toggleTechnician(t.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "6px 12px",
                      borderRadius: "9999px",
                      border: `1px solid ${selected ? C.brand : C.borderStandard}`,
                      background: selected
                        ? "rgba(94,106,210,0.12)"
                        : "rgba(255,255,255,0.02)",
                      color: selected ? C.brand : C.textTertiary,
                      fontSize: "12px",
                      fontWeight: 510,
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                      fontFamily: FONT.family,
                      fontFeatureSettings: FONT.features,
                    }}
                  >
                    <img
                      src={t.avatarUrl}
                      alt={t.name}
                      style={{
                        width: "20px",
                        height: "20px",
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                    {t.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Materials */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "8px",
              }}
            >
              <label style={{ ...labelStyle, margin: 0 }}>Materialien</label>
              <button
                onClick={addMaterial}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 10px",
                  borderRadius: "6px",
                  border: `1px solid ${C.borderSubtle}`,
                  background: "transparent",
                  color: C.textTertiary,
                  fontSize: "11px",
                  fontWeight: 510,
                  cursor: "pointer",
                  fontFamily: FONT.family,
                }}
              >
                <Plus size={12} /> Hinzufügen
              </button>
            </div>
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              {materials.map((m, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 120px 60px 60px 32px",
                    gap: "8px",
                    alignItems: "center",
                  }}
                >
                  <input
                    type='text'
                    placeholder='Material'
                    value={m.name}
                    onChange={(e) => updateMaterial(i, "name", e.target.value)}
                    style={{ ...inputStyle, padding: "7px 10px" }}
                  />
                  <input
                    type='text'
                    placeholder='Art.-Nr.'
                    value={m.articleNo}
                    onChange={(e) =>
                      updateMaterial(i, "articleNo", e.target.value)
                    }
                    style={{
                      ...inputStyle,
                      padding: "7px 10px",
                      fontSize: "12px",
                    }}
                  />
                  <input
                    type='number'
                    min={1}
                    value={m.quantity}
                    onChange={(e) =>
                      updateMaterial(i, "quantity", Number(e.target.value))
                    }
                    style={{
                      ...inputStyle,
                      padding: "7px 10px",
                      textAlign: "center",
                    }}
                  />
                  <input
                    type='text'
                    placeholder='Einheit'
                    value={m.unit}
                    onChange={(e) => updateMaterial(i, "unit", e.target.value)}
                    style={{
                      ...inputStyle,
                      padding: "7px 10px",
                      fontSize: "12px",
                    }}
                  />
                  <button
                    onClick={() => removeMaterial(i)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "28px",
                      height: "28px",
                      borderRadius: "6px",
                      border: `1px solid ${C.borderSubtle}`,
                      background: "transparent",
                      color: C.textQuaternary,
                      cursor: "pointer",
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              {materials.length === 0 && (
                <div
                  style={{
                    padding: "16px",
                    textAlign: "center",
                    fontSize: "12px",
                    color: C.textQuaternary,
                    border: `1px dashed ${C.borderSubtle}`,
                    borderRadius: "8px",
                  }}
                >
                  Noch keine Materialien
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "10px",
              paddingTop: "8px",
              borderTop: `1px solid ${C.borderSubtle}`,
            }}
          >
            <button
              onClick={() => onCancel?.()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 20px",
                borderRadius: "8px",
                border: `1px solid ${C.borderStandard}`,
                background: "rgba(255,255,255,0.03)",
                color: C.textTertiary,
                fontSize: "13px",
                fontWeight: 510,
                cursor: "pointer",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
              }}
            >
              <X size={14} /> Abbrechen
            </button>
            <button
              onClick={handleSubmit}
              disabled={!isValid}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "8px 20px",
                borderRadius: "8px",
                border: "none",
                background: isValid ? C.brand : "rgba(255,255,255,0.04)",
                color: isValid ? "#fff" : C.textQuaternary,
                fontSize: "13px",
                fontWeight: 510,
                cursor: isValid ? "pointer" : "not-allowed",
                fontFamily: FONT.family,
                fontFeatureSettings: FONT.features,
                transition: "background 0.15s ease",
              }}
            >
              <Save size={14} /> {isEdit ? "Speichern" : "Erstellen"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

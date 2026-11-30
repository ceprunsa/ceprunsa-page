import React, { useState, useEffect, useMemo, forwardRef, useImperativeHandle } from "react";
import {
  GraduationCap,
  Save,
  RefreshCw,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Calendar,
  Clock,
  DollarSign,
  Award,
  BookOpen,
  Users,
  Database,
  AlertTriangle,
} from "lucide-react";
import type { Processes } from "../types";
import { processes as defaultProcesses } from "../data/processes";
import {
  fetchProcesos,
  saveProceso,
  seedDefaultProcesos,
} from "../lib/procesosService";

export interface AdminProcesosTabHandle {
  saveCurrent: () => Promise<boolean>;
  discardChanges: () => void;
  getCurrentTitle: () => string;
}

interface AdminProcesosTabProps {
  onCountChange?: (count: number) => void;
  onDirtyChange?: (isDirty: boolean) => void;
}

type SectionKey =
  | "card"
  | "resumen"
  | "dirigido"
  | "beneficios"
  | "cronograma"
  | "preparacion";

function cloneProcess(p: Processes): Processes {
  return JSON.parse(JSON.stringify(p));
}

function isEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export const AdminProcesosTab = forwardRef<AdminProcesosTabHandle, AdminProcesosTabProps>(
  ({ onCountChange, onDirtyChange }, ref) => {
    const [procesosList, setProcesosList] = useState<Processes[]>(defaultProcesses);
    const [selectedId, setSelectedId] = useState<string>(defaultProcesses[0].id);
    const [baseline, setBaseline] = useState<Processes>(() => cloneProcess(defaultProcesses[0]));
    const [draft, setDraft] = useState<Processes>(() => cloneProcess(defaultProcesses[0]));
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [seeding, setSeeding] = useState(false);
    const [fromSupabase, setFromSupabase] = useState(false);
    const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
      null
    );
    const [pendingProcessId, setPendingProcessId] = useState<string | null>(null);

    const isDirty = useMemo(() => !isEqual(draft, baseline), [draft, baseline]);

    useEffect(() => {
      onDirtyChange?.(isDirty);
    }, [isDirty, onDirtyChange]);

    useEffect(() => {
      if (!isDirty) return;
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = "";
      };
      window.addEventListener("beforeunload", handleBeforeUnload);
      return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [isDirty]);

    const loadData = async () => {
      setLoading(true);
      setFeedback(null);
      const { data, fromSupabase: isRemote } = await fetchProcesos();
      setProcesosList(data);
      setFromSupabase(isRemote);
      onCountChange?.(data.length);
      const current = data.find((p) => p.id === selectedId) || data[0];
      if (current) {
        setSelectedId(current.id);
        setBaseline(cloneProcess(current));
        setDraft(cloneProcess(current));
      }
      setLoading(false);
    };

    useEffect(() => {
      loadData();
    }, []);

    const performSave = async (): Promise<boolean> => {
      setSaving(true);
      setFeedback(null);
      const sortOrder = procesosList.findIndex((p) => p.id === draft.id) + 1 || 1;
      const res = await saveProceso(draft, sortOrder);
      if (res.success && res.data) {
        const saved = cloneProcess(res.data);
        setProcesosList((prev) => prev.map((p) => (p.id === saved.id ? saved : p)));
        setBaseline(cloneProcess(saved));
        setDraft(cloneProcess(saved));
        setFromSupabase(true);
        setFeedback({
          type: "success",
          text: `"${draft.title}" guardado correctamente en Supabase.`,
        });
        setSaving(false);
        return true;
      } else {
        setFeedback({
          type: "error",
          text: `Guardado en caché local, pero falló Supabase: ${
            res.error || "Verifica la tabla 'procesos' en Supabase."
          }`,
        });
        setSaving(false);
        return false;
      }
    };

    useImperativeHandle(ref, () => ({
      saveCurrent: performSave,
      discardChanges: () => {
        setDraft(cloneProcess(baseline));
        setFeedback(null);
      },
      getCurrentTitle: () => draft.title,
    }));

    const switchToProcess = (id: string) => {
      setSelectedId(id);
      setFeedback(null);
      const found = procesosList.find((p) => p.id === id);
      if (found) {
        setBaseline(cloneProcess(found));
        setDraft(cloneProcess(found));
      }
    };

    const handleSelectProcess = (id: string) => {
      if (id === selectedId) return;
      if (isDirty) {
        setPendingProcessId(id);
        return;
      }
      switchToProcess(id);
    };

    const handleSave = async (e: React.FormEvent) => {
      e.preventDefault();
      await performSave();
    };

    const handleSeedAll = async () => {
      setSeeding(true);
      setFeedback(null);
      const res = await seedDefaultProcesos();
      if (res.success) {
        setProcesosList(res.data);
        setFromSupabase(true);
        const current = res.data.find((p) => p.id === selectedId) || res.data[0];
        if (current) {
          setBaseline(cloneProcess(current));
          setDraft(cloneProcess(current));
        }
        setFeedback({
          type: "success",
          text: "Todos los procesos iniciales fueron sincronizados con Supabase.",
        });
      } else {
        setFeedback({
          type: "error",
          text: `No se pudo inicializar en Supabase: ${res.error}`,
        });
      }
      setSeeding(false);
    };

    const handleResetSection = (section: SectionKey) => {
      const def = defaultProcesses.find((p) => p.id === draft.id);
      if (!def) return;
      const defClone = cloneProcess(def);

      setDraft((prev) => {
        switch (section) {
          case "card":
            return {
              ...prev,
              title: defClone.title,
              shortTitle: defClone.shortTitle,
              badge: defClone.badge,
              duration: defClone.duration,
              schedule: defClone.schedule,
              targetAudience: defClone.targetAudience,
              description: defClone.description,
            };
          case "resumen":
            return {
              ...prev,
              details: {
                ...prev.details,
                inversion: defClone.details.inversion,
                inversionBreakdown: defClone.details.inversionBreakdown || [],
                ultimoDiaPago: defClone.details.ultimoDiaPago,
                modalidad: defClone.details.modalidad,
                inicioClases: defClone.details.inicioClases,
                finClases: defClone.details.finClases,
                horarioClases: defClone.details.horarioClases,
              },
            };
          case "dirigido":
            return {
              ...prev,
              eligibility: defClone.eligibility,
              additionalEligibility: defClone.additionalEligibility || [],
              details: {
                ...prev.details,
                presentacion: defClone.details.presentacion,
              },
            };
          case "beneficios":
            return {
              ...prev,
              benefits: defClone.benefits,
            };
          case "cronograma":
            return {
              ...prev,
              details: {
                ...prev.details,
                cronograma: defClone.details.cronograma,
              },
            };
          case "preparacion":
            return {
              ...prev,
              courses: defClone.courses,
            };
        }
      });

      setFeedback({
        type: "success",
        text: "Sección restaurada a sus valores por defecto. Guarda los cambios para aplicarlos en Supabase.",
      });
    };

    // Section-level dirty checks
    const sectionDirty = {
      card:
        draft.title !== baseline.title ||
        draft.shortTitle !== baseline.shortTitle ||
        draft.badge !== baseline.badge ||
        draft.duration !== baseline.duration ||
        draft.schedule !== baseline.schedule ||
        draft.targetAudience !== baseline.targetAudience ||
        draft.description !== baseline.description,
      resumen:
        draft.details.modalidad !== baseline.details.modalidad ||
        draft.details.ultimoDiaPago !== baseline.details.ultimoDiaPago ||
        draft.details.inicioClases !== baseline.details.inicioClases ||
        draft.details.finClases !== baseline.details.finClases ||
        !isEqual(draft.details.inversionBreakdown, baseline.details.inversionBreakdown) ||
        !isEqual(draft.details.horarioClases, baseline.details.horarioClases),
      dirigido:
        !isEqual(draft.eligibility, baseline.eligibility) ||
        !isEqual(draft.additionalEligibility || [], baseline.additionalEligibility || []) ||
        !isEqual(draft.details.presentacion, baseline.details.presentacion),
      beneficios: !isEqual(draft.benefits, baseline.benefits),
      cronograma: !isEqual(draft.details.cronograma, baseline.details.cronograma),
      preparacion: !isEqual(draft.courses, baseline.courses),
    };

    const fieldClass = (edited: boolean, base = "bg-slate-50 border-slate-300 text-slate-900") =>
      edited
        ? "bg-amber-50/90 border-amber-400 text-amber-950 ring-2 ring-amber-200/80"
        : base;

    const EditedBadge = ({ show }: { show: boolean }) =>
      show ? (
        <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-bold uppercase tracking-wider">
          Editado
        </span>
      ) : null;

    const SectionResetButton = ({ section }: { section: SectionKey }) => (
      <button
        type="button"
        onClick={() => handleResetSection(section)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition cursor-pointer"
        title="Restaurar solo esta sección a sus valores por defecto"
      >
        <RotateCcw size={13} />
        <span>Restaurar sección</span>
      </button>
    );

    // Helper updaters for string arrays
    const updateStringListItem = (
      key: "benefits" | "courses" | "eligibility" | "additionalEligibility",
      index: number,
      value: string
    ) => {
      setDraft((prev) => {
        const list = [...(prev[key] || [])];
        list[index] = value;
        return { ...prev, [key]: list };
      });
    };

    const addStringListItem = (
      key: "benefits" | "courses" | "eligibility" | "additionalEligibility",
      defaultVal = ""
    ) => {
      setDraft((prev) => ({
        ...prev,
        [key]: [...(prev[key] || []), defaultVal],
      }));
    };

    const removeStringListItem = (
      key: "benefits" | "courses" | "eligibility" | "additionalEligibility",
      index: number
    ) => {
      setDraft((prev) => ({
        ...prev,
        [key]: (prev[key] || []).filter((_, i) => i !== index),
      }));
    };

    return (
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2.5 mb-1.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    fromSupabase ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                <span className="text-xs font-bold text-accent-700 uppercase tracking-wider">
                  {fromSupabase
                    ? "Conectado a Supabase (public.procesos)"
                    : "Usando datos locales (sin registros en Supabase aún)"}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2.5">
                <GraduationCap className="text-accent-700" size={26} />
                <span>Gestión de Procesos Académicos</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
                Edita la inversión, fechas, horarios, público objetivo, beneficios, cronograma y
                plan curricular de cada proceso. Los campos modificados se resaltan en ámbar hasta
                que guardes en Supabase.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold border border-slate-200 transition cursor-pointer"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                <span>Actualizar</span>
              </button>

              {!fromSupabase && (
                <button
                  type="button"
                  onClick={handleSeedAll}
                  disabled={seeding}
                  className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
                >
                  {seeding ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Database size={14} />
                  )}
                  <span>Inicializar en Supabase</span>
                </button>
              )}
            </div>
          </div>

          {/* Process Selector Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            {procesosList.map((proc) => {
              const isSelected = proc.id === selectedId;
              return (
                <button
                  key={proc.id}
                  type="button"
                  onClick={() => handleSelectProcess(proc.id)}
                  className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-accent-700 text-white border-accent-700 shadow-md"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        isSelected ? "bg-white/20 text-white" : "bg-accent-100 text-accent-800"
                      }`}
                    >
                      {proc.badge}
                    </span>
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? "text-white/80" : "text-slate-500"
                      }`}
                    >
                      {proc.details.modalidad}
                    </span>
                  </div>
                  <div className="font-bold text-sm flex items-center gap-2">
                    <span>{proc.title}</span>
                    {isSelected && isDirty && (
                      <span className="h-2 w-2 rounded-full bg-amber-300 shrink-0" title="Cambios sin guardar" />
                    )}
                  </div>
                  <div
                    className={`text-xs mt-0.5 truncate ${
                      isSelected ? "text-white/80" : "text-slate-500"
                    }`}
                  >
                    Inicio: {proc.details.inicioClases}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback && (
          <div
            className={`flex items-center gap-3 p-4 rounded-2xl border text-sm font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle size={18} className="shrink-0 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {/* Editor Form */}
        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Datos Generales de la Tarjeta */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <GraduationCap size={18} className="text-accent-700" />
                <h3 className="font-bold text-base text-slate-900">
                  Información de Tarjeta y Encabezado
                </h3>
                <EditedBadge show={sectionDirty.card} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400">ID: {draft.id}</span>
                <SectionResetButton section="card" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Título del Proceso
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.title !== baseline.title
                  )}`}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Título Corto
                </label>
                <input
                  type="text"
                  value={draft.shortTitle}
                  onChange={(e) => setDraft({ ...draft, shortTitle: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.shortTitle !== baseline.shortTitle
                  )}`}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Badge de Periodo (ej: MARZO - JULIO)
                </label>
                <input
                  type="text"
                  value={draft.badge}
                  onChange={(e) => setDraft({ ...draft, badge: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.badge !== baseline.badge
                  )}`}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Duración
                </label>
                <input
                  type="text"
                  value={draft.duration}
                  onChange={(e) => setDraft({ ...draft, duration: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.duration !== baseline.duration
                  )}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Subtítulo de Tarjeta
                </label>
                <input
                  type="text"
                  value={draft.schedule}
                  onChange={(e) => setDraft({ ...draft, schedule: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.schedule !== baseline.schedule
                  )}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Etiqueta de Público
                </label>
                <input
                  type="text"
                  value={draft.targetAudience}
                  onChange={(e) => setDraft({ ...draft, targetAudience: e.target.value })}
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.targetAudience !== baseline.targetAudience
                  )}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Descripción breve (catálogo)
              </label>
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                  draft.description !== baseline.description
                )}`}
              />
            </div>
          </div>

          {/* 2. Resumen Informativo del Proceso */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <DollarSign size={18} className="text-accent-700" />
                <h3 className="font-bold text-base text-slate-900">
                  Resumen Informativo del Proceso
                </h3>
                <EditedBadge show={sectionDirty.resumen} />
              </div>
              <SectionResetButton section="resumen" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Modalidad
                </label>
                <input
                  type="text"
                  value={draft.details.modalidad}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: { ...draft.details, modalidad: e.target.value },
                    })
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.details.modalidad !== baseline.details.modalidad
                  )}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Último día de pago
                </label>
                <input
                  type="text"
                  value={draft.details.ultimoDiaPago}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: { ...draft.details, ultimoDiaPago: e.target.value },
                    })
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.details.ultimoDiaPago !== baseline.details.ultimoDiaPago
                  )}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Inicio de clases
                </label>
                <input
                  type="text"
                  value={draft.details.inicioClases}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: { ...draft.details, inicioClases: e.target.value },
                    })
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.details.inicioClases !== baseline.details.inicioClases
                  )}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Fin de clases
                </label>
                <input
                  type="text"
                  value={draft.details.finClases}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: { ...draft.details, finClases: e.target.value },
                    })
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm focus:ring-2 focus:ring-accent-600 outline-none transition ${fieldClass(
                    draft.details.finClases !== baseline.details.finClases
                  )}`}
                />
              </div>
            </div>

            {/* Inversión Breakdown */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Inversión (Desglose por tipo de colegio)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      details: {
                        ...draft.details,
                        inversionBreakdown: [
                          ...(draft.details.inversionBreakdown || []),
                          { colegio: "", cuotas: "", monto: "" },
                        ],
                      },
                    })
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-50 hover:bg-accent-100 text-accent-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar categoría</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {(draft.details.inversionBreakdown || []).map((item, idx) => {
                  const baseRow = baseline.details.inversionBreakdown?.[idx];
                  const colEdited = !baseRow || item.colegio !== baseRow.colegio;
                  const cuotasEdited = !baseRow || item.cuotas !== baseRow.cuotas;
                  const montoEdited = !baseRow || item.monto !== baseRow.monto;
                  return (
                    <div
                      key={idx}
                      className={`grid grid-cols-1 md:grid-cols-12 gap-2.5 p-3 border rounded-xl items-center transition ${
                        !baseRow
                          ? "bg-amber-50/70 border-amber-300"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="md:col-span-3">
                        <input
                          type="text"
                          placeholder="Ej: I.E. Nacional"
                          value={item.colegio}
                          onChange={(e) => {
                            const list = [...(draft.details.inversionBreakdown || [])];
                            list[idx] = { ...list[idx], colegio: e.target.value };
                            setDraft({
                              ...draft,
                              details: { ...draft.details, inversionBreakdown: list },
                            });
                          }}
                          className={`w-full px-3 py-2 border rounded-lg text-xs font-semibold outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                            colEdited,
                            "bg-white border-slate-300 text-slate-900"
                          )}`}
                        />
                      </div>
                      <div className="md:col-span-6">
                        <input
                          type="text"
                          placeholder="Ej: Una cuota de S/ 281.57 y dos cuotas de S/ 280.00"
                          value={item.cuotas}
                          onChange={(e) => {
                            const list = [...(draft.details.inversionBreakdown || [])];
                            list[idx] = { ...list[idx], cuotas: e.target.value };
                            setDraft({
                              ...draft,
                              details: { ...draft.details, inversionBreakdown: list },
                            });
                          }}
                          className={`w-full px-3 py-2 border rounded-lg text-xs outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                            cuotasEdited,
                            "bg-white border-slate-300 text-slate-700"
                          )}`}
                        />
                      </div>
                      <div className="md:col-span-2">
                        <input
                          type="text"
                          placeholder="Ej: S/ 841.57"
                          value={item.monto}
                          onChange={(e) => {
                            const list = [...(draft.details.inversionBreakdown || [])];
                            list[idx] = { ...list[idx], monto: e.target.value };
                            setDraft({
                              ...draft,
                              details: { ...draft.details, inversionBreakdown: list },
                            });
                          }}
                          className={`w-full px-3 py-2 border rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                            montoEdited,
                            "bg-white border-slate-300 text-accent-700"
                          )}`}
                        />
                      </div>
                      <div className="md:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const list = (draft.details.inversionBreakdown || []).filter(
                              (_, i) => i !== idx
                            );
                            setDraft({
                              ...draft,
                              details: { ...draft.details, inversionBreakdown: list },
                            });
                          }}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Eliminar fila"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Horario de clases */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                  <Clock size={14} className="text-accent-700" />
                  <span>Horario de clases</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      details: {
                        ...draft.details,
                        horarioClases: {
                          ...draft.details.horarioClases,
                          turnos: [...draft.details.horarioClases.turnos, "Turno: De ... a ... hrs."],
                        },
                      },
                    })
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-50 hover:bg-accent-100 text-accent-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar turno</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Días</label>
                <input
                  type="text"
                  value={draft.details.horarioClases.dias}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: {
                        ...draft.details,
                        horarioClases: { ...draft.details.horarioClases, dias: e.target.value },
                      },
                    })
                  }
                  className={`w-full sm:w-1/2 px-3.5 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                    draft.details.horarioClases.dias !== baseline.details.horarioClases.dias
                  )}`}
                />
              </div>

              <div className="space-y-2">
                {draft.details.horarioClases.turnos.map((turno, idx) => {
                  const edited = turno !== baseline.details.horarioClases.turnos[idx];
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={turno}
                        onChange={(e) => {
                          const nextTurnos = [...draft.details.horarioClases.turnos];
                          nextTurnos[idx] = e.target.value;
                          setDraft({
                            ...draft,
                            details: {
                              ...draft.details,
                              horarioClases: { ...draft.details.horarioClases, turnos: nextTurnos },
                            },
                          });
                        }}
                        className={`flex-1 px-3.5 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                          edited
                        )}`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const nextTurnos = draft.details.horarioClases.turnos.filter(
                            (_, i) => i !== idx
                          );
                          setDraft({
                            ...draft,
                            details: {
                              ...draft.details,
                              horarioClases: { ...draft.details.horarioClases, turnos: nextTurnos },
                            },
                          });
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. ¿A quién está dirigido? y Presentación */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Users size={18} className="text-accent-700" />
                <h3 className="font-bold text-base text-slate-900">
                  ¿A quién está dirigido este programa? y Presentación
                </h3>
                <EditedBadge show={sectionDirty.dirigido} />
              </div>
              <SectionResetButton section="dirigido" />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Dirigido a (Lista de requisitos principales)
                </label>
                <button
                  type="button"
                  onClick={() => addStringListItem("eligibility")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-50 hover:bg-accent-100 text-accent-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar ítem</span>
                </button>
              </div>
              {draft.eligibility.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => updateStringListItem("eligibility", idx, e.target.value)}
                    className={`flex-1 px-3.5 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                      item !== baseline.eligibility[idx]
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeStringListItem("eligibility", idx)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Requisitos Adicionales (Opcional)
                </label>
                <button
                  type="button"
                  onClick={() => addStringListItem("additionalEligibility")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar adicional</span>
                </button>
              </div>
              {(draft.additionalEligibility || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) =>
                      updateStringListItem("additionalEligibility", idx, e.target.value)
                    }
                    className={`flex-1 px-3.5 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                      item !== (baseline.additionalEligibility || [])[idx]
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeStringListItem("additionalEligibility", idx)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  ¿En qué consiste este programa?
                </label>
                <textarea
                  rows={3}
                  value={draft.details.presentacion.enQueConsiste}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: {
                        ...draft.details,
                        presentacion: {
                          ...draft.details.presentacion,
                          enQueConsiste: e.target.value,
                        },
                      },
                    })
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                    draft.details.presentacion.enQueConsiste !==
                      baseline.details.presentacion.enQueConsiste
                  )}`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Resumen Clave
                </label>
                <textarea
                  rows={2}
                  value={draft.details.presentacion.resumen}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      details: {
                        ...draft.details,
                        presentacion: { ...draft.details.presentacion, resumen: e.target.value },
                      },
                    })
                  }
                  className={`w-full px-3.5 py-2.5 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                    draft.details.presentacion.resumen !== baseline.details.presentacion.resumen
                  )}`}
                />
              </div>
            </div>
          </div>

          {/* 4. Beneficios */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Award size={18} className="text-accent-700" />
                <h3 className="font-bold text-base text-slate-900">
                  Beneficios ({draft.benefits.length})
                </h3>
                <EditedBadge show={sectionDirty.beneficios} />
              </div>
              <div className="flex items-center gap-2">
                <SectionResetButton section="beneficios" />
                <button
                  type="button"
                  onClick={() => addStringListItem("benefits")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-50 hover:bg-accent-100 text-accent-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar beneficio</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.benefits.map((benefit, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={benefit}
                    onChange={(e) => updateStringListItem("benefits", idx, e.target.value)}
                    className={`flex-1 px-3.5 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                      benefit !== baseline.benefits[idx]
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeStringListItem("benefits", idx)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 5. Cronograma */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Calendar size={18} className="text-accent-700" />
                <h3 className="font-bold text-base text-slate-900">
                  Cronograma ({draft.details.cronograma.length} hitos)
                </h3>
                <EditedBadge show={sectionDirty.cronograma} />
              </div>
              <div className="flex items-center gap-2">
                <SectionResetButton section="cronograma" />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      details: {
                        ...draft.details,
                        cronograma: [
                          ...draft.details.cronograma,
                          { date: "", event: "", detail: "" },
                        ],
                      },
                    })
                  }
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-50 hover:bg-accent-100 text-accent-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar hito</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {draft.details.cronograma.map((item, idx) => {
                const baseItem = baseline.details.cronograma[idx];
                const dateEdited = !baseItem || item.date !== baseItem.date;
                const eventEdited = !baseItem || item.event !== baseItem.event;
                const detailEdited = !baseItem || (item.detail || "") !== (baseItem.detail || "");
                return (
                  <div
                    key={idx}
                    className={`grid grid-cols-1 md:grid-cols-12 gap-2.5 p-3 border rounded-xl items-center transition ${
                      !baseItem
                        ? "bg-amber-50/70 border-amber-300"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="md:col-span-5">
                      <input
                        type="text"
                        placeholder="Fecha (ej: Del 23 de marzo al 17 de abril de 2026)"
                        value={item.date}
                        onChange={(e) => {
                          const list = [...draft.details.cronograma];
                          list[idx] = { ...list[idx], date: e.target.value };
                          setDraft({ ...draft, details: { ...draft.details, cronograma: list } });
                        }}
                        className={`w-full px-3 py-2 border rounded-lg text-xs font-semibold outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                          dateEdited,
                          "bg-white border-slate-300 text-accent-700"
                        )}`}
                      />
                    </div>
                    <div className="md:col-span-4">
                      <input
                        type="text"
                        placeholder="Evento (ej: Inscripciones)"
                        value={item.event}
                        onChange={(e) => {
                          const list = [...draft.details.cronograma];
                          list[idx] = { ...list[idx], event: e.target.value };
                          setDraft({ ...draft, details: { ...draft.details, cronograma: list } });
                        }}
                        className={`w-full px-3 py-2 border rounded-lg text-xs font-bold outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                          eventEdited,
                          "bg-white border-slate-300 text-slate-900"
                        )}`}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <input
                        type="text"
                        placeholder="Detalle opcional"
                        value={item.detail || ""}
                        onChange={(e) => {
                          const list = [...draft.details.cronograma];
                          list[idx] = { ...list[idx], detail: e.target.value };
                          setDraft({ ...draft, details: { ...draft.details, cronograma: list } });
                        }}
                        className={`w-full px-3 py-2 border rounded-lg text-xs outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                          detailEdited,
                          "bg-white border-slate-300 text-slate-600"
                        )}`}
                      />
                    </div>
                    <div className="md:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const list = draft.details.cronograma.filter((_, i) => i !== idx);
                          setDraft({ ...draft, details: { ...draft.details, cronograma: list } });
                        }}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6. Preparación (Materias) */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <BookOpen size={18} className="text-accent-700" />
                <h3 className="font-bold text-base text-slate-900">
                  Preparación — Plan Curricular ({draft.courses.length} materias)
                </h3>
                <EditedBadge show={sectionDirty.preparacion} />
              </div>
              <div className="flex items-center gap-2">
                <SectionResetButton section="preparacion" />
                <button
                  type="button"
                  onClick={() => addStringListItem("courses")}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-accent-50 hover:bg-accent-100 text-accent-800 rounded-lg text-xs font-semibold transition cursor-pointer"
                >
                  <Plus size={14} />
                  <span>Agregar materia</span>
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {draft.courses.map((course, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => updateStringListItem("courses", idx, e.target.value)}
                    className={`flex-1 px-3.5 py-2 border rounded-xl text-sm outline-none focus:ring-2 focus:ring-accent-600 transition ${fieldClass(
                      course !== baseline.courses[idx]
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => removeStringListItem("courses", idx)}
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div
            className={`flex flex-col sm:flex-row items-center justify-between gap-4 border rounded-2xl p-4 sm:p-5 shadow-md sticky bottom-4 z-20 transition ${
              isDirty
                ? "bg-amber-50/95 border-amber-300 backdrop-blur-md"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium">
              {isDirty ? (
                <>
                  <AlertTriangle size={18} className="text-amber-600 shrink-0" />
                  <span className="text-amber-900 font-semibold">
                    Tienes cambios sin guardar en {draft.shortTitle}.
                  </span>
                </>
              ) : (
                <span className="text-slate-500">Todos los cambios están guardados.</span>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              {isDirty && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft(cloneProcess(baseline));
                    setFeedback(null);
                  }}
                  disabled={saving}
                  className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  <RotateCcw size={15} />
                  <span>Descartar</span>
                </button>
              )}

              <button
                type="submit"
                disabled={saving}
                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-3 bg-accent-700 hover:bg-accent-800 disabled:opacity-60 text-white rounded-xl text-sm font-bold shadow-md shadow-accent-950/20 transition cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Guardando en Supabase...</span>
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    <span>Guardar Cambios de {draft.shortTitle}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Unsaved Changes Modal when switching between processes */}
        {pendingProcessId && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-2xl bg-amber-100 text-amber-700 shrink-0">
                  <AlertTriangle size={22} />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-slate-900">Cambios sin guardar</h4>
                  <p className="text-sm text-slate-600 mt-1">
                    Editaste <strong>{draft.title}</strong> y aún no guardaste los cambios. ¿Deseas
                    guardarlos o descartar todos antes de cambiar de proceso?
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingProcessId(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = pendingProcessId;
                    setPendingProcessId(null);
                    switchToProcess(target);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs sm:text-sm font-semibold transition cursor-pointer"
                >
                  Descartar todos
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={async () => {
                    const ok = await performSave();
                    if (ok) {
                      const target = pendingProcessId;
                      setPendingProcessId(null);
                      switchToProcess(target);
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl bg-accent-700 hover:bg-accent-800 text-white text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  <span>Guardar cambios</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }
);

AdminProcesosTab.displayName = "AdminProcesosTab";

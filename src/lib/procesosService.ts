import { supabase, isSupabaseConfigured } from "./supabase";
import { processes as defaultProcesses } from "../data/processes";
import type { Processes } from "../types";

const LOCAL_STORAGE_KEY = "ceprunsa_procesos_v1";

function cloneProcess(p: Processes): Processes {
  return JSON.parse(JSON.stringify(p));
}

function getLocalProcesos(): Processes[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Error reading local procesos cache:", e);
  }
  return defaultProcesses.map(cloneProcess);
}

function setLocalProcesos(list: Processes[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
  } catch (e) {
    console.warn("Error saving local procesos cache:", e);
  }
}

function mapRowToProceso(row: any): Processes {
  const fallback = defaultProcesses.find((p) => p.id === row.id) || defaultProcesses[0];
  const rawDetails = row.details && typeof row.details === "object" ? row.details : {};

  return {
    id: row.id,
    title: row.title ?? fallback.title,
    shortTitle: row.short_title ?? fallback.shortTitle,
    badge: row.badge ?? fallback.badge,
    duration: row.duration ?? fallback.duration,
    schedule: row.schedule ?? fallback.schedule,
    description: row.description ?? fallback.description,
    targetAudience: row.target_audience ?? fallback.targetAudience,
    image: row.image ?? fallback.image,
    courses: Array.isArray(row.courses) ? row.courses : fallback.courses,
    benefits: Array.isArray(row.benefits) ? row.benefits : fallback.benefits,
    eligibility: Array.isArray(row.eligibility) ? row.eligibility : fallback.eligibility,
    additionalEligibility: Array.isArray(row.additional_eligibility)
      ? row.additional_eligibility
      : fallback.additionalEligibility || [],
    recommended: fallback.recommended,
    details: {
      inversion: rawDetails.inversion ?? fallback.details.inversion,
      inversionBreakdown: Array.isArray(rawDetails.inversionBreakdown)
        ? rawDetails.inversionBreakdown
        : fallback.details.inversionBreakdown || [],
      ultimoDiaPago: rawDetails.ultimoDiaPago ?? fallback.details.ultimoDiaPago,
      modalidad: rawDetails.modalidad ?? fallback.details.modalidad,
      inicioClases: rawDetails.inicioClases ?? fallback.details.inicioClases,
      finClases: rawDetails.finClases ?? fallback.details.finClases,
      horarioClases: {
        dias: rawDetails.horarioClases?.dias ?? fallback.details.horarioClases.dias,
        turnos: Array.isArray(rawDetails.horarioClases?.turnos)
          ? rawDetails.horarioClases.turnos
          : fallback.details.horarioClases.turnos,
      },
      presentacion: {
        dirigidoA: rawDetails.presentacion?.dirigidoA ?? fallback.details.presentacion.dirigidoA,
        enQueConsiste:
          rawDetails.presentacion?.enQueConsiste ?? fallback.details.presentacion.enQueConsiste,
        resumen: rawDetails.presentacion?.resumen ?? fallback.details.presentacion.resumen,
      },
      cronograma: Array.isArray(rawDetails.cronograma)
        ? rawDetails.cronograma
        : fallback.details.cronograma,
    },
  };
}

function mapProcesoToRow(p: Processes, sortOrder: number) {
  return {
    id: p.id,
    sort_order: sortOrder,
    title: p.title,
    short_title: p.shortTitle,
    badge: p.badge,
    duration: p.duration,
    schedule: p.schedule,
    description: p.description,
    target_audience: p.targetAudience,
    image: p.image || "",
    courses: p.courses,
    benefits: p.benefits,
    eligibility: p.eligibility,
    additional_eligibility: p.additionalEligibility || [],
    details: p.details,
    updated_at: new Date().toISOString(),
  };
}

/**
 * Fetch all academic processes from Supabase, falling back to local cache or defaults
 */
export async function fetchProcesos(): Promise<{
  data: Processes[];
  fromSupabase: boolean;
}> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("procesos")
        .select("*")
        .order("sort_order", { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        const mapped = data.map(mapRowToProceso);
        setLocalProcesos(mapped);
        return { data: mapped, fromSupabase: true };
      }
      if (error) {
        console.warn("Supabase procesos query warning (using fallback):", error.message);
      }
    } catch (err) {
      console.warn("Supabase procesos network error:", err);
    }
  }

  return { data: getLocalProcesos(), fromSupabase: false };
}

/**
 * Save (upsert) a single process to Supabase and local cache
 */
export async function saveProceso(
  proceso: Processes,
  sortOrder?: number
): Promise<{ success: boolean; data?: Processes; error?: string }> {
  const defaultIdx = defaultProcesses.findIndex((p) => p.id === proceso.id);
  const order = sortOrder ?? (defaultIdx >= 0 ? defaultIdx + 1 : 99);
  const payload = mapProcesoToRow(proceso, order);

  let saved = cloneProcess(proceso);
  let dbError: string | undefined;

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("procesos")
        .upsert(payload, { onConflict: "id" })
        .select()
        .single();

      if (error) {
        dbError = error.message;
        console.error("Supabase saveProceso error:", error);
      } else if (data) {
        saved = mapRowToProceso(data);
      }
    } catch (err: any) {
      dbError = err?.message || "Error de red al guardar proceso en Supabase";
      console.error("Supabase saveProceso exception:", err);
    }
  } else {
    dbError = "Supabase no está configurado en .env";
  }

  // Always update local cache so UI reflects changes immediately
  const current = getLocalProcesos();
  const idx = current.findIndex((item) => item.id === saved.id);
  if (idx >= 0) {
    current[idx] = saved;
  } else {
    current.push(saved);
  }
  setLocalProcesos(current);

  if (dbError) {
    return { success: false, data: saved, error: dbError };
  }
  return { success: true, data: saved };
}

/**
 * Seed all default processes into Supabase
 */
export async function seedDefaultProcesos(): Promise<{
  success: boolean;
  data: Processes[];
  error?: string;
}> {
  const rows = defaultProcesses.map((p, idx) => mapProcesoToRow(p, idx + 1));

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from("procesos")
        .upsert(rows, { onConflict: "id" })
        .select()
        .order("sort_order", { ascending: true });

      if (error) {
        return { success: false, data: getLocalProcesos(), error: error.message };
      }
      if (Array.isArray(data)) {
        const mapped = data.map(mapRowToProceso);
        setLocalProcesos(mapped);
        return { success: true, data: mapped };
      }
    } catch (err: any) {
      return {
        success: false,
        data: getLocalProcesos(),
        error: err?.message || "Error al inicializar procesos en Supabase",
      };
    }
  }

  const cloned = defaultProcesses.map(cloneProcess);
  setLocalProcesos(cloned);
  return {
    success: false,
    data: cloned,
    error: "Supabase no está configurado en .env",
  };
}

/**
 * Reset a single process back to its default values
 */
export async function resetProcesoToDefault(
  id: string
): Promise<{ success: boolean; data?: Processes; error?: string }> {
  const defIdx = defaultProcesses.findIndex((p) => p.id === id);
  if (defIdx < 0) {
    return { success: false, error: "Proceso por defecto no encontrado" };
  }
  return saveProceso(cloneProcess(defaultProcesses[defIdx]), defIdx + 1);
}

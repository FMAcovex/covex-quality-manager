import type { Prisma } from "@prisma/client";
import { capaSnapshotToAnnexRecord, changeControlSnapshotToRecord, complaintSnapshotToAnnexRecord, deviationSnapshotToAnnexRecord } from "./versioning";

/**
 * TPL2: código de la plantilla con que se genera cada anexo: el de la plantilla del expediente o de la versión
 * y, si no tiene, la versión por defecto del generador. Lo usan los generadores y las fichas, para que la ficha
 * solo ofrezca una descarga si la plantilla que cargará la ruta está instalada.
 */
type Coded = { versionCode?: unknown } | null | undefined;
// Como el `??` de los generadores: el código guardado (aunque sea texto vacío) o, si no hay, el de por defecto.
const codeOr = (template: Coded, fallback: string) => template?.versionCode != null ? String(template.versionCode) : fallback;

/** Versión del Anexo III de Desviaciones cuando el expediente no tiene plantilla asignada. */
export const DEFAULT_DEVIATION_ANNEX_III_VERSION = "06";
/** Versión del Anexo III de CAPA cuando la CAPA no tiene plantilla asignada. */
export const DEFAULT_CAPA_ANNEX_III_VERSION = "05";
/** Versión de los Anexos III, IV y V de Controles de cambios y del Anexo III de Reclamaciones sin plantilla asignada. */
export const DEFAULT_CHANGE_ANNEX_VERSION = "03";
export const DEFAULT_COMPLAINT_ANNEX_III_VERSION = "03";
/** Versión de los Anexos III, IV y V de Devoluciones sin plantilla asignada. */
export const DEFAULT_RETURN_ANNEX_VERSION = "03";

/**
 * Versión del Anexo IV de una reclamación cuando no tiene plantilla asignada: la del Anexo III (mismo PNT) o la
 * versión por defecto. La usan la generación y la ficha (TPL1).
 */
export function complaintAnnexIVDefaultVersion(r: { annexIIITemplateVersion?: { versionCode: string } | null }) {
  return r.annexIIITemplateVersion?.versionCode ?? DEFAULT_COMPLAINT_ANNEX_III_VERSION;
}

export const deviationAnnexIIITemplateCode = (r: { anexoIIITemplateVersion?: Coded }) => codeOr(r.anexoIIITemplateVersion, DEFAULT_DEVIATION_ANNEX_III_VERSION);
export const capaAnnexIIITemplateCode = (r: { annexIIITemplateVersion?: Coded }) => codeOr(r.annexIIITemplateVersion, DEFAULT_CAPA_ANNEX_III_VERSION);
export const complaintAnnexIIITemplateCode = (r: { annexIIITemplateVersion?: Coded }) => codeOr(r.annexIIITemplateVersion, DEFAULT_COMPLAINT_ANNEX_III_VERSION);
export const complaintAnnexIVTemplateCode = (r: { annexIIITemplateVersion?: Coded; annexIVTemplateVersion?: Coded }) =>
  codeOr(r.annexIVTemplateVersion, complaintAnnexIVDefaultVersion({ annexIIITemplateVersion: r.annexIIITemplateVersion?.versionCode != null ? { versionCode: String(r.annexIIITemplateVersion.versionCode) } : null }));
export function changeAnnexTemplateCode(r: { annexIIITemplateVersion?: Coded; annexIVTemplateVersion?: Coded; annexVTemplateVersion?: Coded }, annex: "III" | "IV" | "V") {
  const template = annex === "III" ? r.annexIIITemplateVersion : annex === "IV" ? r.annexIVTemplateVersion : r.annexVTemplateVersion;
  return codeOr(template, DEFAULT_CHANGE_ANNEX_VERSION);
}

export function returnAnnexTemplateCode(r: { annexIIITemplateVersion?: Coded; annexIVTemplateVersion?: Coded; annexVTemplateVersion?: Coded }, annex: "III" | "IV" | "V") {
  const template = annex === "III" ? r.annexIIITemplateVersion : annex === "IV" ? r.annexIVTemplateVersion : r.annexVTemplateVersion;
  return codeOr(template, DEFAULT_RETURN_ANNEX_VERSION);
}

/** Códigos de plantilla de una versión guardada, leídos de su instantánea como lo hacen las rutas de descarga. */
export function versionTemplateCodes(module: "DEVIATION" | "CAPA" | "COMPLAINT" | "CHANGE_CONTROL", snapshot: Prisma.JsonValue): Record<string, string> {
  if (module === "DEVIATION") return { III: deviationAnnexIIITemplateCode(deviationSnapshotToAnnexRecord(snapshot)) };
  if (module === "CAPA") return { III: capaAnnexIIITemplateCode(capaSnapshotToAnnexRecord(snapshot)) };
  if (module === "COMPLAINT") {
    const record = complaintSnapshotToAnnexRecord(snapshot);
    return { III: complaintAnnexIIITemplateCode(record), IV: complaintAnnexIVTemplateCode(record) };
  }
  const record = changeControlSnapshotToRecord(snapshot);
  return { III: changeAnnexTemplateCode(record, "III"), IV: changeAnnexTemplateCode(record, "IV"), V: changeAnnexTemplateCode(record, "V") };
}

import "server-only";
import { DocumentType, Prisma, QmsRecordType } from "@prisma/client";
import { versionTemplateCodes } from "@/lib/qms/annex-template-codes";
import { prisma } from "@/lib/db";
import { installedTemplateFilter, installedTemplateWhere, templateAssetReady } from "./template-asset-ready";

export { templateAssetReady };

export type TemplateAssetSummary = {
  module: QmsRecordType;
  documentType: DocumentType;
  versionCode: string;
  fileName?: string | null;
  filePath?: string | null;
  checksum?: string | null;
};

export const requiredControlledTemplates = [
  {module:QmsRecordType.AUDIT,documentType:DocumentType.AUDIT_INTERNAL_REPORT,versionCode:"03",label:"Auditorías · Informe interno"},
  {module:QmsRecordType.AUDIT,documentType:DocumentType.AUDIT_CAPA_PLAN,versionCode:"03",label:"Auditorías · CAPA Plan"},
  {module:QmsRecordType.AUDIT,documentType:DocumentType.AUDIT_EXTERNAL_REPORT,versionCode:"04",label:"Auditorías · Informe externo"},
  {module:QmsRecordType.AUDIT,documentType:DocumentType.AUDIT_EXTERNAL_PLAN,versionCode:"04",label:"Auditorías · Plan externo (PNT fuente)"},
  { module: QmsRecordType.DEVIATION, documentType: DocumentType.DEVIATION_ANNEX_III, versionCode: "06", label: "Desviaciones · Anexo III" },
  { module: QmsRecordType.DEVIATION, documentType: DocumentType.DEVIATION_ANNEX_V, versionCode: "06", label: "Desviaciones · Anexo V" },
  { module: QmsRecordType.CAPA, documentType: DocumentType.CAPA_ANNEX_III, versionCode: "05", label: "CAPA · Anexo III" },
  { module: QmsRecordType.CAPA, documentType: DocumentType.CAPA_ANNEX_IV, versionCode: "05", label: "CAPA · Anexo IV" },
  { module: QmsRecordType.CHANGE_CONTROL, documentType: DocumentType.CHANGE_ANNEX_III, versionCode: "03", label: "Controles de Cambios · Anexo III" },
  { module: QmsRecordType.CHANGE_CONTROL, documentType: DocumentType.CHANGE_ANNEX_IV, versionCode: "03", label: "Controles de Cambios · Anexo IV" },
  { module: QmsRecordType.CHANGE_CONTROL, documentType: DocumentType.CHANGE_ANNEX_V, versionCode: "03", label: "Controles de Cambios · Anexo V" },
  { module: QmsRecordType.CHANGE_CONTROL, documentType: DocumentType.CHANGE_ANNEX_VII, versionCode: "03", label: "Controles de Cambios · Anexo VII" },
  { module: QmsRecordType.COMPLAINT, documentType: DocumentType.COMPLAINT_ANNEX_III, versionCode: "03", label: "Reclamaciones · Anexo III v03" },
  { module: QmsRecordType.COMPLAINT, documentType: DocumentType.COMPLAINT_ANNEX_V, versionCode: "03", label: "Reclamaciones · Anexo V v03" },
  { module: QmsRecordType.RETURN, documentType: DocumentType.RETURN_ANNEX_III, versionCode: "03", label: "Devoluciones · Anexo III" },
  { module: QmsRecordType.RETURN, documentType: DocumentType.RETURN_ANNEX_IV, versionCode: "03", label: "Devoluciones · Anexo IV" },
  { module: QmsRecordType.RETURN, documentType: DocumentType.RETURN_ANNEX_V, versionCode: "03", label: "Devoluciones · Anexo V" },
  { module: QmsRecordType.RETURN, documentType: DocumentType.RETURN_ANNEX_VI, versionCode: "03", label: "Devoluciones · Anexo VI" },
  // D-103: los anexos de OOS se obtienen del PNT GC-10/014/04 con `pnpm templates:install`.
  { module: QmsRecordType.OOS, documentType: DocumentType.OOS_ANNEX_III, versionCode: "04", label: "OOS · Anexo III (del PNT GC-10/014/04)" },
  { module: QmsRecordType.OOS, documentType: DocumentType.OOS_ANNEX_IV, versionCode: "04", label: "OOS · Anexo IV (del PNT GC-10/014/04)" },
  { module: QmsRecordType.OOS, documentType: DocumentType.OOS_ANNEX_VI, versionCode: "04", label: "OOS · Anexo VI (del PNT GC-10/014/04)" },
] as const;

export function evaluateRequiredTemplateReadiness(templates: TemplateAssetSummary[]) {
  const items = requiredControlledTemplates.map((required) => {
    const template = templates.find(
      (item) =>
        item.module === required.module &&
        item.documentType === required.documentType &&
        item.versionCode === required.versionCode,
    );
    return {
      ...required,
      ready: templateAssetReady(template),
      fileName: template?.fileName ?? null,
      checksum: template?.checksum ?? null,
    };
  });
  return {
    items,
    ready: items.filter((item) => item.ready).length,
    total: items.length,
    complete: items.every((item) => item.ready),
  };
}

/**
 * Plantilla con la que se generará el anexo de un expediente, como en las rutas de generación: la asignada al
 * crearlo o, si no tiene ninguna (expedientes anteriores a la instalación de plantillas), la versión por defecto
 * del generador. `ready` indica si tiene su archivo instalado (TPL1): la ficha solo ofrece descargar o generar
 * con `ready`. Null si no hay ninguna plantilla registrada.
 */
export async function recordAnnexTemplate(
  module: QmsRecordType,
  documentType: DocumentType,
  assigned: { id: string; versionCode: string } | null | undefined,
  defaultVersionCode: string,
) {
  const select = { id: true, versionCode: true } as const;
  const template = assigned
    ? await prisma.templateVersion.findUnique({ where: { id: assigned.id }, select })
    : await prisma.templateVersion.findUnique({
      where: { module_documentType_versionCode: { module, documentType, versionCode: defaultVersionCode } }, select,
    });
  if (!template) return null;
  return { id: template.id, versionCode: template.versionCode, assigned: Boolean(assigned), ready: await templateFileInstalled(template.id) };
}

/**
 * Criterio del cargador (`loadStoredTemplateAsset`) y del instalador: archivo guardado o ruta, y huella registrada.
 * Se comprueba con un filtro, sin leer los bytes (D-112). Un archivo dañado sigue dando el aviso al generar.
 */
export async function templateFileInstalled(id: string) {
  return (await prisma.templateVersion.count({ where: installedTemplateWhere(id) })) > 0;
}


/**
 * TPL2: de los códigos de versión de plantilla de un módulo y tipo, los que tienen su archivo instalado, con el
 * criterio del cargador y en una sola consulta (sin leer los bytes). Las descargas por versión cargan la plantilla
 * por módulo, tipo y código, así que la ficha solo las ofrece si su código está aquí.
 */
export async function installedTemplateCodes(module: QmsRecordType, documentType: DocumentType, codes: string[]) {
  const unique = [...new Set(codes)];
  if (!unique.length) return new Set<string>();
  const rows = await prisma.templateVersion.findMany({
    where: { module, documentType, versionCode: { in: unique }, ...installedTemplateFilter },
    select: { versionCode: true },
  });
  return new Set(rows.map(row => row.versionCode));
}

/**
 * TPL2: para cada versión guardada, si la plantilla con que se descargaría cada anexo está instalada. El código
 * sale de la instantánea de la versión con la misma función que usa el generador; una consulta por anexo.
 */
export async function versionAnnexReadiness(
  module: "DEVIATION" | "CAPA" | "COMPLAINT" | "CHANGE_CONTROL",
  versions: Array<{ sequenceNumber: number; snapshot: Prisma.JsonValue }>,
  annexes: Array<{ annex: "III" | "IV" | "V"; documentType: DocumentType }>,
) {
  // Una instantánea que no se puede leer no tiene plantilla: la ruta tampoco generaría esa versión, y la ficha sigue mostrándose.
  const codesOf = (snapshot: Prisma.JsonValue): Record<string, string> => { try { return versionTemplateCodes(module, snapshot); } catch { /* Versión ilegible: sin descarga. */ return {}; } };
  const codes = versions.map(version => ({ sequenceNumber: version.sequenceNumber, codes: codesOf(version.snapshot) }));
  const result = new Map<number, Partial<Record<"III" | "IV" | "V", boolean>>>(versions.map(version => [version.sequenceNumber, {}]));
  const ready = await Promise.all(annexes.map(({ annex, documentType }) => installedTemplateCodes(module, documentType, codes.map(item => item.codes[annex]).filter(Boolean))));
  annexes.forEach(({ annex }, index) => { for (const item of codes) result.get(item.sequenceNumber)![annex] = ready[index].has(item.codes[annex]); });
  return result;
}

export async function isActiveTemplateAssetReady(
  module: QmsRecordType,
  documentType: DocumentType,
) {
  const template = await prisma.templateVersion.findFirst({
    where: { module, documentType, isActive: true },
    orderBy: { effectiveFrom: "desc" },
    select: { fileName: true, filePath: true, checksum: true },
  });
  return templateAssetReady(template);
}

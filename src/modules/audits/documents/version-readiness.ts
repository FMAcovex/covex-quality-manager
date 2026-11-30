/**
 * TPL2: como `generateAuditDocument` con versión: si la versión ya tiene su documento generado guardado, se
 * devuelve tal cual; si no, se genera con la plantilla fijada en su instantánea, que debe estar instalada, ser de
 * ese tipo y conservar la huella congelada. Sin plantilla fijada para ese tipo no hay documento. La ficha solo
 * ofrece la descarga cuando esto es verdad.
 */
export function auditVersionDocumentReady(
  type: string,
  version: { templates: Array<{ id: string; documentType?: string | null; checksum?: string | null } | null>; storedTypes: Set<string> },
  installed: Map<string, { documentType: string; checksum: string | null }>,
) {
  if (version.storedTypes.has(type)) return true;
  const pinned = version.templates.find(template => template?.documentType === type);
  const template = pinned ? installed.get(pinned.id) : undefined;
  return Boolean(pinned && template && template.documentType === type && template.checksum === pinned.checksum);
}

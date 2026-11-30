/**
 * TPL2: como `generateAuditDocument` con versión: si la versión ya tiene su documento generado guardado, se
 * devuelve tal cual; si no, se genera con la plantilla fijada en su instantánea, que debe tener archivo instalado.
 * Sin plantilla fijada para ese tipo no hay documento. La ficha solo ofrece la descarga cuando esto es verdad.
 */
export function auditVersionDocumentReady(
  type: string,
  version: { templates: Array<{ id: string; documentType?: string | null } | null>; storedTypes: Set<string> },
  installedTemplateIds: Set<string>,
) {
  if (version.storedTypes.has(type)) return true;
  const pinned = version.templates.find(template => template?.documentType === type);
  return Boolean(pinned && installedTemplateIds.has(pinned.id));
}

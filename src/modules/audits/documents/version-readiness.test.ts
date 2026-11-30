import { describe, expect, it } from "vitest";
import { auditVersionDocumentReady } from "./version-readiness";

// TPL2: como la ruta, una versión se descarga si ya tiene su documento generado guardado (se devuelve tal cual) o,
// si no, si la plantilla fijada en su instantánea tiene su archivo instalado.
describe("descarga por versión de Auditorías", () => {
  const pinned = [{ id: "t-report", documentType: "AUDIT_INTERNAL_REPORT" }];
  it("con el documento guardado de esa versión, aunque falte la plantilla", () => {
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set(["AUDIT_INTERNAL_REPORT"]) }, new Set())).toBe(true);
  });
  it("sin documento guardado, solo con la plantilla fijada instalada", () => {
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set() }, new Set(["t-report"]))).toBe(true);
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set() }, new Set())).toBe(false);
  });
  it("sin plantilla fijada para ese tipo no hay descarga", () => {
    expect(auditVersionDocumentReady("AUDIT_EXTERNAL_PLAN", { templates: pinned, storedTypes: new Set() }, new Set(["t-report"]))).toBe(false);
  });
});

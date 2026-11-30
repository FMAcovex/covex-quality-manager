import { describe, expect, it } from "vitest";
import { auditVersionDocumentReady } from "./version-readiness";

// TPL2: como la ruta, una versión se descarga si ya tiene su documento generado guardado (se devuelve tal cual) o,
// si no, si la plantilla fijada en su instantánea está instalada, es de ese tipo y conserva la huella congelada.
describe("descarga por versión de Auditorías", () => {
  const pinned = [{ id: "t-report", documentType: "AUDIT_INTERNAL_REPORT", checksum: "a".repeat(64) }];
  const installed = new Map([["t-report", { documentType: "AUDIT_INTERNAL_REPORT", checksum: "a".repeat(64) }]]);
  it("con el documento guardado de esa versión, aunque falte la plantilla", () => {
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set(["AUDIT_INTERNAL_REPORT"]) }, new Map())).toBe(true);
  });
  it("sin documento guardado, solo con la plantilla fijada instalada", () => {
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set() }, installed)).toBe(true);
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set() }, new Map())).toBe(false);
  });
  it("la plantilla instalada con otra huella (sustituida) o de otro tipo no cuenta, como en la ruta", () => {
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set() }, new Map([["t-report", { documentType: "AUDIT_INTERNAL_REPORT", checksum: "b".repeat(64) }]]))).toBe(false);
    expect(auditVersionDocumentReady("AUDIT_INTERNAL_REPORT", { templates: pinned, storedTypes: new Set() }, new Map([["t-report", { documentType: "AUDIT_EXTERNAL_REPORT", checksum: "a".repeat(64) }]]))).toBe(false);
  });
  it("sin plantilla fijada para ese tipo no hay descarga", () => {
    expect(auditVersionDocumentReady("AUDIT_EXTERNAL_PLAN", { templates: pinned, storedTypes: new Set() }, installed)).toBe(false);
  });
});

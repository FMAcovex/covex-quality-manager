import { describe, expect, it } from "vitest";
import {
  capaAnnexIIITemplateCode, changeAnnexTemplateCode, complaintAnnexIIITemplateCode, complaintAnnexIVDefaultVersion, complaintAnnexIVTemplateCode, deviationAnnexIIITemplateCode,
  returnAnnexTemplateCode, versionTemplateCodes, DEFAULT_CHANGE_ANNEX_VERSION, DEFAULT_COMPLAINT_ANNEX_III_VERSION, DEFAULT_RETURN_ANNEX_VERSION,
} from "./annex-template-codes";

// TPL2: el código de plantilla con que se genera cada anexo. Lo usan el generador y la ficha, para que la ficha
// ofrezca una descarga por versión solo si la plantilla que usará la ruta está instalada.
describe("código de plantilla de cada anexo", () => {
  it("la plantilla de la versión o, sin ella, la versión por defecto del generador", () => {
    expect(deviationAnnexIIITemplateCode({ anexoIIITemplateVersion: { versionCode: "05" } })).toBe("05");
    expect(deviationAnnexIIITemplateCode({ anexoIIITemplateVersion: null })).toBe("06");
    expect(capaAnnexIIITemplateCode({ annexIIITemplateVersion: { versionCode: "04" } })).toBe("04");
    expect(capaAnnexIIITemplateCode({})).toBe("05");
    expect(complaintAnnexIIITemplateCode({})).toBe("03");
    expect(changeAnnexTemplateCode({ annexIVTemplateVersion: { versionCode: "02" } }, "IV")).toBe("02");
    expect(changeAnnexTemplateCode({ annexIVTemplateVersion: { versionCode: "02" } }, "III")).toBe("03");
  });
  it("el Anexo IV de una reclamación sin plantilla propia usa la del Anexo III", () => {
    expect(complaintAnnexIVTemplateCode({ annexIIITemplateVersion: { versionCode: "04" } })).toBe("04");
    expect(complaintAnnexIVTemplateCode({ annexIIITemplateVersion: { versionCode: "04" }, annexIVTemplateVersion: { versionCode: "05" } })).toBe("05");
  });
});

describe("códigos por versión, desde la instantánea guardada", () => {
  it("Desviaciones, CAPA, Reclamaciones y Controles de cambios leen el código de la instantánea de cada versión", () => {
    expect(versionTemplateCodes("DEVIATION", { deviation: { anexoIIITemplateVersionCode: "05" } })).toEqual({ III: "05" });
    expect(versionTemplateCodes("DEVIATION", { deviation: {} })).toEqual({ III: "06" });
    expect(versionTemplateCodes("CAPA", { capa: { anexoIIITemplateVersionCode: "04" } })).toEqual({ III: "04" });
    expect(versionTemplateCodes("COMPLAINT", { complaint: { annexIIITemplateVersionCode: "04" } })).toEqual({ III: "04", IV: "04" });
    expect(versionTemplateCodes("CHANGE_CONTROL", { changeControl: { annexVTemplateVersionCode: "02" } })).toEqual({ III: "03", IV: "03", V: "02" });
  });
});

describe("versiones por defecto en un solo sitio", () => {
  it("Devoluciones: la plantilla del anexo o la versión por defecto", () => {
    expect(returnAnnexTemplateCode({ annexIVTemplateVersion: { versionCode: "02" } }, "IV")).toBe("02");
    expect(returnAnnexTemplateCode({}, "V")).toBe(DEFAULT_RETURN_ANNEX_VERSION);
    expect(DEFAULT_RETURN_ANNEX_VERSION).toBe("03");
  });
  it("Reclamaciones: el Anexo IV sin plantilla usa la del Anexo III o la versión por defecto", () => {
    expect(complaintAnnexIVDefaultVersion({ annexIIITemplateVersion: { versionCode: "02" } })).toBe("02");
    expect(complaintAnnexIVDefaultVersion({})).toBe(DEFAULT_COMPLAINT_ANNEX_III_VERSION);
    expect([DEFAULT_CHANGE_ANNEX_VERSION, DEFAULT_COMPLAINT_ANNEX_III_VERSION]).toEqual(["03", "03"]);
  });
});

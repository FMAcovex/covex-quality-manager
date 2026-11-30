import { beforeEach, describe, expect, it, vi } from "vitest";

// TPL1: la ficha ofrece descargar o generar un anexo solo si la plantilla que usará la generación (la asignada al
// expediente o, si no tiene, la versión por defecto) tiene su archivo instalado, con el mismo criterio que el
// cargador: archivo guardado (fileData) o ruta, y huella registrada. Sin leer los bytes.
type Row = { id: string; module: string; documentType: string; versionCode: string; fileName: string | null; hasData: boolean; filePath: string | null; checksum: string | null };
const rows = new Map<string, Row>();
const installedReady = (row: Row) => Boolean((row.hasData || row.filePath) && row.checksum);
vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ prisma: { templateVersion: {
  findUnique: async ({ where, select }: { where: { id?: string; module_documentType_versionCode?: { module: string; documentType: string; versionCode: string } }; select: Record<string, boolean> }) => {
    if (select.fileData) throw new Error("la ficha no debe leer los bytes de la plantilla");
    const key = where.module_documentType_versionCode;
    const row = where.id ? rows.get(where.id) : [...rows.values()].find((r) => key && r.module === key.module && r.documentType === key.documentType && r.versionCode === key.versionCode);
    return row ? { id: row.id, versionCode: row.versionCode } : null;
  },
  count: async ({ where }: { where: { id: string } }) => { const row = rows.get(where.id); return row && installedReady(row) ? 1 : 0; },
  findMany: async ({ where, select }: { where: { module: string; documentType: string; versionCode: { in: string[] }; checksum: { not: null }; OR: unknown[] }; select: Record<string, boolean> }) => {
    if (select.fileData) throw new Error("la ficha no debe leer los bytes de la plantilla");
    // El filtro debe ser el de «instalada» (huella y archivo o ruta): la simulación lo aplica solo si se pide.
    const installedFilter = where.checksum?.not === null && Array.isArray(where.OR);
    return [...rows.values()].filter(r => r.module === where.module && r.documentType === where.documentType && where.versionCode.in.includes(r.versionCode) && (!installedFilter || installedReady(r))).map(r => ({ versionCode: r.versionCode }));
  },
} } }));

const base = { module: "DEVIATION", documentType: "DEVIATION_ANNEX_III" };
const installed = { fileName: "Anexo III.docx", hasData: true, filePath: null, checksum: "a".repeat(64) };
const registeredOnly = { fileName: null, hasData: false, filePath: null, checksum: null };

beforeEach(() => rows.clear());

describe("recordAnnexTemplate", () => {
  it("la plantilla asignada sin archivo no está lista, aunque la de por defecto lo esté", async () => {
    const { recordAnnexTemplate } = await import("./template-readiness");
    rows.set("assigned", { id: "assigned", ...base, versionCode: "05", ...registeredOnly });
    rows.set("default", { id: "default", ...base, versionCode: "06", ...installed });
    expect(await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", { id: "assigned", versionCode: "05" }, "06"))
      .toEqual({ id: "assigned", versionCode: "05", assigned: true, ready: false });
  });
  it("la plantilla asignada con archivo está lista", async () => {
    const { recordAnnexTemplate } = await import("./template-readiness");
    rows.set("assigned", { id: "assigned", ...base, versionCode: "05", ...installed });
    expect(await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", { id: "assigned", versionCode: "05" }, "06"))
      .toEqual({ id: "assigned", versionCode: "05", assigned: true, ready: true });
  });
  it("sin plantilla asignada usa la de por defecto del mismo módulo y tipo, y dice si tiene archivo", async () => {
    const { recordAnnexTemplate } = await import("./template-readiness");
    rows.set("other", { id: "other", module: "CAPA", documentType: "CAPA_ANNEX_III", versionCode: "06", ...installed });
    rows.set("default", { id: "default", ...base, versionCode: "06", ...registeredOnly });
    expect(await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", null, "06"))
      .toEqual({ id: "default", versionCode: "06", assigned: false, ready: false });
    rows.set("default", { id: "default", ...base, versionCode: "06", ...installed });
    expect(await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", null, "06"))
      .toEqual({ id: "default", versionCode: "06", assigned: false, ready: true });
  });
  it("como el cargador: con nombre y huella pero sin archivo guardado no está lista; con archivo y sin nombre, sí", async () => {
    const { recordAnnexTemplate } = await import("./template-readiness");
    rows.set("named", { id: "named", ...base, versionCode: "06", fileName: "Anexo III.docx", hasData: false, filePath: null, checksum: "c".repeat(64) });
    expect((await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", { id: "named", versionCode: "06" }, "06"))?.ready).toBe(false);
    rows.set("unnamed", { id: "unnamed", ...base, versionCode: "07", fileName: null, hasData: true, filePath: null, checksum: "d".repeat(64) });
    expect((await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", { id: "unnamed", versionCode: "07" }, "06"))?.ready).toBe(true);
  });
  it("usa el código por defecto que recibe (Reclamaciones, Anexo IV: el del Anexo III, ver template-version)", async () => {
    const { recordAnnexTemplate } = await import("./template-readiness");
    rows.set("iv04", { id: "iv04", module: "COMPLAINT", documentType: "COMPLAINT_ANNEX_IV", versionCode: "04", ...installed });
    rows.set("iv03", { id: "iv03", module: "COMPLAINT", documentType: "COMPLAINT_ANNEX_IV", versionCode: "03", ...registeredOnly });
    expect(await recordAnnexTemplate("COMPLAINT", "COMPLAINT_ANNEX_IV", null, "04")).toEqual({ id: "iv04", versionCode: "04", assigned: false, ready: true });
  });
  it("sin ninguna plantilla registrada devuelve null", async () => {
    const { recordAnnexTemplate } = await import("./template-readiness");
    expect(await recordAnnexTemplate("DEVIATION", "DEVIATION_ANNEX_III", null, "06")).toBeNull();
  });
});

// TPL2: las descargas por versión usan la plantilla de cada versión (su código, o el de por defecto del generador).
describe("installedTemplateCodes", () => {
  it("dice qué códigos del mismo módulo y tipo tienen archivo instalado, en una consulta y sin leer bytes", async () => {
    const { installedTemplateCodes } = await import("./template-readiness");
    rows.set("v05", { id: "v05", ...base, versionCode: "05", ...registeredOnly });
    rows.set("v06", { id: "v06", ...base, versionCode: "06", ...installed });
    rows.set("capa06", { id: "capa06", module: "CAPA", documentType: "CAPA_ANNEX_III", versionCode: "06", ...installed });
    rows.set("path07", { id: "path07", ...base, versionCode: "07", fileName: null, hasData: false, filePath: "plantillas/x.docx", checksum: "b".repeat(64) });
    rows.set("nochecksum08", { id: "nochecksum08", ...base, versionCode: "08", fileName: "x.docx", hasData: true, filePath: null, checksum: null });
    const ready = await installedTemplateCodes("DEVIATION", "DEVIATION_ANNEX_III", ["05", "06", "07", "08", "09", "06"]);
    expect([...ready].sort()).toEqual(["06", "07"]);
  });
  it("sin códigos no consulta y no hay ninguno", async () => {
    const { installedTemplateCodes } = await import("./template-readiness");
    expect([...await installedTemplateCodes("DEVIATION", "DEVIATION_ANNEX_III", [])]).toEqual([]);
  });
});

describe("versionAnnexReadiness", () => {
  it("para cada versión, si la plantilla de su anexo (la de la versión o la de por defecto) está instalada", async () => {
    const { versionAnnexReadiness } = await import("./template-readiness");
    rows.set("v05", { id: "v05", ...base, versionCode: "05", ...registeredOnly });
    rows.set("v06", { id: "v06", ...base, versionCode: "06", ...installed });
    const versions = [
      { sequenceNumber: 0, snapshot: { deviation: { anexoIIITemplateVersionCode: "05" } } },
      { sequenceNumber: 1, snapshot: { deviation: {} } },
      { sequenceNumber: 2, snapshot: { deviation: { anexoIIITemplateVersionCode: "09" } } },
    ];
    const ready = await versionAnnexReadiness("DEVIATION", versions, [{ annex: "III", documentType: "DEVIATION_ANNEX_III" }]);
    expect([0, 1, 2].map(n => ready.get(n)?.III)).toEqual([false, true, false]);
  });
});

describe("versionAnnexReadiness en varios anexos", () => {
  it("Reclamaciones: el Anexo IV sin plantilla propia usa el código del Anexo III", async () => {
    const { versionAnnexReadiness } = await import("./template-readiness");
    rows.set("c3", { id: "c3", module: "COMPLAINT", documentType: "COMPLAINT_ANNEX_III", versionCode: "04", ...installed });
    rows.set("c4", { id: "c4", module: "COMPLAINT", documentType: "COMPLAINT_ANNEX_IV", versionCode: "04", ...installed });
    const ready = await versionAnnexReadiness("COMPLAINT", [{ sequenceNumber: 0, snapshot: { complaint: { annexIIITemplateVersionCode: "04" } } }],
      [{ annex: "III", documentType: "COMPLAINT_ANNEX_III" }, { annex: "IV", documentType: "COMPLAINT_ANNEX_IV" }]);
    expect(ready.get(0)).toEqual({ III: true, IV: true });
  });
  it("Controles de cambios: cada anexo con su plantilla; un código vacío en la instantánea es la versión por defecto, como en la ruta", async () => {
    const { versionAnnexReadiness } = await import("./template-readiness");
    rows.set("cc3", { id: "cc3", module: "CHANGE_CONTROL", documentType: "CHANGE_ANNEX_III", versionCode: "03", ...installed });
    rows.set("cc5", { id: "cc5", module: "CHANGE_CONTROL", documentType: "CHANGE_ANNEX_V", versionCode: "02", ...registeredOnly });
    const ready = await versionAnnexReadiness("CHANGE_CONTROL", [
      { sequenceNumber: 1, snapshot: { changeControl: { annexVTemplateVersionCode: "02" } } },
      { sequenceNumber: 2, snapshot: { changeControl: { annexIIITemplateVersionCode: "" } } },
    ], [{ annex: "III", documentType: "CHANGE_ANNEX_III" }, { annex: "IV", documentType: "CHANGE_ANNEX_IV" }, { annex: "V", documentType: "CHANGE_ANNEX_V" }]);
    expect(ready.get(1)).toEqual({ III: true, IV: false, V: false });
    expect(ready.get(2)?.III).toBe(true);
  });
});

describe("versionAnnexReadiness con una instantánea no válida", () => {
  it("no rompe la ficha: esa versión no ofrece la descarga (la ruta tampoco podría generarla)", async () => {
    const { versionAnnexReadiness } = await import("./template-readiness");
    rows.set("capa05", { id: "capa05", module: "CAPA", documentType: "CAPA_ANNEX_III", versionCode: "05", ...installed });
    const ready = await versionAnnexReadiness("CAPA", [{ sequenceNumber: 0, snapshot: { capa: { anexoIIITemplateVersionCode: "05" } } }, { sequenceNumber: 1, snapshot: null }], [{ annex: "III", documentType: "CAPA_ANNEX_III" }]);
    expect([ready.get(0)?.III, ready.get(1)?.III]).toEqual([true, false]);
  });
});

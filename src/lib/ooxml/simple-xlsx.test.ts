import { describe, expect, it } from "vitest";
import { generateSimpleXlsx } from "./simple-xlsx";
import { getZipEntryText, readZip } from "./zip";

// Celdas que empiezan por «=», «+», «-», «@», tabulador o retorno: se guardan tal cual (sin apóstrofo visible) con
// un estilo «quotePrefix», que obliga a Excel a tratarlas como texto aunque la persona edite la celda.
describe("Excel simple: celdas que parecen fórmulas", () => {
  const book = generateSimpleXlsx("Hoja", ["Persona", "Nota"], [["=Turno", "+1"], ["Ana", "-"], ["@x", "normal"], ["\tTab", "texto - con guion"]]);
  const entries = readZip(book);
  const sheet = getZipEntryText(entries, "xl/worksheets/sheet1.xml");
  const styles = getZipEntryText(entries, "xl/styles.xml");
  const cellOf = (ref: string) => sheet.match(new RegExp(`<c r="${ref}"[^>]*>.*?</c>`))?.[0] ?? "";
  it("el valor queda tal cual, sin apóstrofo", () => {
    expect(cellOf("A2")).toContain(">=Turno<");
    expect(sheet).not.toContain("'=Turno");
  });
  it("esas celdas llevan el estilo de texto con quotePrefix; las demás, el normal; la cabecera, el suyo", () => {
    // El estilo 2, al que apuntan esas celdas, es el que lleva quotePrefix (y solo él).
    const xfs = styles.match(/<cellXfs count="3">(.*?)<\/cellXfs>/)?.[1].match(/<xf [^>]*>/g) ?? [];
    expect(xfs.map(xf => xf.includes('quotePrefix="1"'))).toEqual([false, false, true]);
    for (const ref of ["A2", "B2", "B3", "A4", "A5"]) expect(cellOf(ref)).toContain('s="2"');
    for (const ref of ["A3", "B4", "B5"]) expect(cellOf(ref)).toContain('s="0"');
    expect(cellOf("A1")).toContain('s="1"');
  });
});

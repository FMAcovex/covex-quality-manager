import { authorizedRoute } from "@/lib/auth/route-guard";
import { generateSimpleXlsx } from "@/lib/ooxml/simple-xlsx";
import { administrativeToday } from "@/lib/qms/administrative-date";
import { parseOverviewFilters, pendingReadingsSheet } from "@/modules/controlled-documents/readings/overview";
import { EXPORT_ROW_LIMIT, pendingReadingsForExport } from "@/modules/controlled-documents/readings/queries";
export const runtime = "nodejs";

/** D-141: Excel del panel de lecturas pendientes, con los mismos filtros y el mismo orden que la página. */
async function GETAuthenticatedContent(request: Request) {
  // Con un parámetro repetido cuenta el primero, como en la página.
  const params = new URL(request.url).searchParams;
  const filters = parseOverviewFilters(Object.fromEntries([...new Set(params.keys())].map(key => [key, params.get(key) ?? ""])));
  const today = administrativeToday();
  const { rows, tooMany } = await pendingReadingsForExport(filters, today);
  if (tooMany) return Response.json({ error: `Hay más de ${EXPORT_ROW_LIMIT} lecturas pendientes: acota con los filtros.` }, { status: 400 });
  const sheet = pendingReadingsSheet(rows, filters.group, today);
  const output = generateSimpleXlsx("Lecturas pendientes", sheet.headers, sheet.rows);
  return new Response(new Uint8Array(output), { headers: {
    "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "Content-Disposition": 'attachment; filename="COVEX_PNT_lecturas_pendientes.xlsx"',
    "Cache-Control": "private, no-store",
  } });
}

export async function GET(...args: Parameters<typeof GETAuthenticatedContent>) {
  return authorizedRoute("src/app/api/controlled-documents/readings/export/route.ts", "GET", args, authenticated => GETAuthenticatedContent(...authenticated as Parameters<typeof GETAuthenticatedContent>));
}

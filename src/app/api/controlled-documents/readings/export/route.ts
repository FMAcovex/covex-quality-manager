import { authorizedRoute } from "@/lib/auth/route-guard";
import { generateSimpleXlsx } from "@/lib/ooxml/simple-xlsx";
import { administrativeToday } from "@/lib/qms/administrative-date";
import { parseOverviewFilters, pendingReadingsSheet } from "@/modules/controlled-documents/readings/overview";
import { EXPORT_ROW_LIMIT, pendingReadingsOverview } from "@/modules/controlled-documents/readings/queries";
export const runtime = "nodejs";

/** D-141: Excel del panel de lecturas pendientes, con los mismos filtros y el mismo orden que la página. */
async function GETAuthenticatedContent(request: Request) {
  const filters = parseOverviewFilters(Object.fromEntries(new URL(request.url).searchParams.entries()));
  const today = administrativeToday();
  const { rows, total } = await pendingReadingsOverview(filters, today, EXPORT_ROW_LIMIT);
  if (total > rows.length) return Response.json({ error: `Hay ${total} lecturas pendientes y el Excel admite ${EXPORT_ROW_LIMIT}: acota con los filtros.` }, { status: 400 });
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

import Link from "next/link";
import { PermissionGate } from "@/components/permissions";
import type { AccessPermission } from "@/lib/auth/context";

/**
 * TPL1: en lugar de ofrecer un anexo que fallaría, la ficha explica que falta instalar su plantilla oficial. Solo la
 * ve quien podría descargarlo; a los demás no se les ofrecía nada. Para los documentos que se generan al descargar,
 * se pasa el mismo permiso que el enlace (generar y descargar, TPL2).
 */
export function TemplateMissingNote({ annex, permission = "DOWNLOAD" }: { annex: string; permission?: AccessPermission | AccessPermission[] }) {
  return <PermissionGate permission={permission}><span className="muted-note" data-testid="template-missing">{annex}: plantilla oficial no instalada. <Link href="/settings/versions">Revisar plantillas</Link></span></PermissionGate>;
}

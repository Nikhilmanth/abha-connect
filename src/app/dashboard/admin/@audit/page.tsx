import { getAuditLogsAction } from "@/modules/admin/actions";
import { AuditLedgerExplorer } from "@/modules/admin/components/AuditLedgerExplorer";

export default async function AdminAuditSlot() {
  const data = await getAuditLogsAction(25);
  const events = data.success && data.events ? data.events : [];

  return <AuditLedgerExplorer initialEvents={events} />;
}

import { getCurrentUser } from "@/lib/auth";
import { auditToCsv } from "@/lib/csv";
import { loadAudit } from "@/lib/dashboard";
import { getDb } from "@/lib/db";
import { simulatedNow } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return new Response("Sign in required.\n", { status: 401 });
  const url = new URL(request.url);
  const { rows } = loadAudit(getDb(), simulatedNow(getDb()), {
    program: url.searchParams.get("program") || undefined,
    department: url.searchParams.get("department") || undefined,
    status: url.searchParams.get("status") || undefined,
  });
  return new Response(auditToCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="northbridge-audit.csv"',
    },
  });
}

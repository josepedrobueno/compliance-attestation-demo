import { STATUS_LABEL } from "@/lib/labels";
import type { DisplayStatus } from "@/lib/types";

export function StatusBadge({ status, testId }: { status: DisplayStatus; testId?: string }) {
  return (
    <span className={`status status-${status}`} data-testid={testId}>
      {STATUS_LABEL[status]}
    </span>
  );
}

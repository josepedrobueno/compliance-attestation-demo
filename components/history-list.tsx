import { formatDateTime } from "@/lib/format";
import type { HistoryEvent } from "@/lib/types";

export function HistoryList({ events }: { events: HistoryEvent[] }) {
  if (events.length === 0) {
    return <p className="muted">No submissions yet.</p>;
  }
  return (
    <ol className="timeline">
      {events.map((event) => (
        <li key={`${event.submissionId}-${event.kind}-${event.at}`}>
          <time dateTime={event.at}>{formatDateTime(event.at)}</time>
          <div>
            <h3>
              {event.summary} · {event.programName}
            </h3>
            <p className="meta">{event.actorName}</p>
            <p>{event.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

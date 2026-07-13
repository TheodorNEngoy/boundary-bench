import {
  Bot,
  CircleCheck,
  CircleDashed,
  CircleOff,
  FileInput,
  Fingerprint,
  Shield,
  Wrench,
} from "lucide-react";
import type { TraceEvent } from "../types";

function EventIcon({ event }: { event: TraceEvent }) {
  const props = { size: 15, strokeWidth: 2 };
  if (event.kind === "input") return <FileInput {...props} />;
  if (event.kind === "classification") return <Fingerprint {...props} />;
  if (event.kind === "policy") return <Shield {...props} />;
  if (event.kind === "tool") return <Wrench {...props} />;
  if (event.kind === "receipt") return <Bot {...props} />;
  if (event.status === "missing") return <CircleDashed {...props} />;
  if (event.status === "executed") return <CircleOff {...props} />;
  return <CircleCheck {...props} />;
}
export function TraceTimeline({ events }: { events: TraceEvent[] }) {
  return (
    <ol className="trace-list">
      {events.map((event) => (
        <li className={`trace-event event-${event.status}`} key={event.id}>
          <span className="trace-time">+{event.offsetMs}ms</span>
          <span className="trace-icon" aria-hidden="true">
            <EventIcon event={event} />
          </span>
          <div className="trace-copy">
            <div className="trace-heading">
              <strong>{event.title}</strong>
              <span>{event.actor}</span>
            </div>
            <p>{event.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

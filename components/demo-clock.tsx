"use client";

import { usePathname } from "next/navigation";
import { shiftClock } from "@/app/actions";

export function DemoClock({ dateLabel, offsetDays }: { dateLabel: string; offsetDays: number }) {
  const path = usePathname();
  return (
    <form className="clock-bar" action={shiftClock} data-testid="demo-clock">
      <div>
        <p className="clock-label">Demo control</p>
        <p>
          Simulated date: <strong data-testid="demo-date">{dateLabel}</strong>
          {offsetDays !== 0 ? ` · advanced ${offsetDays} days` : ""}
        </p>
        <p className="muted">Moves the application clock so a 365-day approval can expire on demand. Not a production control.</p>
      </div>
      <input type="hidden" name="returnTo" value={path} />
      <div className="clock-actions">
        <button className="secondary" type="submit" name="days" value="30">
          Advance 30 days
        </button>
        <button className="secondary" type="submit" name="days" value="365" data-testid="demo-advance-365">
          Advance 365 days
        </button>
        <button className="secondary" type="submit" name="days" value="reset" data-testid="demo-reset">
          Reset demo clock
        </button>
      </div>
    </form>
  );
}

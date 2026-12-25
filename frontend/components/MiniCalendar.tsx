"use client";

interface MiniCalendarProps {
  dateStr: string;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];

export function MiniCalendar({ dateStr }: MiniCalendarProps) {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;

  const year = parsed.getFullYear();
  const month = parsed.getMonth();
  const selectedDay = parsed.getDate();

  const monthName = parsed.toLocaleDateString("en-US", { month: "long" });
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="ink-box p-3">
      <div className="bg-[var(--ink)] text-[var(--paper-light)] px-2.5 py-1 flex items-center justify-between font-mono-archival text-[11px] uppercase tracking-wider">
        <span>{monthName}</span>
        <span className="text-[var(--brass-light)]">{year}</span>
      </div>

      <div className="grid grid-cols-7 gap-0.5 mt-2 text-center font-mono-archival text-[10px]">
        {WEEKDAYS.map((w, idx) => (
          <div key={idx} className="py-1 font-semibold text-[var(--ink-muted)] border-b border-[var(--rule)]">
            {w}
          </div>
        ))}
        {cells.map((day, idx) => {
          const isSelected = day === selectedDay;
          return (
            <div
              key={idx}
              className={`py-1 ${
                day === null
                  ? ""
                  : isSelected
                  ? "bg-[var(--ink)] text-[var(--brass-light)] font-bold"
                  : "text-[var(--ink)]"
              }`}
            >
              {day ?? ""}
            </div>
          );
        })}
      </div>
    </div>
  );
}

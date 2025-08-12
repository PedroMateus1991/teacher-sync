import * as React from "react";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

export type CalendarEvent = {
  id: string;
  date: string; // yyyy-mm-dd
  title: string;
  description?: string;
};

export type ScheduleCalendarProps = {
  selected?: Date;
  onSelect?: (d?: Date) => void;
  eventsByDate?: Record<string, CalendarEvent[]>;
};

export function ScheduleCalendar({ selected, onSelect, eventsByDate = {} }: ScheduleCalendarProps) {
  const eventDays = React.useMemo(() => new Set(Object.keys(eventsByDate)), [eventsByDate]);

  return (
    <div className="rounded-lg border bg-card p-3">
      <DayPicker
        mode="single"
        selected={selected}
        onSelect={onSelect}
        className="rdp"
        modifiers={{ eventDay: (day) => eventDays.has(day.toISOString().slice(0, 10)) }}
        modifiersClassNames={{ eventDay: "bg-accent/70 rounded-md" }}
        weekStartsOn={1}
        showOutsideDays
        captionLayout="buttons"
      />
      <p className="mt-2 text-xs text-muted-foreground">Dias destacados possuem eventos.</p>
    </div>
  );
}

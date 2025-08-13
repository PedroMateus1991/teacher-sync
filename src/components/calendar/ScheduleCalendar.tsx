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
    <div className="w-full h-full rounded-lg border bg-card p-4 md:p-6 shadow-lg flex flex-col">
      <DayPicker
        mode="single"
        selected={selected}
        onSelect={onSelect}
        className="rdp w-full flex-1 text-sm md:text-lg"
        modifiers={{ eventDay: (day) => eventDays.has(day.toISOString().slice(0, 10)) }}
        modifiersClassNames={{ eventDay: "bg-accent/70 rounded-md font-semibold" }}
        weekStartsOn={1}
        showOutsideDays
        captionLayout="buttons"
        formatters={{
          formatCaption: (date) => {
            const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
            return `${months[date.getMonth()]} ${date.getFullYear()}`;
          },
          formatWeekdayName: (date) => {
            const weekdays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
            return weekdays[date.getDay()];
          }
        }}
      />
      <p className="mt-3 text-xs md:text-sm text-muted-foreground text-center">Dias destacados possuem eventos programados.</p>
    </div>
  );
}

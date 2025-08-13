// ScheduleCalendar.tsx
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

export function ScheduleCalendar({
  selected,
  onSelect,
  eventsByDate = {},
}: ScheduleCalendarProps) {
  const eventDays = React.useMemo(
    () => new Set(Object.keys(eventsByDate)),
    [eventsByDate]
  );

  return (
    // Wrapper sem padding para o calendário ocupar 100% da área branca.
    <div className="rounded-lg border bg-card p-0 shadow-lg w-full h-full">
      <DayPicker
        mode="single"
        selected={selected}
        onSelect={onSelect}
        // Responsivo + 100% da largura do contêiner
        className="rdp w-full text-base sm:text-lg"
        // Deixa a tabela com 7 colunas fixas e largura total
        classNames={{
          root: "w-full",
          months: "w-full",
          month: "w-full",
          table: "w-full table-fixed border-collapse",
          head: "",
          head_row: "",
          head_cell:
            "text-center font-medium whitespace-nowrap px-0 py-2 text-xs sm:text-sm",
          row: "",
          cell: "p-0 text-center align-middle",
          day: "w-full h-full py-2 rounded-md focus:outline-none focus:ring-2 ring-offset-2",
          caption: "flex items-center justify-between px-3 sm:px-4 py-3",
          nav: "flex items-center gap-2",
        }}
        // Faz as células se ajustarem ao espaço disponível (preenchendo o retângulo).
        // clamp(min, preferencial baseado na largura do container, max)
        styles={{
          root: {
            // @ts-expect-error CSS var suportada pelo DayPicker
            "--rdp-cell-size":
              "clamp(34px, calc((100% - 2.5rem) / 7), 60px)",
          } as React.CSSProperties,
        }}
        modifiers={{
          eventDay: (day) => eventDays.has(day.toISOString().slice(0, 10)),
        }}
        modifiersClassNames={{
          eventDay: "bg-accent/70 rounded-md font-semibold",
        }}
        weekStartsOn={1}
        showOutsideDays
        captionLayout="buttons"
        formatters={{
          formatCaption: (date) => {
            const months = [
              "Janeiro",
              "Fevereiro",
              "Março",
              "Abril",
              "Maio",
              "Junho",
              "Julho",
              "Agosto",
              "Setembro",
              "Outubro",
              "Novembro",
              "Dezembro",
            ];
            return `${months[date.getMonth()]} ${date.getFullYear()}`;
          },
          // Dias da semana em português (curtos)
          formatWeekdayName: (weekday) =>
            new Intl.DateTimeFormat("pt-BR", { weekday: "short" })
              .format(weekday)
              .replace(".", ""),
        }}
      />
      <p className="mt-2 sm:mt-3 text-xs sm:text-sm text-muted-foreground text-center px-3 sm:px-4 pb-3">
        Dias destacados possuem eventos programados.
      </p>
    </div>
  );
}

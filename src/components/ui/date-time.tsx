"use client";

import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Button,
  Calendar,
  CalendarCell,
  CalendarGrid,
  DateInput,
  DatePicker,
  DateSegment,
  Dialog,
  Group,
  Heading,
  I18nProvider,
  Label,
  Popover,
  Text,
  TimeField,
} from "react-aria-components";
import { parseDate, parseTime, type CalendarDate, type Time } from "@internationalized/date";
import { cn } from "@/lib/utils";

// Shared date and time fields, built on React Aria Components (organizer's
// choice, 2026-12-14). Each field types in segments (day, month, year or hour,
// minute) with the number keyboard on phones, and the date field also opens a
// calendar. A hidden input carries the value in the form's own format
// (YYYY-MM-DD, HH:MM), so server actions read them like any other field.

// One locale everywhere, so the server and the browser render the same
// segments: day-month-year and a 24-hour clock, like the rest of the app.
const LOCALE = "en-GB";

const labelClass = "text-sm font-semibold text-muted-foreground";
const groupClass =
  "flex min-h-11 w-full items-center rounded-lg border border-field-line bg-field pl-3 text-base focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary data-[invalid]:border-bad";
const segmentClass =
  "rounded px-0.5 tabular-nums caret-transparent outline-none data-[placeholder]:text-muted-foreground data-[type=literal]:px-0 focus:bg-primary focus:text-primary-foreground";

interface DateTimeFieldProps {
  name: string;
  label: string;
  /** YYYY-MM-DD for dates, HH:MM for times; empty for none. */
  defaultValue?: string;
  error?: string;
  hint?: React.ReactNode;
  required?: boolean;
  /** Called with the value in the form's format, or "" when cleared or incomplete. */
  onChange?: (value: string) => void;
  className?: string;
}

function safe<T>(parse: () => T): T | null {
  try {
    return parse();
  } catch {
    return null;
  }
}

function Note({ error, hint }: Pick<DateTimeFieldProps, "error" | "hint">) {
  if (error) {
    return (
      <Text slot="errorMessage" className="text-sm text-bad">
        {error}
      </Text>
    );
  }
  return hint ? (
    <Text slot="description" className="text-sm text-muted-foreground">
      {hint}
    </Text>
  ) : null;
}

/** A date typed in segments or picked from a calendar. */
export function DateField({
  name,
  label,
  defaultValue,
  error,
  hint,
  required,
  onChange,
  className,
}: DateTimeFieldProps) {
  const [value, setValue] = useState(defaultValue ?? "");
  const initial = defaultValue ? safe(() => parseDate(defaultValue)) : null;
  return (
    <I18nProvider locale={LOCALE}>
      <DatePicker
        defaultValue={initial}
        isInvalid={Boolean(error)}
        isRequired={required}
        // Errors come from the server; don't block the form on the browser's check.
        validationBehavior="aria"
        onChange={(d: CalendarDate | null) => {
          const next = d ? d.toString() : "";
          setValue(next);
          onChange?.(next);
        }}
        className={cn("flex min-w-0 flex-col gap-1", className)}
      >
        <Label className={labelClass}>{label}</Label>
        <Group className={groupClass}>
          <DateInput className="flex flex-1">
            {(segment) => <DateSegment segment={segment} className={segmentClass} />}
          </DateInput>
          <Button
            aria-label="Open calendar"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-primary outline-none hover:bg-accent-soft data-[focus-visible]:outline-2 data-[focus-visible]:outline-primary"
          >
            <CalendarDays aria-hidden className="size-5" />
          </Button>
        </Group>
        <Note error={error} hint={hint} />
        <Popover
          placement="bottom start"
          className="rounded-lg border border-border bg-background p-2 shadow-lg shadow-shadow outline-none"
        >
          <Dialog aria-label={`Choose ${label.toLowerCase()}`} className="outline-none">
            <MonthCalendar />
          </Dialog>
        </Popover>
      </DatePicker>
      <input type="hidden" name={name} value={value} />
    </I18nProvider>
  );
}

function MonthCalendar() {
  const nav =
    "inline-flex size-11 items-center justify-center rounded-full text-primary outline-none hover:bg-accent-soft data-[focus-visible]:outline-2 data-[focus-visible]:outline-primary";
  return (
    <Calendar>
      <header className="flex items-center justify-between gap-2 pb-1">
        <Button slot="previous" aria-label="Previous month" className={nav}>
          <ChevronLeft aria-hidden className="size-5" />
        </Button>
        <Heading className="text-base font-semibold" />
        <Button slot="next" aria-label="Next month" className={nav}>
          <ChevronRight aria-hidden className="size-5" />
        </Button>
      </header>
      <CalendarGrid className="border-separate border-spacing-0.5 [&_th]:pb-1 [&_th]:text-xs [&_th]:font-semibold [&_th]:text-muted-foreground">
        {(date) => (
          <CalendarCell
            date={date}
            className="flex size-11 items-center justify-center rounded-full text-base tabular-nums outline-none hover:bg-accent-soft data-[disabled]:text-muted-foreground data-[outside-month]:hidden data-[focus-visible]:outline-2 data-[focus-visible]:outline-primary data-[selected]:bg-primary data-[selected]:font-semibold data-[selected]:text-primary-foreground"
          />
        )}
      </CalendarGrid>
    </Calendar>
  );
}

/** A time of day typed in hour and minute segments, on a 24-hour clock. */
export function TimeInput({
  name,
  label,
  defaultValue,
  error,
  hint,
  required,
  onChange,
  className,
}: DateTimeFieldProps) {
  const [value, setValue] = useState(defaultValue ?? "");
  const initial = defaultValue ? safe(() => parseTime(defaultValue)) : null;
  return (
    <I18nProvider locale={LOCALE}>
      <TimeField
        defaultValue={initial}
        isInvalid={Boolean(error)}
        isRequired={required}
        validationBehavior="aria"
        hourCycle={24}
        onChange={(t: Time | null) => {
          const next = t ? t.toString().slice(0, 5) : "";
          setValue(next);
          onChange?.(next);
        }}
        className={cn("flex min-w-0 flex-col gap-1", className)}
      >
        <Label className={labelClass}>{label}</Label>
        <DateInput className={cn(groupClass, "pr-3")}>
          {(segment) => <DateSegment segment={segment} className={segmentClass} />}
        </DateInput>
        <Note error={error} hint={hint} />
      </TimeField>
      <input type="hidden" name={name} value={value} />
    </I18nProvider>
  );
}

"use client";

import { useActionState, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Card, Field } from "@/components/ui/field";
import { ErrorBox } from "@/components/ui/states";
import type { EventFormState } from "@/app/(app)/events/actions";
import { deadlinesOf, formatDay, isDate, isTime, timePlan } from "@/lib/event-time";
import { DEADLINE_FIELDS, DURATION_FIELDS, EVENT_DEFAULTS } from "@/lib/event-fields";

const SEGMENTS: Record<(typeof DURATION_FIELDS)[number], string> = {
  setupMinutes: "Setup and welcome",
  warmupMinutes: "Warmups and exercises",
  performanceMinutes: "Performances",
  breakMinutes: "Break",
  jamMinutes: "Group jam",
};

const DEADLINES: Record<(typeof DEADLINE_FIELDS)[number], string> = {
  lockDaysBefore: "Suggestions close, playlist locks",
  applicationsDaysBefore: "Performance applications close",
  waiveDaysBefore: "Last waive-surprise request",
};

const noop = () => () => {};
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;

type Values = Record<string, string>;

interface EventFormProps {
  action: (prev: EventFormState, form: FormData) => Promise<EventFormState>;
  /** Saved values when editing; empty for a new event. */
  initial?: Values;
  submitLabel: string;
}

/** Create and edit form for an event: basics, theme, time plan and deadlines. */
export function EventForm({ action, initial, submitLabel }: EventFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  // A new event takes the organizer's device time zone.
  const deviceZone = useSyncExternalStore(noop, browserZone, () => "UTC");
  const base: Values = {
    ...Object.fromEntries(Object.entries(EVENT_DEFAULTS).map(([k, v]) => [k, String(v)])),
    ...initial,
  };
  const start = { ...base, ...state.input };
  const [live, setLive] = useState<Values>(start);
  const timeZone = initial?.timeZone ?? deviceZone;
  const err = state.errors ?? {};

  const num = (k: string) => Number(live[k] ?? 0) || 0;
  const plan = timePlan({
    startTime: isTime(live.startTime) ? live.startTime : "19:00",
    endTime: isTime(live.endTime) ? live.endTime : "22:00",
    setupMinutes: num("setupMinutes"),
    warmupMinutes: num("warmupMinutes"),
    performanceMinutes: num("performanceMinutes"),
    breakMinutes: num("breakMinutes"),
    jamMinutes: num("jamMinutes"),
  });
  const dates =
    isDate(live.date ?? "") && isTime(live.startTime ?? "")
      ? deadlinesOf({
          date: live.date,
          startTime: live.startTime,
          endTime: live.endTime,
          timeZone,
          lockDaysBefore: num("lockDaysBefore"),
          applicationsDaysBefore: num("applicationsDaysBefore"),
          waiveDaysBefore: num("waiveDaysBefore"),
        })
      : null;
  const deadlineDate: Record<string, Date | undefined> = {
    lockDaysBefore: dates?.lock,
    applicationsDaysBefore: dates?.performanceApplications,
    waiveDaysBefore: dates?.waiveRequests,
  };

  return (
    <form
      action={formAction}
      // Keep the live totals and dates in step with what is typed.
      onChange={(e) => {
        const t = e.target as unknown as HTMLInputElement;
        if (t.name) setLive((v) => ({ ...v, [t.name]: t.value }));
      }}
      className="flex flex-col gap-4"
      noValidate
    >
      <input type="hidden" name="timeZone" value={timeZone} />
      {state.error && <ErrorBox title={state.error} />}
      {state.errors && <ErrorBox title="Some fields need a look. Nothing was saved yet." />}
      <div className="grid gap-4 *:min-w-0 lg:grid-cols-2 lg:items-start landscape-phone:grid-cols-2">
        <Card aria-labelledby="basics">
          <h2 id="basics" className="text-lg font-semibold">
            Basics
          </h2>
          <Field
            name="title"
            label="Title"
            defaultValue={start.title}
            error={err.title}
            maxLength={120}
            required
          />
          <Field
            name="date"
            label="Date"
            type="date"
            defaultValue={start.date}
            error={err.date}
            required
          />
          <div className="grid grid-cols-2 gap-3 *:min-w-0">
            <Field
              name="startTime"
              label="Starts"
              type="time"
              defaultValue={start.startTime}
              error={err.startTime}
              required
            />
            <Field
              name="endTime"
              label="Ends"
              type="time"
              defaultValue={start.endTime}
              error={err.endTime}
              required
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Times are in {timeZone.replace(/_/g, " ")}.
          </p>
          <Field
            name="venue"
            label="Venue"
            defaultValue={start.venue}
            error={err.venue}
            maxLength={200}
          />
          <h2 className="mt-2 text-lg font-semibold">Theme</h2>
          <Field
            name="themeTitle"
            label="Theme title"
            defaultValue={start.themeTitle}
            error={err.themeTitle}
            maxLength={120}
          />
          <Field
            name="themeDescription"
            label="Description shown to singers"
            multiline
            defaultValue={start.themeDescription}
            error={err.themeDescription}
            maxLength={2000}
          />
        </Card>
        <div className="flex flex-col gap-4">
          <Card aria-labelledby="plan">
            <h2 id="plan" className="text-lg font-semibold">
              Time plan
            </h2>
            <p className="text-sm text-muted-foreground">Minutes for each part of the evening.</p>
            <div className="grid grid-cols-[1fr_6rem] items-center gap-x-3 gap-y-2">
              {DURATION_FIELDS.map((k) => (
                <NumberRow key={k} name={k} label={SEGMENTS[k]} value={start[k]} error={err[k]} />
              ))}
            </div>
            <p
              role="status"
              className={plan.over > 0 ? "font-semibold text-warn" : "text-muted-foreground"}
            >
              {plan.planned} of {plan.available} minutes planned
              {plan.over > 0 ? `: ${plan.over} over. Shorten a part or end later.` : "."}
            </p>
          </Card>
          <Card aria-labelledby="deadlines">
            <h2 id="deadlines" className="text-lg font-semibold">
              Deadlines
            </h2>
            <p className="text-sm text-muted-foreground">
              Days before the event. They move with the date.
            </p>
            <div className="grid grid-cols-[1fr_6rem] items-center gap-x-3 gap-y-2">
              {DEADLINE_FIELDS.map((k) => (
                <NumberRow
                  key={k}
                  name={k}
                  label={DEADLINES[k]}
                  value={start[k]}
                  error={err[k]}
                  detail={deadlineDate[k] ? formatDay(deadlineDate[k]!, timeZone) : undefined}
                />
              ))}
            </div>
          </Card>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
        <p aria-live="polite" className="text-sm text-ok">
          {state.saved && !pending ? "Saved." : ""}
        </p>
      </div>
    </form>
  );
}

function NumberRow({
  name,
  label,
  value,
  error,
  detail,
}: {
  name: string;
  label: string;
  value: string;
  error?: string;
  detail?: string;
}) {
  const id = `f-${name}`;
  return (
    <>
      <label htmlFor={id} className="leading-snug">
        {label}
        {detail && <span className="block text-sm text-muted-foreground">{detail}</span>}
        {error && (
          <span id={`${id}-err`} className="block text-sm text-bad">
            {error}
          </span>
        )}
      </label>
      <input
        id={id}
        name={name}
        type="number"
        inputMode="numeric"
        min={0}
        defaultValue={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className="min-h-11 w-full rounded-lg border border-field-line bg-field px-3 text-right text-base tabular-nums aria-invalid:border-bad"
      />
    </>
  );
}

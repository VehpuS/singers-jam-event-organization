"use client";

import { useActionState, useState } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Field } from "@/components/ui/field";
import { ErrorBox } from "@/components/ui/states";
import type { PartKind } from "@/db/schema";
import { PART_KIND_LABEL, type PartInput } from "@/lib/song-fields";
import { cn } from "@/lib/utils";

interface FormState {
  errors?: Partial<Record<string, string>>;
  error?: string;
  input?: Record<string, string>;
}

interface SongFormProps {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  /** "suggest": a new song for an event, with "tap the one you'll sing" and a link. "edit": the full song. */
  mode: "suggest" | "edit";
  initial: Record<string, string>;
  initialParts: PartInput[];
  submitLabel: string;
}

type DraftPart = PartInput & { key: string };

let nextKey = 0;
const keyed = (p: PartInput): DraftPart => ({ ...p, key: `p${nextKey++}` });

/** Song details and its parts, edited in place. Parts travel as JSON in a hidden field. */
export function SongForm({ action, mode, initial, initialParts, submitLabel }: SongFormProps) {
  const [state, formAction, pending] = useActionState(action, {});
  const start = { ...initial, ...state.input };
  const [parts, setParts] = useState<DraftPart[]>(() => {
    if (state.input?.parts) {
      try {
        return (JSON.parse(state.input.parts) as PartInput[]).map(keyed);
      } catch {}
    }
    return initialParts.map(keyed);
  });
  const [mine, setMine] = useState<number | null>(
    start.mine !== undefined && start.mine !== "" ? Number(start.mine) : null,
  );
  const err = state.errors ?? {};

  const update = (i: number, change: Partial<PartInput>) =>
    setParts((list) => list.map((p, j) => (i === j ? { ...p, ...change } : p)));
  const remove = (i: number) => {
    setParts((list) => list.filter((_, j) => j !== i));
    setMine((m) => (m === i ? null : m !== null && m > i ? m - 1 : m));
  };

  const serialized = JSON.stringify(
    parts.map((p) => ({
      id: p.id,
      name: p.name,
      kind: p.kind,
      rangeNote: p.rangeNote,
      required: p.required,
    })),
  );

  return (
    <form action={formAction} className="flex flex-col gap-4" noValidate>
      {state.error && <ErrorBox title={state.error} />}
      {state.errors && <ErrorBox title="Some fields need a look. Nothing was saved yet." />}
      <input type="hidden" name="parts" value={serialized} />
      <input type="hidden" name="mine" value={mine ?? ""} />
      <div className="grid gap-4 *:min-w-0 lg:grid-cols-2 lg:items-start landscape-phone:grid-cols-2">
        <Card aria-label="Song details">
          <Field
            name="title"
            label="Title"
            defaultValue={start.title}
            error={err.title}
            maxLength={120}
            required
          />
          <Field name="artist" label="Show or artist" defaultValue={start.artist} maxLength={120} />
          <Field
            name="minutes"
            label="Length in minutes"
            inputMode="decimal"
            defaultValue={start.minutes}
            error={err.minutes}
            className="max-w-40"
          />
          {mode === "edit" && (
            <>
              <Field
                name="composer"
                label="Composer"
                defaultValue={start.composer}
                maxLength={120}
              />
              <Field
                name="tags"
                label="Tags"
                hint="Separate with commas, such as duet, comedy."
                defaultValue={start.tags}
                maxLength={200}
              />
            </>
          )}
        </Card>

        <div className="flex flex-col gap-4">
          <Card aria-labelledby="parts-heading">
            <div>
              <h2 id="parts-heading" className="text-lg font-semibold">
                Parts
              </h2>
              <p className="text-sm text-muted-foreground">
                {mode === "suggest"
                  ? "Voice parts or characters. Tap Mine on the one you'll sing."
                  : "Voice parts or characters. Removing a part removes its claims."}
              </p>
            </div>
            {err.parts && <p className="text-sm text-bad">{err.parts}</p>}
            <ul className="flex flex-col gap-3">
              {parts.map((p, i) => (
                <PartEditor
                  key={p.key}
                  part={p}
                  index={i}
                  mine={mode === "suggest" ? mine === i : undefined}
                  showRange={mode === "edit"}
                  onMine={() => setMine(mine === i ? null : i)}
                  onChange={(c) => update(i, c)}
                  onRemove={() => remove(i)}
                />
              ))}
            </ul>
            <Button
              type="button"
              variant="ghost"
              onClick={() =>
                setParts((list) => [
                  ...list,
                  keyed({ name: "", kind: "voice", rangeNote: "", required: true }),
                ])
              }
            >
              <Plus aria-hidden className="size-5" />
              Add a part
            </Button>
          </Card>

          {mode === "suggest" ? (
            <Card aria-label="Link">
              <Field
                name="link"
                label="Recording or lyrics link (optional)"
                type="url"
                inputMode="url"
                placeholder="https://"
                defaultValue={start.link}
                error={err.link}
              />
            </Card>
          ) : (
            <Card aria-label="Lyrics">
              <Field
                name="lyrics"
                label="Lyrics"
                hint="Pasted as plain text, shown on phones and the shared screen."
                multiline
                defaultValue={start.lyrics}
                error={err.lyrics}
                maxLength={20000}
              />
            </Card>
          )}
        </div>
      </div>
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

function PartEditor({
  part,
  index,
  mine,
  showRange,
  onMine,
  onChange,
  onRemove,
}: {
  part: DraftPart;
  index: number;
  mine?: boolean;
  showRange: boolean;
  onMine: () => void;
  onChange: (c: Partial<PartInput>) => void;
  onRemove: () => void;
}) {
  const id = `part-${part.key}`;
  const n = index + 1;
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <label htmlFor={`${id}-name`} className="text-sm font-semibold text-muted-foreground">
            Part {n} name
          </label>
          <input
            id={`${id}-name`}
            value={part.name}
            onChange={(e) => onChange({ name: e.target.value })}
            maxLength={60}
            placeholder="Alto, Elphaba…"
            className="min-h-11 w-full rounded-lg border border-field-line bg-field px-3 text-base"
          />
        </div>
        {mine !== undefined && (
          <button
            type="button"
            aria-pressed={mine}
            onClick={onMine}
            className={cn(
              "inline-flex min-h-11 items-center gap-1 rounded-lg border px-3 font-semibold",
              mine
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border text-primary",
            )}
          >
            {mine && <Check aria-hidden className="size-4" />}
            Mine
          </button>
        )}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove part ${n}${part.name ? `, ${part.name}` : ""}`}
          className="inline-flex size-11 items-center justify-center rounded-lg text-muted-foreground hover:bg-bad-soft hover:text-bad"
        >
          <Trash2 aria-hidden className="size-5" />
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <fieldset className="flex gap-1">
          <legend className="sr-only">Part {n} kind</legend>
          {(["voice", "role"] as PartKind[]).map((k) => (
            <label
              key={k}
              className={cn(
                "inline-flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-[0.9375rem]",
                part.kind === k
                  ? "bg-accent-soft font-semibold text-accent-ink"
                  : "text-muted-foreground",
              )}
            >
              <input
                type="radio"
                className="sr-only"
                name={`${id}-kind`}
                checked={part.kind === k}
                onChange={() => onChange({ kind: k })}
              />
              {PART_KIND_LABEL[k]}
            </label>
          ))}
        </fieldset>
        <label className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem]">
          <input
            type="checkbox"
            checked={!part.required}
            onChange={(e) => onChange({ required: !e.target.checked })}
            className="size-5 accent-primary"
          />
          Optional
        </label>
      </div>
      {showRange && (
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-range`} className="text-sm font-semibold text-muted-foreground">
            Part {n} range (optional)
          </label>
          <input
            id={`${id}-range`}
            value={part.rangeNote}
            onChange={(e) => onChange({ rangeNote: e.target.value })}
            maxLength={60}
            placeholder="G3–E5"
            className="min-h-11 w-full rounded-lg border border-field-line bg-field px-3 text-base"
          />
        </div>
      )}
    </li>
  );
}

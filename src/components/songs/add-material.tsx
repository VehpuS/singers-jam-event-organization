"use client";

import { useActionState, useId, useRef, useState } from "react";
import type { MaterialState, UploadTicket } from "@/app/(app)/songs/actions";
import { Button } from "@/components/ui/button";
import { Card, Field } from "@/components/ui/field";
import { ErrorBox } from "@/components/ui/states";
import { checkUpload, LINK_KINDS, MATERIAL_KIND_LABEL, UPLOAD_ACCEPT } from "@/lib/song-fields";

interface PartOption {
  id: string;
  name: string;
}

const selectClass = "min-h-11 w-full rounded-lg border border-field-line bg-field px-3 text-base";

function PartSelect({
  id,
  parts,
  defaultValue = "",
}: {
  id: string;
  parts: PartOption[];
  defaultValue?: string;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold text-muted-foreground">
        For
      </label>
      <select id={id} name="partId" className={selectClass} defaultValue={defaultValue}>
        <option value="">The whole song</option>
        {parts.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Add a link (recording, video, lyrics, rehearsal track, sheet music). */
export function AddLink({
  parts,
  action,
}: {
  parts: PartOption[];
  action: (prev: MaterialState, form: FormData) => Promise<MaterialState>;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const kindId = useId();
  const partId = useId();
  return (
    <Card aria-labelledby="add-link">
      <h2 id="add-link" className="text-lg font-semibold">
        Add a link
      </h2>
      {/* A fresh key after each answer: cleared after a save, refilled after an error. */}
      <form key={state.attempt ?? 0} action={formAction} className="flex flex-col gap-3" noValidate>
        {state.error && <ErrorBox title={state.error} />}
        <div className="grid grid-cols-2 gap-3 *:min-w-0">
          <div className="flex flex-col gap-1">
            <label htmlFor={kindId} className="text-sm font-semibold text-muted-foreground">
              What is it
            </label>
            <select
              id={kindId}
              name="kind"
              className={selectClass}
              defaultValue={state.input?.kind ?? "recording"}
            >
              {LINK_KINDS.map((k) => (
                <option key={k} value={k}>
                  {MATERIAL_KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </div>
          <PartSelect id={partId} parts={parts} defaultValue={state.input?.partId} />
        </div>
        <Field
          name="url"
          defaultValue={state.input?.url}
          label="Link"
          type="url"
          inputMode="url"
          placeholder="https://"
          error={state.fieldError}
        />
        <Field
          name="label"
          label="Label (optional)"
          placeholder="Original cast, piano only…"
          defaultValue={state.input?.label}
        />
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending}>
            {pending ? "Adding…" : "Add link"}
          </Button>
          <p aria-live="polite" className="text-sm text-ok">
            {state.done && !pending && !state.input ? "Added." : ""}
          </p>
        </div>
      </form>
    </Card>
  );
}

/** Upload sheet music, MusicXML or MIDI straight to storage, then record it. */
export function UploadFile({
  parts,
  enabled,
  requestUpload,
  finishUpload,
}: {
  parts: PartOption[];
  enabled: boolean;
  requestUpload: (fileName: string, size: number) => Promise<UploadTicket>;
  finishUpload: (key: string, fileName: string, partId: string | null) => Promise<MaterialState>;
}) {
  const fileId = useId();
  const partId = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, setError] = useState<string>();
  const [status, setStatus] = useState<"idle" | "uploading" | "done">("idle");

  if (!enabled) {
    return (
      <Card aria-labelledby="upload">
        <h2 id="upload" className="text-lg font-semibold">
          Upload sheet music
        </h2>
        <p className="text-muted-foreground">
          File uploads aren&apos;t set up yet. Add a link to the sheet music instead, such as a
          Google Drive or Dropbox link.
        </p>
      </Card>
    );
  }

  async function upload(form: FormData) {
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return setError("Choose a file first.");
    const check = checkUpload(file.name, file.size);
    if (!check.ok) return setError(check.error);
    setError(undefined);
    setStatus("uploading");
    try {
      const ticket = await requestUpload(file.name, file.size);
      if ("error" in ticket) throw new Error(ticket.error);
      const body = new FormData();
      for (const [k, v] of Object.entries(ticket.fields)) body.append(k, v);
      body.append("file", file);
      const res = await fetch(ticket.url, { method: "POST", body });
      if (!res.ok) throw new Error("The upload didn't go through. Try again.");
      const part = String(form.get("partId") ?? "") || null;
      const result = await finishUpload(ticket.key, file.name, part);
      if (result.error) throw new Error(result.error);
      formRef.current?.reset();
      setStatus("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "The upload didn't go through. Try again.");
      setStatus("idle");
    }
  }

  return (
    <Card aria-labelledby="upload">
      <h2 id="upload" className="text-lg font-semibold">
        Upload sheet music
      </h2>
      <p className="text-sm text-muted-foreground">
        PDF, MusicXML or MIDI, up to 10 MB. Add audio and video as links.
      </p>
      <form ref={formRef} action={upload} className="flex flex-col gap-3">
        {error && <ErrorBox title={error} />}
        <div className="flex flex-col gap-1">
          <label htmlFor={fileId} className="text-sm font-semibold text-muted-foreground">
            File
          </label>
          <input
            id={fileId}
            name="file"
            type="file"
            accept={UPLOAD_ACCEPT}
            className="min-h-11 w-full rounded-lg border border-field-line bg-field px-3 py-2 text-base file:mr-3 file:rounded-md file:border-0 file:bg-accent-soft file:px-3 file:py-1 file:font-semibold file:text-accent-ink"
          />
        </div>
        <PartSelect id={partId} parts={parts} />
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={status === "uploading"}>
            {status === "uploading" ? "Uploading…" : "Upload"}
          </Button>
          <p aria-live="polite" className="text-sm text-ok">
            {status === "done" ? "Uploaded." : ""}
          </p>
        </div>
      </form>
    </Card>
  );
}

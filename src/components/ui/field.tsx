import { cn } from "@/lib/utils";

const inputClass =
  "min-h-11 w-full rounded-lg border border-field-line bg-field px-3 text-base aria-invalid:border-bad";

interface FieldProps extends Omit<React.ComponentProps<"input">, "name"> {
  name: string;
  label: string;
  error?: string;
  hint?: React.ReactNode;
  multiline?: boolean;
}

/** A labelled input with its hint or error underneath, wired up for screen readers. */
export function Field({ name, label, error, hint, multiline, className, ...props }: FieldProps) {
  const id = `f-${name}`;
  const noteId = `${id}-note`;
  const shared = {
    id,
    name,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error || hint ? noteId : undefined,
  };
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className="text-sm font-semibold text-muted-foreground">
        {label}
      </label>
      {multiline ? (
        <textarea
          {...shared}
          defaultValue={props.defaultValue as string}
          maxLength={props.maxLength}
          rows={4}
          className={cn(inputClass, "py-2")}
        />
      ) : (
        <input {...shared} {...props} className={inputClass} />
      )}
      {(error || hint) && (
        <p id={noteId} className={cn("text-sm", error ? "text-bad" : "text-muted-foreground")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

export function Card({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      className={cn("flex min-w-0 flex-col gap-3 rounded-lg bg-surface p-4", className)}
      {...props}
    />
  );
}

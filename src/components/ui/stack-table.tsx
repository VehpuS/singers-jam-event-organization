import { cn } from "@/lib/utils";

export interface StackColumn<Row> {
  key: string;
  label: string;
  cell: (row: Row) => React.ReactNode;
  /** Right-align numbers in the wide layout. */
  numeric?: boolean;
}

interface StackTableProps<Row> {
  caption: string;
  columns: StackColumn<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
}

/**
 * An admin table that becomes stacked cards when its container is narrower
 * than about 600px (a phone, or a narrow pane), using a container query so it
 * fits wherever it is placed. Each cell repeats its column label as a card.
 */
export function StackTable<Row>({ caption, columns, rows, rowKey }: StackTableProps<Row>) {
  return (
    <div className="@container">
      <table
        // Explicit roles keep table semantics when cells are restyled as cards.
        role="table"
        className="w-full border-collapse text-[0.9375rem]"
      >
        <caption className="sr-only">{caption}</caption>
        <thead className="@max-[37.5rem]:sr-only">
          <tr role="row">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                role="columnheader"
                className={cn(
                  "border-b border-border px-2.5 py-2 text-left text-xs font-semibold tracking-wide text-muted-foreground uppercase",
                  c.numeric && "text-right",
                )}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="@max-[37.5rem]:flex @max-[37.5rem]:flex-col @max-[37.5rem]:gap-2.5">
          {rows.map((row) => (
            <tr
              key={rowKey(row)}
              role="row"
              className="@max-[37.5rem]:flex @max-[37.5rem]:flex-col @max-[37.5rem]:rounded-lg @max-[37.5rem]:bg-surface @max-[37.5rem]:px-3.5 @max-[37.5rem]:py-2"
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  data-label={c.label}
                  role="cell"
                  className={cn(
                    "border-b border-border px-2.5 py-2 align-top",
                    c.numeric && "text-right tabular-nums",
                    "@max-[37.5rem]:flex @max-[37.5rem]:empty:hidden @max-[37.5rem]:justify-between @max-[37.5rem]:gap-3 @max-[37.5rem]:border-0 @max-[37.5rem]:px-0 @max-[37.5rem]:py-1 @max-[37.5rem]:text-right",
                    "@max-[37.5rem]:before:text-left @max-[37.5rem]:before:text-muted-foreground @max-[37.5rem]:before:content-[attr(data-label)]",
                  )}
                >
                  {c.cell(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

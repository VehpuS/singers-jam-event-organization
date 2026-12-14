import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StackTable } from "./stack-table";

describe("StackTable", () => {
  const html = renderToStaticMarkup(
    <StackTable
      caption="Attendees"
      rowKey={(r) => r.name}
      rows={[{ name: "Noa", claims: 3 }]}
      columns={[
        { key: "name", label: "Singer", cell: (r) => r.name },
        { key: "claims", label: "Claims", cell: (r) => r.claims, numeric: true },
      ]}
    />,
  );

  it("labels each cell with its column, for the stacked card layout", () => {
    expect(html).toContain('data-label="Singer"');
    expect(html).toContain('data-label="Claims"');
  });

  it("keeps table semantics and a caption", () => {
    expect(html).toContain('role="cell"');
    expect(html).toContain("<caption");
    expect(html).toContain("@container");
  });
});

/** Shows the little formatting the assistant may use. Everything else, including HTML and links, stays plain text. */
const Bold = ({ text }: { text: string }) => <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))}</>;

const isRow = (line: string) => /^\s*\|.*\|\s*$/.test(line);
const isBullet = (line: string) => /^\s*([-*•]|\d+[.)])\s+/.test(line);
const cells = (line: string) => line.trim().slice(1, -1).split("|").map((c) => c.trim());
const isAmount = (cell: string | undefined) => /^(Rs\s*)?-?[\d,.]+%?$/.test((cell ?? "").replaceAll("**", ""));

export function AnswerText({ text }: { text: string }) {
  // Neighbouring lines of the same kind belong together.
  const blocks: { kind: "table" | "list" | "text"; lines: string[] }[] = [];
  let open = false;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/^#+\s+/, "").trimEnd();
    if (!line.trim()) { open = false; continue; }
    const kind = isRow(line) ? "table" : isBullet(line) ? "list" : "text";
    if (open && blocks.at(-1)?.kind === kind) blocks.at(-1)!.lines.push(line);
    else blocks.push({ kind, lines: [line] });
    open = true;
  }
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 wrap-anywhere">
      {blocks.map((b, i) => {
        if (b.kind === "text") return <p key={i} className="whitespace-pre-line"><Bold text={b.lines.join("\n")} /></p>;
        if (b.kind === "list") return <ul key={i} className="list-disc space-y-1 pl-5">{b.lines.map((l, n) => <li key={n}><Bold text={l.replace(/^\s*([-*•]|\d+[.)])\s+/, "")} /></li>)}</ul>;
        const [head, ...rows] = b.lines.filter((l) => !/^[\s|:-]+$/.test(l)).map(cells);
        if (!head) return null;
        return (
          <div key={i} className="data-table relative overflow-x-auto border border-navy-line wrap-normal" role="group" aria-label="Table in the answer" tabIndex={0}>
            <table>
              <thead><tr>{head.map((h, n) => <th key={n} scope="col" className={isAmount(rows[0]?.[n]) ? "num" : ""}><Bold text={h} /></th>)}</tr></thead>
              <tbody>{rows.map((r, n) => <tr key={n}>{head.map((_, c) => <td key={c} className={isAmount(r[c]) ? "num" : ""}><Bold text={r[c] ?? ""} /></td>)}</tr>)}</tbody>
            </table>
          </div>
        );
      })}
    </div>
  );
}

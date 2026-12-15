import { LEVEL_META } from "@/lib/levels";
import type { SavedResult } from "@/lib/schema";
import { card } from "./ui";

const dateFmt = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

export function SavedResultsList({ results }: { results: readonly SavedResult[] }) {
  return (
    <ol className={`${card} divide-y divide-black/5 p-0 sm:p-0`}>
      {results.map((r) => (
        <li
          key={r.id}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 py-3"
        >
          <span className="min-w-0 font-semibold break-words">{r.nickname}</span>
          <span className="flex gap-3 text-sm text-muted">
            <span>{LEVEL_META[r.level].name}</span>
            <span className="font-semibold text-ink">
              {r.score}/{r.total}
            </span>
            <time dateTime={r.date}>{dateFmt.format(new Date(r.date))}</time>
          </span>
        </li>
      ))}
    </ol>
  );
}

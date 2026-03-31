import { ChildAvatar } from "@/components/children/child-avatar";

export type RankingRow = {
  id: string;
  name: string;
  points: number;
};

export type PointsRankingProps = {
  rows: RankingRow[];
};

export function PointsRanking({ rows }: PointsRankingProps) {
  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
        Adicione crianças em Filhos para ver o ranking de pontos.
      </p>
    );
  }

  const maxPoints = Math.max(...rows.map((r) => r.points), 1);

  return (
    <ol className="space-y-3" aria-label="Ranking por pontos">
      {rows.map((child, index) => {
        const place = index + 1;
        const widthPct = Math.round((child.points / maxPoints) * 100);
        return (
          <li
            key={child.id}
            className="rounded-xl border border-border bg-card p-3 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <span
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground"
                aria-hidden
              >
                {place}
              </span>
              <ChildAvatar name={child.name} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate font-medium text-foreground">
                    {child.name}
                  </p>
                  <p className="shrink-0 text-sm font-semibold tabular-nums text-primary">
                    {child.points}{" "}
                    <span className="font-normal text-muted-foreground">
                      {child.points === 1 ? "pt" : "pts"}
                    </span>
                  </p>
                </div>
                <div
                  className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted"
                  role="presentation"
                >
                  <div
                    className="h-full min-w-0 rounded-full bg-primary transition-[width]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

import {
  pointLogKindFromReason,
  pointLogKindLabelPt,
} from "@/lib/point-log";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const dateTimeFmt = new Intl.DateTimeFormat("pt-PT", {
  dateStyle: "short",
  timeStyle: "short",
});

export type ChildHistoryRow = {
  id: string;
  createdAt: Date;
  reason: string;
  amount: number;
};

export type ChildHistorySectionProps = {
  childId: string;
  rows: ChildHistoryRow[];
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
};

export function ChildHistorySection({
  childId,
  rows,
  page,
  totalPages,
  totalCount,
  pageSize,
}: ChildHistorySectionProps) {
  const basePath = `/children/${childId}`;

  return (
    <section className="space-y-3">
      <h2 className="text-base font-semibold text-foreground">
        Histórico de ocorrências
      </h2>
      <p className="text-sm text-muted-foreground">
        Tarefas concluídas, advertências e resgates de recompensas (
        {totalCount} registo{totalCount === 1 ? "" : "s"}).
      </p>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-8 text-center text-sm text-muted-foreground">
          Ainda não há registos para esta criança.
        </p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Data</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="min-w-48 whitespace-normal">
                Detalhe
              </TableHead>
              <TableHead>Pontos</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const kind = pointLogKindFromReason(row.reason);
              return (
                <TableRow key={row.id}>
                  <TableCell className="whitespace-nowrap">
                    {dateTimeFmt.format(row.createdAt)}
                  </TableCell>
                  <TableCell>{pointLogKindLabelPt(kind)}</TableCell>
                  <TableCell className="max-w-md whitespace-normal">
                    {row.reason}
                  </TableCell>
                  <TableCell
                    className={
                      row.amount < 0 ? "text-destructive" : "text-foreground"
                    }
                  >
                    {row.amount > 0 ? `+${row.amount}` : row.amount}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent className="flex-wrap gap-1">
            <PaginationItem>
              <PaginationPrevious
                text="Anterior"
                href={page <= 1 ? "#" : `${basePath}?page=${page - 1}`}
                aria-disabled={page <= 1}
                className={
                  page <= 1 ? "pointer-events-none opacity-50" : undefined
                }
              />
            </PaginationItem>
            {totalPages <= 9 ? (
              Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <PaginationItem key={p}>
                  <PaginationLink
                    href={`${basePath}?page=${p}`}
                    isActive={p === page}
                    size="icon"
                  >
                    {p}
                  </PaginationLink>
                </PaginationItem>
              ))
            ) : (
              <PaginationItem>
                <span className="px-2 text-sm text-muted-foreground">
                  {page} / {totalPages}
                </span>
              </PaginationItem>
            )}
            <PaginationItem>
              <PaginationNext
                text="Seguinte"
                href={
                  page >= totalPages ? "#" : `${basePath}?page=${page + 1}`
                }
                aria-disabled={page >= totalPages}
                className={
                  page >= totalPages
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {totalPages > 1 && (
        <p className="text-center text-xs text-muted-foreground">
          Página {page} de {totalPages} · {pageSize} por página
        </p>
      )}
    </section>
  );
}

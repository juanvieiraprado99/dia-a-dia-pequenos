"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  approveFamilyRequest,
  rejectFamilyRequest,
} from "@/app/actions/family-requests";
import { familyKinshipLabel } from "@/lib/family-kinship";
import type { PendingRequestRow } from "@/lib/family-requests-data";

function formatRelativePt(iso: string) {
  const d = new Date(iso);
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

export type PendingRequestsListProps = {
  requests: PendingRequestRow[];
};

export function PendingRequestsList({ requests }: PendingRequestsListProps) {
  const router = useRouter();

  if (requests.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        Nenhum pedido pendente.
      </p>
    );
  }

  return (
    <ul className="space-y-4">
      {requests.map((r) => (
        <li
          key={r.id}
          className="rounded-xl border border-border bg-background p-3"
        >
          <p className="font-medium text-foreground">{r.name}</p>
          <p className="text-sm text-muted-foreground">{r.email}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Papel pedido:{" "}
            {r.requestedKinship
              ? familyKinshipLabel(r.requestedKinship)
              : "não definido (pedido antigo)"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatRelativePt(r.createdAt)}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <form
              className="inline"
              action={async (fd) => {
                const res = await approveFamilyRequest(fd);
                if (res && "error" in res && res.error) {
                  toast.error(res.error);
                  return;
                }
                toast.success("Pedido aprovado.");
                router.refresh();
              }}
            >
              <input type="hidden" name="requestId" value={r.id} />
              <Button type="submit" size="sm">
                Aprovar
              </Button>
            </form>
            <form
              className="inline"
              action={async (fd) => {
                const res = await rejectFamilyRequest(fd);
                if (res && "error" in res && res.error) {
                  toast.error(res.error);
                  return;
                }
                toast.success("Pedido recusado.");
                router.refresh();
              }}
            >
              <input type="hidden" name="requestId" value={r.id} />
              <Button type="submit" variant="outline" size="sm">
                Recusar
              </Button>
            </form>
          </div>
        </li>
      ))}
    </ul>
  );
}

"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { redeemRewardAction } from "@/app/actions/rewards";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type ChildOption = { id: string; name: string; points: number };

function RedeemSubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      className="min-h-11 w-full"
      disabled={pending}
      type="submit"
      variant="secondary"
    >
      {pending ? "A processar…" : "Resgatar"}
    </Button>
  );
}

export type RewardRedeemFormProps = {
  rewardId: string;
  cost: number;
  childrenOptions: ChildOption[];
};

export function RewardRedeemForm({
  rewardId,
  cost,
  childrenOptions,
}: RewardRedeemFormProps) {
  const [state, formAction] = useActionState(redeemRewardAction, undefined);
  const noKids = childrenOptions.length === 0;

  if (noKids) {
    return (
      <p className="mt-3 border-t border-border pt-3 text-sm text-muted-foreground">
        Adicione uma criança em{" "}
        <Link href="/children" className="font-medium text-foreground underline">
          Filhos
        </Link>{" "}
        para poder resgatar.
      </p>
    );
  }

  return (
    <form action={formAction} className="mt-3 space-y-2 border-t border-border pt-3">
      <input name="rewardId" type="hidden" value={rewardId} />
      <Label htmlFor={`child-${rewardId}`}>Resgatar para</Label>
      <Select name="childId" required defaultValue={null}>
        <SelectTrigger id={`child-${rewardId}`} className="w-full">
          <SelectValue placeholder="Quem recebe…" />
        </SelectTrigger>
        <SelectContent>
          {childrenOptions.map((c) => (
            <SelectItem key={c.id} value={c.id}>
              {c.name} ({c.points} pts)
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-xs text-muted-foreground">
        Serão descontados {cost} pontos da criança escolhida.
      </p>
      {state?.error && (
        <p className="text-sm text-destructive" role="alert">
          {state.error}
        </p>
      )}
      <RedeemSubmitButton />
    </form>
  );
}

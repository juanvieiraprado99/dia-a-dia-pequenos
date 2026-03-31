"use client";

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { toast } from "sonner";
import { updateFamilyKinshipAction } from "@/app/actions/family-kinship";
import { Button } from "@/components/ui/button";
import { FamilyKinshipSelect } from "@/components/familia/family-kinship-select";
import type { FamilyKinship } from "../../../generated/prisma/client";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      size="sm"
      variant="secondary"
      className="w-full shrink-0 sm:w-auto"
      disabled={pending}
    >
      {pending ? "A guardar…" : "Guardar"}
    </Button>
  );
}

type ChangeKinshipFormProps = {
  currentKinship: FamilyKinship;
};

export function ChangeKinshipForm({ currentKinship }: ChangeKinshipFormProps) {
  const [state, action] = useActionState(updateFamilyKinshipAction, undefined);
  const prevState = useRef(state);

  useEffect(() => {
    if (state === prevState.current) return;
    prevState.current = state;
    if (!state) return;
    if (state.ok) toast.success("Papel atualizado.");
    if (state.error) toast.error(state.error);
  }, [state]);

  return (
    <div className="rounded-lg border border-border bg-muted/20 p-3 sm:p-4">
      <form action={action} className="space-y-3">
        <div>
          <label
            htmlFor="familyKinship-edit"
            className="block text-xs font-medium text-muted-foreground whitespace-normal"
          >
            Mudar o teu papel
          </label>
          <p className="mt-1 text-[0.7rem] text-muted-foreground/90">
            Escolhe outro vínculo na família e guarda. Só pode haver um pai e uma
            mãe por família.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <FamilyKinshipSelect
            id="familyKinship-edit"
            name="familyKinship"
            required
            defaultValue={currentKinship}
            className="min-w-0 flex-1"
          />
          <SubmitButton />
        </div>
      </form>
    </div>
  );
}

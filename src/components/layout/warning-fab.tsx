"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { AlertTriangle, X } from "lucide-react";
import {
  applyWarningAction,
  type ApplyWarningState,
} from "@/app/actions/warnings";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export type WarningChildOption = { id: string; name: string };

const SEVERITY_OPTIONS = [
  { value: 5, label: "Leve", sub: "−5 pontos" },
  { value: 20, label: "Média", sub: "−20 pontos" },
  { value: 100, label: "Grave", sub: "−100 pontos" },
] as const;

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button className="min-h-11 w-full" disabled={pending} type="submit">
      {pending ? "A registar…" : "Registar advertência"}
    </Button>
  );
}

type WarningModalBodyProps = {
  childrenOptions: WarningChildOption[];
  titleId: string;
  onClose: () => void;
};

function WarningModalBody({
  childrenOptions,
  titleId,
  onClose,
}: WarningModalBodyProps) {
  const [state, formAction] = useActionState<
    ApplyWarningState,
    FormData
  >(applyWarningAction, undefined);
  const panelRef = useRef<HTMLDivElement>(null);
  const noKids = childrenOptions.length === 0;

  useEffect(() => {
    const t = window.setTimeout(() => {
      panelRef.current
        ?.querySelector<HTMLElement>(
          "[data-slot=select-trigger],button[type=submit]"
        )
        ?.focus();
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="relative z-10 flex max-h-[90vh] w-full max-w-md flex-col rounded-t-2xl border border-border bg-card shadow-lg sm:rounded-2xl"
    >
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <h2 id={titleId} className="text-lg font-semibold">
          Advertência rápida
        </h2>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="text-muted-foreground"
          aria-label="Fechar"
        >
          <X className="size-5" />
        </Button>
      </div>

      <div className="overflow-y-auto px-4 py-4">
        {noKids ? (
          <p className="text-sm text-muted-foreground">
            Adicione crianças em Filhos para poder registar advertências.
          </p>
        ) : (
          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="warn-child">Criança</Label>
              <Select name="childId" required defaultValue={null}>
                <SelectTrigger id="warn-child" className="w-full">
                  <SelectValue placeholder="Selecionar…" />
                </SelectTrigger>
                <SelectContent>
                  {childrenOptions.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="warn-reason">Motivo</Label>
              <Textarea
                id="warn-reason"
                name="reason"
                required
                minLength={3}
                rows={3}
                placeholder="Ex.: Desobedeceu ao combinado"
              />
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">Gravidade</legend>
              <div className="grid gap-2">
                {SEVERITY_OPTIONS.map(({ value, label, sub }) => (
                  <label
                    key={value}
                    className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-border bg-background px-3 py-2 has-checked:border-destructive/60 has-checked:bg-destructive/10"
                  >
                    <input
                      type="radio"
                      name="severity"
                      value={String(value)}
                      defaultChecked={value === 5}
                      className="size-4 border-input text-destructive"
                    />
                    <span className="text-sm">
                      <span className="font-medium text-foreground">
                        {label}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {sub}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {state?.ok ? (
              <p className="rounded-lg bg-primary/10 px-3 py-2 text-sm font-medium text-primary">
                Advertência registada. Os pontos foram atualizados.
              </p>
            ) : null}

            {state && "error" in state && state.error ? (
              <p className="text-sm text-destructive" role="alert">
                {state.error}
              </p>
            ) : null}

            {state?.ok ? (
              <Button
                type="button"
                className="min-h-11 w-full"
                variant="secondary"
                onClick={onClose}
              >
                Fechar
              </Button>
            ) : (
              <SubmitButton />
            )}
          </form>
        )}
      </div>
    </div>
  );
}

export type WarningFabProps = {
  childrenOptions: WarningChildOption[];
};

export function WarningFab({ childrenOptions }: WarningFabProps) {
  const [open, setOpen] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function handleOpen() {
    setSessionKey((k) => k + 1);
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-4 z-40 flex size-14 items-center justify-center rounded-full bg-destructive text-destructive-foreground shadow-lg ring-2 ring-background transition-transform enabled:active:scale-95 lg:bottom-6"
        aria-label="Advertência rápida"
      >
        <AlertTriangle className="size-7" aria-hidden />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
          <button
            type="button"
            className="absolute inset-0 bg-black/50"
            aria-label="Fechar"
            onClick={() => setOpen(false)}
          />
          <WarningModalBody
            key={sessionKey}
            childrenOptions={childrenOptions}
            titleId={titleId}
            onClose={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}

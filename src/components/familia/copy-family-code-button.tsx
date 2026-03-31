"use client";

import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyFamilyCodeButton({ code }: { code: string }) {
  const [done, setDone] = useState(false);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    } catch {
      /* ignore */
    }
  }, [code]);

  return (
    <Button type="button" variant="secondary" size="sm" onClick={copy}>
      {done ? "Copiado" : "Copiar"}
    </Button>
  );
}

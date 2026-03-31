"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  FAMILY_KINSHIP_VALUES,
  familyKinshipLabel,
} from "@/lib/family-kinship";

type FamilyKinshipSelectProps = {
  name: string;
  id?: string;
  required?: boolean;
  className?: string;
  defaultValue?: string;
};

export function FamilyKinshipSelect({
  name,
  id,
  required,
  className,
  defaultValue,
}: FamilyKinshipSelectProps) {
  return (
    <Select
      name={name}
      required={required}
      defaultValue={defaultValue ?? null}
    >
      <SelectTrigger id={id} className={cn("w-full", className)}>
        <SelectValue placeholder="Escolher…" />
      </SelectTrigger>
      <SelectContent>
        {FAMILY_KINSHIP_VALUES.map((v) => (
          <SelectItem key={v} value={v}>
            {familyKinshipLabel(v)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

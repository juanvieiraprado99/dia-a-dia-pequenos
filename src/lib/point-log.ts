export type PointLogKind = "task" | "warning" | "reward" | "other";

export function pointLogKindFromReason(reason: string): PointLogKind {
  if (reason.startsWith("Tarefa concluída")) return "task";
  if (reason.startsWith("Advertência")) return "warning";
  if (reason.startsWith("Resgate:")) return "reward";
  return "other";
}

export function pointLogKindLabelPt(kind: PointLogKind): string {
  switch (kind) {
    case "task":
      return "Tarefa";
    case "warning":
      return "Advertência";
    case "reward":
      return "Resgate";
    default:
      return "Outro";
  }
}

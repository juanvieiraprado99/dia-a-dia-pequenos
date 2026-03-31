import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { hueFromString, initialsFromName } from "@/lib/initials";
import { cn } from "@/lib/utils";

export type ChildAvatarProps = {
  name: string;
  avatarUrl?: string | null;
  className?: string;
};

export function ChildAvatar({
  name,
  avatarUrl,
  className,
}: ChildAvatarProps) {
  const label = initialsFromName(name);
  const hue = hueFromString(name.trim() || "x");
  const url = avatarUrl?.trim();

  return (
    <Avatar className={cn("size-12", className)} aria-hidden>
      {url ? (
        <AvatarImage alt="" src={url} className="object-cover" />
      ) : null}
      <AvatarFallback
        className="border-0 bg-transparent text-sm font-semibold text-white shadow-sm"
        style={{
          backgroundColor: `oklch(0.55 0.14 ${hue}deg)`,
        }}
      >
        {label}
      </AvatarFallback>
    </Avatar>
  );
}

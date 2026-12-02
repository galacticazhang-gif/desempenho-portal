import { Badge } from "@/components/ui/badge";
import type { Status, TargetRole } from "@/lib/domain";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const statusClass: Record<Status, string> = {
  draft: "border-amber-800/30 bg-amber-100 text-amber-950",
  published: "border-emerald-800/20 bg-emerald-100 text-emerald-950",
  archived: "border-stone-400 bg-stone-200 text-stone-800",
};

const roleClass: Record<TargetRole, string> = {
  supervisor: "border-teal-800/20 bg-teal-50 text-teal-950",
  senior_leader: "border-orange-800/20 bg-orange-50 text-orange-950",
  leader: "border-sky-800/20 bg-sky-50 text-sky-950",
  acting_leader: "border-violet-800/20 bg-violet-50 text-violet-950",
};

export function StatusBadge({ status, label }: { status: Status; label: string }) {
  return (
    <Badge variant="outline" className={cn("h-6 px-2", statusClass[status])}>
      {label}
    </Badge>
  );
}

export function SampleBadge({ label }: { label: string }) {
  return (
    <Badge variant="outline" className="h-6 border-amber-800/40 bg-amber-50 px-2 text-amber-950">
      {label}
    </Badge>
  );
}

export function RoleList({
  roles,
  dict,
}: {
  roles: TargetRole[];
  dict: Dictionary;
}) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {roles.map((role) => (
        <li key={role}>
          <Badge variant="outline" className={cn("h-6 px-2", roleClass[role])}>
            {dict.roles[role]}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

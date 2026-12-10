import { cn } from "@/lib/utils";

export function Field({ label, className, ...props }: React.ComponentProps<"input"> & { label: string }) {
  return (
    <label className={cn("grid gap-1 text-sm font-medium", className)}>
      {label}
      <input className="min-h-11 w-full rounded-md border border-border bg-card px-3 text-base font-normal" {...props} />
    </label>
  );
}

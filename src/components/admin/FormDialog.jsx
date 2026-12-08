import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// The shell of every admin form: fixed title, scrolling fields and actions that are always in reach.
export default function FormDialog({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  onSubmit,
  submitLabel,
  saving,
  disabled,
  secondary,
  className,
  children,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className={cn(
          "flex max-h-[92dvh] w-[calc(100%-1rem)] flex-col gap-0 overflow-hidden rounded-lg border-primary/40 bg-card p-0 [color-scheme:dark]",
          className,
        )}
      >
        <DialogHeader className="border-b border-border px-5 py-4 pr-12 text-left sm:px-6">
          <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          <div className="flex gap-2 border-t border-border px-5 py-3 sm:px-6">
            {secondary ?? (
              <DialogClose asChild>
                <Button type="button" variant="outline" className="h-11">Cancelar</Button>
              </DialogClose>
            )}
            <Button type="submit" disabled={saving || disabled} className="h-11 flex-1">
              {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {submitLabel}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// A labelled field that shows how many characters are left to use.
export function Field({ id, label, hint, value, max, children }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {max && (
          <span className={cn("text-xs tabular-nums text-muted-foreground", value.length >= max && "text-primary")}>
            {value.length}/{max}
          </span>
        )}
      </div>
      {children}
      {hint && <div className="text-sm text-muted-foreground">{hint}</div>}
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { returnToSearch } from "@/lib/authReturnTo";

// Small pieces the auth pages share. They are styled for the ivory card from AuthLayout.

export function AuthError({ children }) {
  if (!children) return null;
  return (
    <div role="alert" className="mb-5 border border-crimson/40 bg-crimson/[0.06] p-3 text-[15px] text-crimson">
      {children}
    </div>
  );
}

// A labelled input with a leading icon.
export function AuthField({ id, label, icon: Icon, ...inputProps }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-[15px] font-medium text-ivory-foreground">
        {label}
      </Label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ivory-foreground/50" aria-hidden="true" />
        <Input
          id={id}
          className="h-12 rounded-sm border-ivory-foreground/35 bg-transparent pl-10 text-base md:text-base text-ivory-foreground shadow-none placeholder:text-ivory-foreground/40 focus-visible:ring-2 focus-visible:ring-crimson/50"
          {...inputProps}
        />
      </div>
    </div>
  );
}

export function SubmitButton({ busy, busyLabel, children, ...props }) {
  return (
    <Button
      type="submit"
      className="h-12 w-full bg-ivory-foreground text-base text-ivory hover:bg-ivory-foreground/85"
      disabled={busy}
      {...props}
    >
      {busy ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          {busyLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}

// A link between auth screens that carries the way back (?returnTo=) along.
export function AuthLink({ to, returnTo, className = "font-medium text-crimson underline-offset-4 hover:underline", children }) {
  return (
    <Link to={to} search={returnToSearch(returnTo)} className={className}>
      {children}
    </Link>
  );
}

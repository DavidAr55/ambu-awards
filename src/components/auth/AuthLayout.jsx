import { Link } from "@tanstack/react-router";

// Full-screen page shared by login and register: the form is an ivory invitation on the dark site background.
export function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-10 text-foreground">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-3" aria-label="Los Oscares, ir al inicio">
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-primary" />
          <span className="font-display text-3xl leading-none text-foreground">Los Oscares</span>
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-primary" />
        </Link>

        <div className="frame-ivory bg-ivory p-8 text-ivory-foreground sm:p-10">
          <h1 className="text-center font-display text-4xl leading-tight">{title}</h1>
          {subtitle && <p className="mt-2 text-center font-display text-lg italic text-ivory-foreground/70">{subtitle}</p>}
          <div className="mt-7">{children}</div>
        </div>

        {footer && <p className="mt-6 text-center text-[15px] text-muted-foreground">{footer}</p>}
      </div>
    </div>
  );
}

import { Lock, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthField, AuthLink, SubmitButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { login } from "@/lib/server-fns";

// The /login page. ?returnTo= is where the visitor goes after signing in.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login({ data: { email, password } });
      // A hard redirect: the app re-initializes with the new session.
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "Correo o contraseña incorrectos");
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Bienvenido de vuelta" subtitle="Entra para votar y nominar">
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-5">
        <AuthField
          id="login-email"
          label="Correo"
          icon={Mail}
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <AuthField
          id="login-password"
          label="Contraseña"
          icon={Lock}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <SubmitButton busy={busy} busyLabel="Entrando…">
          Entrar
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-[15px] text-ivory-foreground/70">
        ¿No tienes cuenta?{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          Crea una
        </AuthLink>
      </p>
    </AuthLayout>
  );
}

import { Lock, Mail } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthField, AuthLink, SubmitButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { register } from "@/lib/server-fns";

// The /register page. Creating an account signs the visitor in right away.
export function RegisterPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }
    setBusy(true);
    try {
      await register({ data: { email, password } });
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "No se pudo crear la cuenta");
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Regístrate para votar y nominar">
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-5">
        <AuthField
          id="register-email"
          label="Correo"
          icon={Mail}
          type="email"
          autoComplete="email"
          autoFocus
          placeholder="tu@correo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={busy}
          required
        />
        <AuthField
          id="register-password"
          label="Contraseña"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={busy}
          required
        />
        <AuthField
          id="register-confirm"
          label="Confirma tu contraseña"
          icon={Lock}
          type="password"
          autoComplete="new-password"
          placeholder="••••••••"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          disabled={busy}
          required
        />
        <SubmitButton busy={busy} busyLabel="Creando cuenta…">
          Crear cuenta
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-[15px] text-ivory-foreground/70">
        ¿Ya tienes cuenta?{" "}
        <AuthLink to="/login" returnTo={returnTo}>
          Entra
        </AuthLink>
      </p>
    </AuthLayout>
  );
}

import { IdCard } from "lucide-react";
import { useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthField, SubmitButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { login } from "@/lib/server-fns";

// The /login page. ?returnTo= is where the visitor goes after signing in.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [employeeNumber, setEmployeeNumber] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login({ data: { employeeNumber } });
      // A hard redirect: the app re-initializes with the new session.
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message || "No se pudo entrar");
      setBusy(false);
    }
  }

  return (
    <AuthLayout title="Bienvenido" subtitle="Entra para votar y nominar">
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-5">
        <AuthField
          id="login-employee-number"
          label="Número de empleado"
          icon={IdCard}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={10}
          autoComplete="username"
          autoFocus
          placeholder="Ej. 1234"
          value={employeeNumber}
          onChange={(e) => setEmployeeNumber(e.target.value.replace(/\D/g, ""))}
          required
        />
        <SubmitButton busy={busy} busyLabel="Entrando…">
          Entrar
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}

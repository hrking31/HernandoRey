import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMultiFactorResolver,
  signInWithEmailAndPassword,
  TotpMultiFactorGenerator,
} from "firebase/auth";
import { LuEye, LuEyeOff } from "react-icons/lu";
import { auth } from "../Firebase/Firebase";
import { Button, Card, Field, Input } from "../Admin/ui";

// Firebase ya no distingue "usuario no existe" de "contraseña incorrecta"
// (protección contra enumeración de correos), así que se informa junto.
const MENSAJES = {
  "auth/invalid-credential": "Correo o contraseña incorrectos.",
  "auth/wrong-password": "Correo o contraseña incorrectos.",
  "auth/user-not-found": "Correo o contraseña incorrectos.",
  "auth/invalid-email": "El correo no tiene un formato válido.",
  "auth/too-many-requests": "Demasiados intentos. Espera unos minutos y vuelve a intentarlo.",
  "auth/network-request-failed": "Sin conexión. Revisa tu internet.",
  "auth/invalid-verification-code": "El código no es correcto. Escribe el que muestra la app ahora.",
  "auth/code-expired": "El código venció. Escribe el que muestra la app ahora.",
};

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  // Segundo paso (app autenticadora): { resolver, uid } cuando la cuenta lo pide.
  const [mfa, setMfa] = useState(null);
  const [code, setCode] = useState("");
  const navigate = useNavigate();

  const handleChange = ({ target: { name, value } }) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, form.email, form.password);
      navigate("/admin");
    } catch (err) {
      if (err.code === "auth/multi-factor-auth-required") {
        const resolver = getMultiFactorResolver(auth, err);
        const hint = resolver.hints.find((h) => h.factorId === TotpMultiFactorGenerator.FACTOR_ID);
        if (hint) {
          setMfa({ resolver, uid: hint.uid });
          setCode("");
        } else {
          setError("Tu cuenta usa un método de verificación que este ingreso no admite.");
        }
      } else {
        setError(MENSAJES[err.code] ?? "No se pudo iniciar sesión. Intenta de nuevo.");
      }
      setLoading(false);
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const assertion = TotpMultiFactorGenerator.assertionForSignIn(mfa.uid, code);
      await mfa.resolver.resolveSignIn(assertion);
      navigate("/admin");
    } catch (err) {
      setError(
        MENSAJES[err.code] ?? "No se pudo verificar. Si sigue fallando, vuelve y entra de nuevo.",
      );
      setLoading(false);
    }
  };

  const handleBack = () => {
    setMfa(null);
    setCode("");
    setError("");
  };

  const errorBox = error && (
    <p role="alert" className="rounded-lg bg-red-700/10 px-3 py-2 text-sm font-bold text-red-800 dark:text-red-300">
      {error}
    </p>
  );

  if (mfa) {
    return (
      <Card className="mx-auto w-full max-w-md">
        <h1 className="mb-2 text-2xl font-black">Verificación en dos pasos</h1>
        <p className="mb-6 text-sm text-muted dark:text-muted-dark">
          Escribe el código de 6 dígitos que muestra tu app autenticadora.
        </p>
        <form onSubmit={handleVerify} className="flex flex-col gap-4">
          <Field label="Código de 6 dígitos">
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="font-mono tracking-widest"
            />
          </Field>
          {errorBox}
          <Button type="submit" disabled={loading || code.length !== 6} className="mt-2 h-11">
            {loading ? "Verificando…" : "Verificar"}
          </Button>
          <Button variant="ghost" onClick={handleBack} disabled={loading}>
            Volver
          </Button>
        </form>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-md">
      <h1 className="mb-6 text-2xl font-black">Iniciar sesión</h1>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Correo electrónico">
          <Input
            type="email"
            name="email"
            autoComplete="username"
            value={form.email}
            onChange={handleChange}
            required
          />
        </Field>
        <Field label="Contraseña">
          <span className="relative block">
            <Input
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              required
              className="pr-12"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={showPassword}
              className="absolute top-0 right-0 flex size-11 items-center justify-center text-muted hover:text-brand-strong dark:text-muted-dark dark:hover:text-brand"
            >
              {showPassword ? (
                <LuEyeOff aria-hidden="true" className="size-5" />
              ) : (
                <LuEye aria-hidden="true" className="size-5" />
              )}
            </button>
          </span>
        </Field>

        {errorBox}

        <Button type="submit" disabled={loading} className="mt-2 h-11">
          {loading ? "Entrando…" : "Iniciar sesión"}
        </Button>
      </form>
    </Card>
  );
}

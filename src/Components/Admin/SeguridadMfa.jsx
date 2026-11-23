import { useState } from "react";
import { multiFactor, sendEmailVerification, TotpMultiFactorGenerator } from "firebase/auth";
import { LuShieldCheck, LuShieldOff } from "react-icons/lu";
import { auth } from "../Firebase/Firebase";
import { useToast } from "./feedback";
import { Button, Field, Input, Plegable } from "./ui";

// Verificación en dos pasos con app autenticadora (TOTP). Aquí se registra o se
// quita; el segundo paso al iniciar sesión está en Login.jsx.
const MENSAJES = {
  "auth/unverified-email": "Tu correo aún no está verificado. Envía el correo de verificación y abre su enlace.",
  "auth/requires-recent-login": "Por seguridad, cierra sesión, vuelve a entrar y repite el paso.",
  "auth/invalid-verification-code": "El código no es correcto. Escribe el que muestra la app ahora.",
  "auth/code-expired": "El código venció. Escribe el que muestra la app ahora.",
  "auth/network-request-failed": "Sin conexión. Revisa tu internet.",
};
const mensaje = (err) => MENSAJES[err.code] ?? "No se pudo completar. Intenta de nuevo.";

export default function SeguridadMfa() {
  const user = auth.currentUser;
  const [factors, setFactors] = useState(() => (user ? multiFactor(user).enrolledFactors : []));
  const [setup, setSetup] = useState(null); // { secret, qr } mientras se registra
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [needsVerify, setNeedsVerify] = useState(false);
  const toast = useToast();

  if (!user) return null;
  const active = factors.length > 0;

  const run = async (fn) => {
    setBusy(true);
    setError("");
    setNeedsVerify(false);
    try {
      await fn();
    } catch (err) {
      console.error("Verificación en dos pasos:", err);
      setNeedsVerify(err.code === "auth/unverified-email");
      setError(mensaje(err));
    } finally {
      setBusy(false);
    }
  };

  const start = () =>
    run(async () => {
      const session = await multiFactor(user).getSession();
      const secret = await TotpMultiFactorGenerator.generateSecret(session);
      const uri = secret.generateQrCodeUrl(user.email, "hernandorey");
      const { default: QRCode } = await import("qrcode"); // solo se carga al activar
      const qr = await QRCode.toDataURL(uri, { width: 220, margin: 1 });
      setSetup({ secret, qr });
      setCode("");
    });

  const confirm = () =>
    run(async () => {
      const assertion = TotpMultiFactorGenerator.assertionForEnrollment(setup.secret, code.trim());
      await multiFactor(user).enroll(assertion, "App autenticadora");
      setFactors([...multiFactor(user).enrolledFactors]);
      setSetup(null);
      toast("Verificación en dos pasos activada");
    });

  const remove = () =>
    run(async () => {
      await multiFactor(user).unenroll(factors[0]);
      setFactors([...multiFactor(user).enrolledFactors]);
      toast("Verificación en dos pasos quitada");
    });

  const sendVerification = () =>
    run(async () => {
      await sendEmailVerification(user);
      toast("Correo de verificación enviado");
    });

  return (
    <Plegable title="Seguridad">
      <p className="mb-4 flex items-center gap-2 text-sm font-bold">
        {active ? (
          <LuShieldCheck aria-hidden="true" className="size-5 text-green-700 dark:text-green-400" />
        ) : (
          <LuShieldOff aria-hidden="true" className="size-5 text-amber-700 dark:text-amber-300" />
        )}
        Verificación en dos pasos: {active ? "activa" : "no activa"}
      </p>

      {!setup && !active && (
        <>
          <p className="mb-4 text-sm text-muted dark:text-muted-dark">
            Además de la contraseña, el ingreso pedirá el código de 6 dígitos de tu app autenticadora
            (Google Authenticator, Authy…).
          </p>
          <Button onClick={start} disabled={busy}>
            {busy ? "Preparando…" : "Activar"}
          </Button>
        </>
      )}

      {setup && (
        <div className="grid gap-4">
          <ol className="grid list-decimal gap-1 pl-5 text-sm text-muted dark:text-muted-dark">
            <li>En tu app autenticadora elige agregar una cuenta y escanea este código.</li>
            <li>Guarda la clave en texto de abajo (en tu gestor de contraseñas): es tu respaldo.</li>
            <li>Escribe el código de 6 dígitos que muestra la app y confirma.</li>
          </ol>
          <img src={setup.qr} alt="Código QR para la app autenticadora" className="size-[220px] rounded-lg bg-white" />
          <Field label="Clave en texto">
            <Input readOnly value={setup.secret.secretKey} onFocus={(e) => e.target.select()} className="font-mono" />
          </Field>
          <Field label="Código de 6 dígitos">
            <Input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="max-w-40 font-mono tracking-widest"
            />
          </Field>
          <div className="flex flex-wrap gap-3">
            <Button onClick={confirm} disabled={busy || code.length !== 6}>
              {busy ? "Verificando…" : "Confirmar y activar"}
            </Button>
            <Button variant="secondary" onClick={() => setSetup(null)} disabled={busy}>
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {active && !setup && (
        <>
          <p className="mb-4 text-sm text-muted dark:text-muted-dark">
            El ingreso pide el código de tu app autenticadora. Si cambias de celular, agrega la cuenta con la clave en
            texto (o con la copia en la nube de tu app) antes de quitar esta verificación.
          </p>
          <Button variant="danger" onClick={remove} disabled={busy}>
            Quitar verificación
          </Button>
        </>
      )}

      {error && (
        <p role="alert" className="mt-4 rounded-lg bg-red-700/10 px-3 py-2 text-sm font-bold text-red-800 dark:text-red-300">
          {error}
        </p>
      )}
      {needsVerify && (
        <div className="mt-3">
          <Button variant="secondary" onClick={sendVerification} disabled={busy}>
            Enviar correo de verificación
          </Button>
        </div>
      )}
    </Plegable>
  );
}

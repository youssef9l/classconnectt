import { login, loginWithGoogle } from "./actions";
import { Brand } from "@/components/brand";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import Link from "next/link";

export const metadata = { title: "Connexion" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; reason?: string; next?: string }>;
}) {
  const params = await searchParams;
  const message =
    params.error === "auth_callback"
      ? "La connexion a échoué. Réessayez."
      : params.error === "invalid"
        ? "Email ou mot de passe incorrect."
        : params.reason === "pending"
          ? "Votre compte n'est pas encore actif. Contactez l'administration de l'établissement."
          : params.reason === "confirm"
            ? "Vérifiez votre email pour confirmer votre compte, puis connectez-vous."
            : null;

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>
        <div className="rounded-2xl border border-surface-border bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-semibold text-ink">Connexion</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Accédez à votre espace scolaire ClassConnect.
          </p>

          {message && <Alert variant="error" className="mt-4">{message}</Alert>}

          <form action={login} className="mt-6 space-y-4">
            <input type="hidden" name="next" value={params.next ?? ""} />
            <Input label="Adresse email" name="email" type="email" autoComplete="email" required placeholder="vous@exemple.com" />
            <Input label="Mot de passe" name="password" type="password" autoComplete="current-password" required placeholder="••••••••" />
            <div className="flex items-center justify-end">
              <Link href="/mot-de-passe-oublie" className="text-sm font-medium text-brand hover:underline">
                Mot de passe oublié ?
              </Link>
            </div>
            <Button type="submit" className="w-full">Se connecter</Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-surface-border" />
            <span className="text-xs text-ink-faint">ou</span>
            <div className="h-px flex-1 bg-surface-border" />
          </div>

          <form action={loginWithGoogle}>
            <input type="hidden" name="next" value={params.next ?? ""} />
            <Button type="submit" variant="secondary" className="w-full">
              Continuer avec Google
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Première connexion ?{" "}
            <Link href="/inscription" className="font-medium text-brand hover:underline">
              Créer un compte
            </Link>
          </p>
        </div>
        <p className="mt-6 text-center text-xs text-ink-faint">
          © {new Date().getFullYear()} ClassConnect · Les Écoles Lahlou
        </p>
      </div>
    </main>
  );
}

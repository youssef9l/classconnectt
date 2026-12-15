import { signUpAction } from "./actions";
import { Brand } from "@/components/brand";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import Link from "next/link";

export const metadata = { title: "Créer un compte" };

export default async function InscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const error =
    params.error === "exists"
      ? "Un compte existe déjà avec cet email. Connectez-vous."
      : params.error === "password"
        ? "Le mot de passe doit contenir au moins 8 caractères."
        : params.error === "missing"
          ? "Veuillez remplir tous les champs."
          : params.error
            ? "Impossible de créer le compte. Vérifiez les informations."
            : null;

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-8 flex justify-center">
          <Brand />
        </div>
        <div className="rounded-2xl border border-surface-border bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-semibold text-ink">Créer un compte</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Choisissez votre profil, puis entrez votre vrai nom et prénom.
          </p>

          {error && <Alert variant="error" className="mt-4">{error}</Alert>}

          <form action={signUpAction} className="mt-6 space-y-4">
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-ink">Je suis</legend>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-surface-border p-3 text-sm">
                  <input type="radio" name="role" value="student" required defaultChecked />
                  <span>Élève</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-surface-border p-3 text-sm">
                  <input type="radio" name="role" value="teacher" required />
                  <span>Professeur</span>
                </label>
              </div>
            </fieldset>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Prénom (vrai)" name="firstName" required autoComplete="given-name" />
              <Input label="Nom (vrai)" name="lastName" required autoComplete="family-name" />
            </div>
            <Input label="Date de naissance" name="birthDate" type="date" required />
            <Input label="Adresse email" name="email" type="email" required autoComplete="email" placeholder="vous@exemple.com" />
            <Input label="Mot de passe" name="password" type="password" required autoComplete="new-password" placeholder="8 caractères minimum" />

            <Button type="submit" className="w-full">Créer mon compte</Button>
          </form>

          <p className="mt-6 text-center text-sm text-ink-muted">
            Déjà un compte ?{" "}
            <Link href="/login" className="font-medium text-brand hover:underline">
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

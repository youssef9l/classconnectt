import { requestPasswordReset } from "./actions";
import { Brand } from "@/components/brand";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import Link from "next/link";

export const metadata = { title: "Mot de passe oublié" };

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string }> }) {
  const params = await searchParams;
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Brand /></div>
        <div className="rounded-2xl border border-surface-border bg-white p-6 shadow-card sm:p-8">
          <h1 className="text-2xl font-semibold text-ink">Réinitialiser le mot de passe</h1>
          <p className="mt-1 text-sm text-ink-muted">Recevez un lien de réinitialisation par email.</p>
          {params.sent === "1" && <Alert variant="success" className="mt-4">Si un compte existe pour cet email, un lien a été envoyé.</Alert>}
          {params.error === "1" && <Alert variant="error" className="mt-4">Impossible d’envoyer le lien. Réessayez.</Alert>}
          <form action={requestPasswordReset} className="mt-6 space-y-4">
            <Input label="Adresse email" name="email" type="email" required autoComplete="email" />
            <Button type="submit" className="w-full">Envoyer le lien</Button>
          </form>
          <p className="mt-6 text-center text-sm text-ink-muted"><Link href="/login" className="font-medium text-brand hover:underline">Retour à la connexion</Link></p>
        </div>
      </div>
    </main>
  );
}

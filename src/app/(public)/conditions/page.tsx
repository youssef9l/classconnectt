import { Brand } from "@/components/brand";
import Link from "next/link";

export const metadata = { title: "Conditions d'utilisation" };

export default function ConditionsPage() {
  return (
    <main className="container-page max-w-3xl py-10">
      <Brand className="mb-8" />
      <h1 className="text-3xl font-semibold text-ink">Conditions d’utilisation</h1>
      <div className="mt-6 space-y-4 text-sm leading-6 text-ink-muted">
        <p>ClassConnect est une plateforme scolaire réservée aux utilisateurs autorisés par l’établissement.</p>
        <p>Chaque utilisateur est responsable de la confidentialité de ses identifiants. L’usage doit rester conforme au cadre scolaire et au respect des autres utilisateurs.</p>
        <p>Les comptes sont créés et attribués par invitation/administration. Toute tentative d’accès non autorisé est interdite.</p>
        <p>Les contenus publiés (messages, devoirs, fichiers) doivent être à caractère scolaire et appropriés.</p>
      </div>
      <Link href="/login" className="mt-8 inline-block text-sm font-medium text-brand hover:underline">Retour</Link>
    </main>
  );
}

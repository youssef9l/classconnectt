import { Brand } from "@/components/brand";
import Link from "next/link";

export const metadata = { title: "Confidentialité" };

export default function ConfidentialitePage() {
  return (
    <main className="container-page max-w-3xl py-10">
      <Brand className="mb-8" />
      <h1 className="text-3xl font-semibold text-ink">Politique de confidentialité</h1>
      <div className="mt-6 space-y-4 text-sm leading-6 text-ink-muted">
        <p>ClassConnect traite les données nécessaires à la gestion scolaire (comptes, classes, devoirs, notes, messages) pour les Écoles Lahlou.</p>
        <p><strong className="text-ink">Accès :</strong> chaque utilisateur n’accède qu’aux données autorisées par son rôle. Les élèves ne voient que leurs propres notes et travaux.</p>
        <p><strong className="text-ink">Sécurité :</strong> authentification sécurisée, contrôle d’accès en base de données (RLS), fichiers privés, journaux d’actions sensibles.</p>
        <p><strong className="text-ink">Mineurs :</strong> les données des élèves sont protégées et ne sont pas rendues publiques.</p>
        <p><strong className="text-ink">Droits :</strong> pour toute demande d’accès, rectification ou suppression, contactez l’administration de l’établissement.</p>
        <p className="text-xs">Document de travail à valider par l’établissement et le cadre légal applicable (Maroc, loi 09-08 / CNDP).</p>
      </div>
      <Link href="/login" className="mt-8 inline-block text-sm font-medium text-brand hover:underline">Retour</Link>
    </main>
  );
}

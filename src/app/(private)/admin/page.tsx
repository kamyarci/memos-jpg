import { requireAdmin } from "@/services/auth.service";
import { getArchiveSummary } from "@/services/photo.service";

export default async function AdminPage() {
  await requireAdmin();

  const { total, published, drafts } = await getArchiveSummary();

  return (
    <main className="px-6 pt-4 pb-8">
      <p className="font-mono text-xs text-muted">[private archive]</p>

      <h1 className="mt-4 font-serif text-5xl italic">Your photographs.</h1>

      <p className="mt-6 font-mono text-xs">
        {total} photographs / {published} published / {drafts} drafts
      </p>
    </main>
  );
}

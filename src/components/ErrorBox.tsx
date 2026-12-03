import type { AppErr } from "@/lib/errors";
export default function ErrorBox({ e }: { e: AppErr | null }) {
  if (!e) return null;
  return (
    <div className="errbox" role="alert">
      <p className="err">{e.fr}</p>
      <details><summary>Détail technique (à copier pour le support)</summary><code>{e.tech}</code></details>
    </div>
  );
}

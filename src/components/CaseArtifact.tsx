import type { CaseArtifact as Artifact } from "@/lib/case-artifacts";

export default function CaseArtifact({ artifact, decorative = false }: { artifact: Artifact; decorative?: boolean }) {
  return (
    <span aria-hidden={decorative || undefined} className="block border border-line bg-blue/50 px-4 py-3 text-navy">
      <span className="display block text-[25px]">{artifact.title}</span>
      {artifact.rows.map(([label, detail]) => (
        <span key={label} className="mt-2 grid gap-x-4 gap-y-0.5 border-t border-dashed border-muted/60 pt-2 text-[14px] sm:grid-cols-2">
          <span className="font-medium">{label}</span><span>{detail}</span>
        </span>
      ))}
      <span className="mt-2 block text-[13px] text-navy/80">Illustrative example</span>
    </span>
  );
}

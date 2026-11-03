export default function InfoPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-2xl py-14">
      <h1 className="mb-8 text-3xl font-black tracking-tight font-[family-name:var(--font-display)]">{title}</h1>
      <div className="space-y-5 leading-relaxed text-zinc-300">{children}</div>
    </section>
  );
}

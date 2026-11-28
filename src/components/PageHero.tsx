type Props = {
  eyebrow: string;
  title: string;
  lead?: string;
};

/** Navy title band for the inner pages. */
export function PageHero({ eyebrow, title, lead }: Props) {
  return (
    <section className="relative isolate overflow-hidden bg-navy-800 text-cream-50">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(120%_120%_at_85%_0%,var(--color-navy-700)_0%,var(--color-navy-800)_50%,var(--color-navy-900)_100%)]"
      />
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="eyebrow text-gold-300">
          {eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-gold-200 text-5xl font-semibold leading-[1.05] sm:text-6xl">
          {title}
        </h1>
        {lead ? (
          <p className="mt-5 max-w-2xl text-lg text-navy-200">{lead}</p>
        ) : null}
      </div>
    </section>
  );
}

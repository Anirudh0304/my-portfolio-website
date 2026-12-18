import { journey } from "@/lib/content";

export default function Journey() {
  return (
    <section id="journey" data-section data-tone="paper" aria-labelledby="journey-title" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />
      <div className="pt-[72px] pr-[var(--edge)] pb-[72px] pl-[var(--col)] md:pb-[112px]">
        <h2 id="journey-title" data-reveal className="display text-[clamp(56px,7vw,100px)]">
          Experience
        </h2>
        {journey.map((g, gi) => (
          <div key={g.label} className={gi === 0 ? "mt-8 md:mt-10" : "mt-14 border-t border-line pt-8 md:mt-16 md:pt-10"}>
            <h3 className="label text-muted">{g.label}</h3>
            <ol className="mt-5 md:mt-6">
              {g.stops.map((j) => (
                <li key={j.title} data-jstop className="group relative pb-10 last:pb-0 md:pb-12">
                  {/* Stop on the rail. The flight engine marks the one the plane is parked at. */}
                  <span
                    aria-hidden
                    data-jdot
                    className="absolute top-[0.45em] left-[calc(var(--rail-x)-var(--col)-8px)] h-4 w-4 rounded-full border-2 border-navy bg-paper text-[28px] transition-colors duration-[180ms] group-data-[active]:border-marigold group-data-[active]:bg-marigold md:text-[34px]"
                  />
                  <h4 className="display text-[28px] leading-[1.1] md:text-[34px]">{j.title}</h4>
                  <p className="label mt-1.5 text-muted">{j.meta}</p>
                  {j.points && (
                    <ul className="mt-4 max-w-[68ch] list-disc space-y-1.5 pl-5 text-[16px] marker:text-navy md:text-[17px]">
                      {j.points.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}

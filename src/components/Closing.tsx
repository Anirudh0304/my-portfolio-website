import { beyond, links } from "@/lib/content";

export function Beyond() {
  return (
    <section id="beyond" data-section data-tone="paper" aria-labelledby="beyond-title" className="relative bg-paper">
      <span className="rail top-0 bottom-0" aria-hidden />
      <div className="pt-[72px] pr-[var(--edge)] pb-[72px] pl-[var(--col)] md:pb-[80px]">
        <h2 id="beyond-title" data-reveal className="display text-[clamp(56px,7vw,100px)]">
          Beyond work
        </h2>
        <ul className="mt-8 grid gap-5 md:mt-8 md:grid-cols-3">
          {beyond.map((b) => (
            <li key={b.label} className="border border-line bg-card px-6 pt-6 pb-7">
              <p className="label text-muted">{b.label}</p>
              <p className="mt-2 text-[16px] md:text-[17px]">{b.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Contact() {
  return (
    <section id="contact" data-section data-tone="blue" aria-labelledby="contact-title" className="relative bg-blue">
      {/* The flight path: down the rail, once around the email, and closed where the plane lands.
          The flight engine writes this path's geometry to fit the section. */}
      <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <path data-contact-path fill="none" stroke="var(--navy)" strokeWidth="2" strokeDasharray="8 8" />
      </svg>
      <div className="relative pt-[40px] pr-[var(--edge)] pb-[48px] pl-[var(--col)] md:pt-[24px] md:pb-[40px]">
        <h2 id="contact-title" data-reveal className="display text-[clamp(56px,7vw,100px)]">
          Contact
        </h2>
        <p className="mt-16 md:mt-[52px]">
          <a
            href={`mailto:${links.email}`}
            className="display ink-link inline-block text-[clamp(26px,7.6vw,44px)] break-all [text-underline-offset:10px] md:break-normal"
          >
            {links.email}
          </a>
        </p>
        <ul className="mt-[150px] flex flex-wrap gap-x-9 gap-y-3 text-[16px] md:mt-[200px] md:text-[17px]">
          <li>
            <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="ink-link inline-flex min-h-11 items-center">
              {links.linkedinLabel}
            </a>
          </li>
          <li>
            <a href={links.github} target="_blank" rel="noopener noreferrer" className="ink-link inline-flex min-h-11 items-center">
              {links.githubLabel}
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

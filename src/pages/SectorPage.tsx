import { useEffect } from 'react';
import SectorOrbit from '@/components/SectorOrbit';
import SectorMedia from '@/components/SectorMedia';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import MagneticButton from '@/components/MagneticButton';
import { useScrollReveal } from '@/lib/gsap';
import { getSector, type SectorId } from '@/lib/data';

/**
 * One template for all four sectors so none is presented above another. The ROUTE decides the content
 * (App.tsx passes sectorId; nothing here depends on navigation position).
 * Hero (LEFT: wordmark + subtitle + framed sector media · RIGHT: stable focus-area map) → Why / What we do / Approach cards → Domains → (Programs) → Deliverables → Collaborate
 */
export default function SectorPage({ sectorId }: { sectorId: SectorId }) {
  const sector = getSector(sectorId)!;
  const ref = useScrollReveal([sectorId]);

  useEffect(() => {
    document.title = `${sector.code} — ${sector.title} | TECHINS`;
    return () => { document.title = 'TECHINS — Where Learning Becomes Innovation'; };
  }, [sector]);

  return (
    <div ref={ref} className="sector-env" data-sector={sectorId}>
    <div className="page-content sector-page sector-page--refined">
      {/* 1. Hero: wordmark + subtitle, stable focus-area map */}
      <section className="sector-hero">
        <div className="sector-hero__copy">
          <h1 className="sector-wordmark">{sector.code}</h1>
          <p className="sector-subtitle">{sector.title}</p>
          <p className="sector-intro-copy">{sector.cardCopy}</p>
          <SectorMedia sectorId={sectorId} key={sectorId} />
        </div>
        <div className={`sector-hero__visual sector-hero__visual--${sector.tone}`}>
          <SectorOrbit sectorId={sectorId} code={sector.code} title={sector.title} terms={sector.orbit} />
        </div>
      </section>

      {/* 2. Why / What we do / How we work — expandable panels */}
      <section id="why" className="sector-block sector-trio-section">
        <div id="what-we-do" className="sector-trio">
          <details className="sector-trio__box disclosure-card">
            <summary><h2>Why {sector.code}</h2><ChevronDown size={18} aria-hidden="true" /></summary>
            <div className="disclosure-body"><p>{sector.whyText}</p></div>
          </details>
          <details className="sector-trio__box disclosure-card">
            <summary><h2>What we do</h2><ChevronDown size={18} aria-hidden="true" /></summary>
            <div className="disclosure-body"><ul>{sector.whatWeDo.map((item) => <li key={item.title}><strong>{item.title}.</strong> {item.text}</li>)}</ul></div>
          </details>
          <details className="sector-trio__box disclosure-card">
            <summary><h2>{sector.approachBoxTitle}</h2><ChevronDown size={18} aria-hidden="true" /></summary>
            <div className="disclosure-body"><ol className="sector-steps">{sector.approach.map((step) => <li key={step}>{step}</li>)}</ol></div>
          </details>
        </div>
      </section>

      {/* 3. Domains */}
      <section id="domains" className="sector-block sector-domains">
        <h2 className="block-subtitle" data-reveal>Domains</h2>
        <ul className="domain-list domain-list--refined">
          {sector.domains.map((d) => <li key={d.title}>
            <details className="disclosure-card domain-card">
              <summary><strong>{d.title}</strong><ChevronDown size={18} aria-hidden="true" /></summary>
              <div className="disclosure-body"><p>{d.text}</p></div>
            </details>
          </li>)}
        </ul>
      </section>

      {/* 4. Programs (only where approved) */}
      {sector.programs && (
        <section id="programs" className="sector-block sector-programs">
          <h2 className="block-subtitle" data-reveal>Programs</h2>
          <div className="program-cards program-cards--compact" data-stagger="up">
            {sector.programs.map((p) => (
              <article className="program-card" id={p.id} key={p.id}>
                <h3>{p.title}</h3>
                {p.tagline && <p className="program-card__tagline">{p.tagline}</p>}
                <p>{p.text}</p>
                <MagneticButton className="text-link" to={`/contact?audience=students&subject=${encodeURIComponent(p.title)}`}>Enquire about {p.title} <ArrowRight size={15} /></MagneticButton>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 5. The sector's own documented work (client-supplied) */}
      <section id="work" className="sector-block sector-work">
        <h2 className="block-subtitle" data-reveal>{sector.work.title}</h2>
        <div className="work-list" data-stagger="up">
          {sector.work.items.map((w) => (
            <article className="work-item" key={w.name}>
              <h3 className="work-item__name">{w.name}</h3>
              {w.text && <p>{w.text}</p>}
              {w.status && <span className="work-item__status">{w.status}</span>}
              {w.recognition && <span className="work-item__recognition">{w.recognition}</span>}
            </article>
          ))}
        </div>
        {sectorId === 'edutins' && <p className="work-more" data-reveal><Link to="/courses">Explore the five TECHINS courses <ArrowRight size={14} /></Link></p>}
      </section>

      {/* 6. Collaborate — lightweight editorial CTA, no boxed panel */}
      <section id="opportunities" className="sector-block sector-collab">
        <div className="collab">
          <h2 className="collab__title"><span className="collab__title-inner">Collaborate</span></h2>
          <div className="collab__action">
            <p className="collab__text">{sector.opportunityText}</p>
            <MagneticButton className="button button--blue collab__button" to={sector.ctaTo}>{sector.ctaLabel}</MagneticButton>
          </div>
        </div>
      </section>
    </div>
    </div>
  );
}

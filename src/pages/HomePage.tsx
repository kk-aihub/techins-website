import TechinsMark from '@/components/TechinsMark';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import EcosystemMap from '@/components/EcosystemMap';
import MagneticButton from '@/components/MagneticButton';
import ProcessFlow from '@/components/ProcessFlow';
import Lines from '@/components/Lines';
import CounterBand from '@/components/Counter';
import { homeCounters } from '@/lib/content';
import { useScrollReveal } from '@/lib/gsap';
import { audiences, operatingCycle, workCards, sectors } from '@/lib/data';

const stages = [
  { label: 'Learn', text: 'Build understanding and practical foundations.' },
  { label: 'Research', text: 'Ask questions, investigate and evaluate evidence.' },
  { label: 'Create', text: 'Develop and test ideas, systems and solutions.' },
  { label: 'Contribute', text: 'Share useful work and learn from its impact.' },
];

export default function HomePage() {
  const revealRef = useScrollReveal();
  return (
    <div ref={revealRef}>
      <section className="hero-section hero-section--refined">
        <div className="hero-robot" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-copy">
          <p className="hero-brand wordmark">TECHINS</p>
          <h1 className="hero-title">
            <span className="hero-title-line"><span className="hero-title-line__inner">Where Learning</span></span>
            <span className="hero-title-line"><span className="hero-title-line__inner">Becomes</span></span>
            <span className="hero-title-line"><span className="hero-title-line__inner"><em>Innovation.</em></span></span>
          </h1>
          <p className="hero-intro">Explore education, research, technology and innovation through practical learning and meaningful projects.</p>
          <div className="hero-actions">
            <MagneticButton className="button button--blue" to="/#sectors">Explore TECHINS</MagneticButton>
            <Link className="hero-secondary" to="/join">Join TECHINS <ArrowRight size={15} /></Link>
          </div>
        </div>
        <div className="hero-system" aria-label="Explore the four TECHINS domains">
          <div className="hero-system__core"><TechinsMark alt="TECHINS" /></div>
          {sectors.map((sector) => (
            <Link className="hero-system__node" key={sector.id} to={`/${sector.id}`}>
              <img src={`/images/sectors/orbit-${sector.id}-mark.webp`} alt="" width="54" height="44" decoding="async" />
              <strong>{sector.code}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section id="what-is-techins" className="statement-section">
        <div className="statement-layout">
          <h2 className="page-h2" data-lines><Lines lines={['What is', <span key="t" className="wordmark wordmark--display">TECHINS?</span>]} /></h2>
          <div data-reveal="left">
            <p className="large-copy">TECHINS connects learning with real-world application. Our four domains help people investigate problems, develop practical skills and turn ideas into meaningful work.</p>
          </div>
        </div>
      </section>

      <CounterBand stats={homeCounters} />

      <section id="sectors" className="ecosystem-section ecosystem-section--white">
        <div className="section-heading">
          <div><h2 data-lines><Lines lines={['One ecosystem.', <em key="e">Four domains.</em>]} /></h2></div>
          <p className="heading-note" data-reveal="right">Four complementary domains, connected by a common purpose.</p>
        </div>
        <EcosystemMap />
      </section>

      <section id="how-it-works" className="how-section">
        <div className="section-heading">
          <div><h2 data-lines><Lines lines={['From learning', <em key="e">to contribution.</em>]} /></h2></div>
          <p className="heading-note" data-reveal="right">Learning becomes meaningful when knowledge is applied.</p>
        </div>
        <ol className="learning-stages" aria-label="The TECHINS approach" data-stagger="up">
          {stages.map((stage) => <li key={stage.label}><strong>{stage.label}</strong><p>{stage.text}</p></li>)}
        </ol>
        <div className="cycle-block" data-reveal>
          <h3 className="cycle-block__title">How an idea moves through <span className="wordmark wordmark--inline">TECHINS</span></h3>
          <ProcessFlow label="TECHINS operating cycle" numbered={false} steps={operatingCycle.map((s) => ({ label: s.stage, note: s.sector }))} />
        </div>
      </section>

      <section id="working-on" className="work-section">
        <div className="section-heading">
          <div><h2 data-lines><Lines lines={[<em key="e">Work in progress.</em>]} /></h2></div>
          <p className="heading-note" data-reveal="right">Explore selected programs, research, technology and innovation projects developed through TECHINS.</p>
        </div>
        <div className="work-grid" data-stagger="sides">
          {workCards.filter((card) => card.id !== 'techins-60').map((card) => (
            <Link className="work-card" to={card.to ?? `/${card.sectorId}#${card.id}`} key={card.id}>
              <small>{card.sector}</small>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              {card.status && <span className="work-card__status">{card.status}</span>}
              <span className="work-card__cta">Explore <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
        
      </section>

      <section id="featured" className="feature-section feature-section--blue feature-section--single">
        <div className="feature-sheen" />
        <div className="featured-layout">
          <div>
            
            <h2 className="light-heading" data-lines><Lines lines={['TECHINS 60']} /></h2>
            <p className="featured-meta" data-reveal>30 Tasks <i>•</i> 30 Hours <i>•</i> 60 Days</p>
          </div>
          <div data-reveal="right">
            <p className="light-copy light-copy--wide">A structured student development experience built around practical missions in thinking, research, creation, leadership and contribution.</p>
            <MagneticButton className="button button--light" to="/edutins#techins-60">Explore TECHINS 60</MagneticButton>
          </div>
        </div>
      </section>

      <section id="work-with-us" className="audience-section">
        <h2 className="page-h2" data-lines><Lines lines={['There are different ways', <span key="e"><em>to be part of </em><span className="wordmark wordmark--display">TECHINS.</span></span>]} /></h2>
        <div className="audience-grid" data-stagger="scale">
          {audiences.map((a) => (
            <Link className="audience-card" to={a.to} key={a.id}>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
              <span className="audience-card__cta">{a.cta} <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

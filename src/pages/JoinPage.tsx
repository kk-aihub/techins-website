import { ArrowRight, GraduationCap, Briefcase, Users, Megaphone, FlaskConical, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { joinOptions } from '@/lib/data';
import { useScrollReveal } from '@/lib/gsap';

const icons = {
  students: GraduationCap, internships: Wrench, 'campus-ambassador': Megaphone,
  contributors: Users, careers: Briefcase, 'research-collaboration': FlaskConical,
};

export default function JoinPage() {
  const ref = useScrollReveal();
  return (
    <div className="page-content join-page join-page--refined" ref={ref}>
      <section className="page-hero">
        <h1>Find your place <em>at TECHINS.</em></h1>
        <p className="page-hero-copy">Choose how you would like to learn, contribute or collaborate.</p>
      </section>
      <section className="join-section" aria-label="Participation opportunities">
        <div className="join-grid" data-stagger="up">
          {joinOptions.map((o) => {
            const Icon = icons[o.id as keyof typeof icons] ?? Users;
            return <article className="join-card" id={o.id} key={o.id}>
              <Icon size={30} aria-hidden="true" className="join-card__icon" />
              <h2>{o.title}</h2>
              <p>{o.text}</p>
              {o.note && <p className="join-card__note">{o.note}</p>}
              <Link className="join-card__action" to={o.to}>{o.cta} <ArrowRight size={17} aria-hidden="true" /></Link>
            </article>;
          })}
        </div>
      </section>
    </div>
  );
}

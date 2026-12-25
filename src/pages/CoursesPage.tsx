import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import MagneticButton from '@/components/MagneticButton';
import { useScrollReveal } from '@/lib/gsap';
import { courses, coursesIntro, getCourse } from '@/lib/courses';

export function CoursesPage() {
  const ref = useScrollReveal();
  return (
    <div className="page-content courses-page" ref={ref}>
      <section className="page-hero courses-hero">
        
        <h1>Learning for <em>real life.</em></h1>
        <p className="page-hero-copy" data-reveal>{coursesIntro.description}</p>
        
      </section>
      <section className="courses-grid-section" aria-label="Explore courses">
        <div className="course-grid" data-stagger="up">
          {courses.map((c) => (
            <Link className="course-card" to={`/courses/${c.slug}`} key={c.slug}>
              <h2 className="wordmark">{c.name}</h2>
              <p className="course-card__official">{c.official.split(' — ')[1]}</p>
              <p className="course-card__tag">{c.tagline}</p>
              <p className="course-card__meta">{c.cardAudience} <i>|</i> {c.levels}</p>
              <span className="course-card__cta">Explore Course <ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export function CourseDetailPage() {
  const { slug } = useParams();
  const course = getCourse(slug);
  const ref = useScrollReveal([slug]);
  if (!course) return <Navigate to="/courses" replace />;
  return (
    <div className="page-content course-detail" ref={ref} key={course.slug}>
      <section className="page-hero courses-hero">
        <Link className="back-link" to="/courses">← All courses</Link>
        <h1 className="course-detail__name wordmark">{course.name}</h1>
        <p className="course-detail__official">{course.official}</p>
        <p className="course-detail__tag">{course.tagline}</p>
        <p className="page-hero-copy">{course.short}</p>
        <dl className="course-facts">
          <div><dt>Designed for</dt><dd>{course.audience}</dd></div>
          <div><dt>Levels</dt><dd>{course.levels}</dd></div>
        </dl>
      </section>
      <section className="course-body">
        <div className="course-panel" data-reveal><h2>Learning focus</h2><ul>{course.focus.map((f) => <li key={f}>{f}</li>)}</ul></div>
        <div className="course-panel" data-reveal="right"><h2>Learner outcomes</h2><p className="course-panel__lead">The programme aims to help learners:</p><ul>{course.outcomes.map((o) => <li key={o}>{o}</li>)}</ul></div>
      </section>
      {course.journey && (
        <section className="course-journey" aria-label="Learning journey" data-reveal>
          <h2>Learning journey</h2>
          <ol className="course-journey__steps" data-stagger="up">{course.journey.map((j) => <li key={j}>{j}</li>)}</ol>
        </section>
      )}
      <section className="course-outcome" data-reveal>
        <h2>Programme outcome</h2>
        <p>{course.outcome}</p>
        <div className="course-outcome__actions">
          <MagneticButton className="button button--blue" to={`/contact?audience=students&subject=${encodeURIComponent(course.name)}`}>Enquire about {course.name}</MagneticButton>
          <MagneticButton className="text-link" to="/contact?audience=schools">Bring it to your institution <ArrowRight size={15} /></MagneticButton>
        </div>
      </section>
    </div>
  );
}

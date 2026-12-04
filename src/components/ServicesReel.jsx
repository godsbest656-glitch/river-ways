import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';

export default function ServicesReel({ items = [] }) {
  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const [active, setActive] = useState(0);
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const track = trackRef.current;
    if (!track || !('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(Number(visible.target.dataset.serviceIndex));
    }, { root: track, threshold: [0.35, 0.55, 0.75] });
    slideRefs.current.forEach((slide) => slide && observer.observe(slide));
    return () => observer.disconnect();
  }, [items.length]);

  const moveTo = (index) => {
    const next = Math.max(0, Math.min(items.length - 1, index));
    setActive(next);
    slideRefs.current[next]?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'center'
    });
  };

  return <div className="rw-services-reel" role="region" aria-label="River Ways service capabilities" aria-roledescription="carousel">
    <div className="rw-services-reel-toolbar">
      <span className="rw-services-reel-count" aria-live="polite">{String(active + 1).padStart(2, '0')} <i>/</i> {String(items.length).padStart(2, '0')}</span>
      <div className="rw-services-reel-controls">
        <button type="button" aria-label="Previous capability" onClick={() => moveTo(active - 1)} disabled={active === 0}><ArrowLeft size={17} /></button>
        <button type="button" aria-label="Next capability" onClick={() => moveTo(active + 1)} disabled={active >= items.length - 1}><ArrowRight size={17} /></button>
      </div>
    </div>
    <div className="rw-services-reel-track" ref={trackRef} role="group" tabIndex={0} aria-label="Scroll through service capabilities">
      {items.map((service, index) => {
        const Icon = service.icon;
        return <article
          className={active === index ? 'rw-service-slide is-active' : 'rw-service-slide'}
          key={service.number}
          data-service-index={index}
          ref={(node) => { slideRefs.current[index] = node; }}
          onFocusCapture={() => setActive(index)}
          role="group"
          aria-roledescription="slide"
          aria-label={String(index + 1) + ' of ' + items.length + ': ' + service.title}
        >
          <div className="rw-service-slide-visual">
            {service.image
              ? <img src={service.image} srcSet={service.image.replace('w=1100', 'w=520') + ' 520w, ' + service.image.replace('w=1100', 'w=800') + ' 800w, ' + service.image + ' 1100w'} sizes="(max-width: 620px) 86vw, 520px" alt={service.imageAlt || ''} loading="lazy" decoding="async" />
              : <div className="rw-service-slide-graphic" aria-hidden="true"><Icon size={44} strokeWidth={1.2} /><span>{service.number}</span></div>}
            <span className="rw-service-slide-index">{service.number} / CAPABILITY</span>
          </div>
          <div className="rw-service-slide-copy">
            <div className="rw-service-slide-icon" aria-hidden="true"><Icon size={19} strokeWidth={1.6} /></div>
            <h3>{service.title}</h3>
            <p>{service.description}</p>
            <div className="rw-service-slide-tags">{service.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            <a href="#contact">Discuss this capability <ArrowUpRight size={16} /></a>
          </div>
        </article>;
      })}
    </div>
  </div>;
}

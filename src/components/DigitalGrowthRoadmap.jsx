import React, { useEffect, useRef, useState } from 'react';

const GATES = [
  { code: 'G0', label: 'Decide', title: 'Choose the right problem.', text: 'Clarify the opportunity, the commercial reason to act and whether the work is worth pursuing now.' },
  { code: 'G1', label: 'Define', title: 'Agree what success means.', text: 'Set the audience, intended outcome, boundaries and the people who need to be part of the decision.' },
  { code: 'G2', label: 'Specify', title: 'Make the route concrete.', text: 'Translate the direction into requirements, customer journeys, deliverables and useful measures.' },
  { code: 'G3', label: 'Secure', title: 'Get the conditions in place.', text: 'Confirm ownership, access, inputs, approvals and the operational details needed to move safely.' },
  { code: 'G4', label: 'Build', title: 'Create and connect the work.', text: 'Design, develop and connect the experiences, campaigns and systems agreed in the plan.' },
  { code: 'G5', label: 'Release', title: 'Put it into the world.', text: 'Launch deliberately, observe real behaviour and use evidence to decide what should happen next.' }
];

export default function DigitalGrowthRoadmap() {
  const [active, setActive] = useState(0);
  const [pathLength, setPathLength] = useState(1000);
  const itemRefs = useRef([]);
  const pathRef = useRef(null);

  useEffect(() => {
    const length = pathRef.current?.getTotalLength?.();
    if (length) setPathLength(length);
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      setActive(GATES.length - 1);
      return undefined;
    }

    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(Number(visible.target.dataset.roadmapIndex));
    }, { rootMargin: '-38% 0px -42% 0px', threshold: [0.1, 0.35, 0.6] });

    itemRefs.current.forEach((item) => item && observer.observe(item));
    return () => observer.disconnect();
  }, []);

  const remaining = pathLength * (1 - ((active + 1) / GATES.length));
  const current = GATES[active];

  return <section className="section rw-roadmap-section" id="roadmap" aria-labelledby="rw-roadmap-title">
    <div className="container">
      <div className="rw-roadmap-heading">
        <div><span className="eyebrow">The route from decision to release</span><h2 id="rw-roadmap-title">A growth roadmap<br /><em>with clear gates.</em></h2></div>
        <p>Six deliberate gates help turn an opportunity into connected work, a considered release and a system that can keep learning.</p>
      </div>
      <div className="rw-roadmap-layout">
        <aside className="rw-roadmap-current" aria-label="Current roadmap stage">
          <svg className="rw-roadmap-path" viewBox="0 0 120 620" preserveAspectRatio="none" aria-hidden="true">
            <path className="rw-roadmap-path-base" d="M60 8 C60 70 104 70 104 130 S16 190 16 250 S104 310 104 370 S16 430 16 490 S60 550 60 612" />
            <path ref={pathRef} className="rw-roadmap-path-progress" d="M60 8 C60 70 104 70 104 130 S16 190 16 250 S104 310 104 370 S16 430 16 490 S60 550 60 612" strokeDasharray={pathLength} strokeDashoffset={remaining} />
          </svg>
          <div className="rw-roadmap-current-copy" aria-live="polite">
            <span className="rw-roadmap-kicker">CURRENT GATE · {active + 1} / {GATES.length}</span>
            <strong>{current.code}</strong>
            <h3>{current.label}</h3>
            <p>{current.title}</p>
          </div>
        </aside>
        <div className="rw-roadmap-list">
          {GATES.map((gate, index) => <article
            className={active === index ? 'rw-roadmap-step is-active' : 'rw-roadmap-step'}
            key={gate.code}
            data-roadmap-index={index}
            ref={(node) => { itemRefs.current[index] = node; }}
            tabIndex={0}
            aria-current={active === index ? 'step' : undefined}
            onFocus={() => setActive(index)}
          >
            <span className="rw-roadmap-step-code">{gate.code}</span>
            <div><span className="rw-roadmap-step-label">{gate.label}</span><h3>{gate.title}</h3><p>{gate.text}</p></div>
            <span className="rw-roadmap-step-arrow" aria-hidden="true">↗</span>
          </article>)}
        </div>
      </div>
    </div>
  </section>;
}

import React, { useEffect, useRef, useState } from 'react';

// Working draft from the River Ways DEOS review pack. Keep this component behind
// VITE_FEATURE_DEOS_STACK until the owner approves the labels and their order.
const DIMENSIONS = [
  { title: 'Market and ICP', note: 'Understand the market, the people and the conditions that shape demand.' },
  { title: 'Demand sensing', note: 'Notice relevant questions, shifts and signals before choosing a response.' },
  { title: 'Positioning and offer', note: 'Make the value clear and the offer relevant to the people it serves.' },
  { title: 'Discovery and authority', note: 'Build useful visibility and trust where people look for answers.' },
  { title: 'Distribution and acquisition', note: 'Put the right message in the right channels with deliberate reach.' },
  { title: 'Capture and conversion', note: 'Make the next step understandable, accessible and measurable.' },
  { title: 'Qualification and sales handoff', note: 'Give people and teams the context needed for a useful next conversation.' },
  { title: 'Lifecycle and retention', note: 'Keep the relationship valuable after the first action.' },
  { title: 'Measurement and optimisation', note: 'Learn from evidence and improve the system over time.' }
];

export default function DeosStack() {
  const rootRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: '120px 0px', threshold: 0.05 });
    if (rootRef.current) observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  return <section className="section rw-deos-section" id="deos" ref={rootRef} aria-labelledby="rw-deos-title">
    <div className="container">
      <div className="rw-deos-heading">
        <div><span className="eyebrow">Demand Engineering Operating System</span><h2 id="rw-deos-title">Nine connected<br /><em>dimensions.</em></h2></div>
        <p>Working model — proposed dimensions from the DEOS review draft. This section remains feature-flagged until the framework is approved.</p>
      </div>
      <div className="rw-deos-layout">
        <div className={visible ? 'rw-deos-stack is-visible' : 'rw-deos-stack'} aria-hidden="true">
          {DIMENSIONS.map((dimension, index) => <div key={dimension.title} className={active === index ? 'rw-deos-layer is-active' : 'rw-deos-layer'}><span>0{index + 1}</span><strong>{dimension.title}</strong></div>)}
          <span className="rw-deos-stack-caption">ONE CONNECTED SYSTEM</span>
        </div>
        <div className="rw-deos-dimensions" role="group" aria-label="Proposed DEOS dimensions">
          {DIMENSIONS.map((dimension, index) => <button key={dimension.title} type="button" className={active === index ? 'rw-deos-dimension is-active' : 'rw-deos-dimension'} aria-pressed={active === index} onFocus={() => setActive(index)} onClick={() => setActive(index)}>
            <span>0{index + 1}</span><strong>{dimension.title}</strong><i aria-hidden="true">↗</i>
          </button>)}
          <p className="rw-deos-detail" aria-live="polite">{DIMENSIONS[active].note}</p>
        </div>
      </div>
    </div>
  </section>;
}

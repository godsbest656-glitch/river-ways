import React, { useEffect, useMemo, useRef, useState } from 'react';

function matchScore(query, label) {
  const q = query.toLowerCase();
  const text = label.toLowerCase();
  let cursor = 0;
  let score = 0;
  for (let i = 0; i < text.length && cursor < q.length; i += 1) {
    if (text[i] === q[cursor]) {
      score += (i === 0 || /[\s/_-]/.test(text[i - 1] || '') ? 3 : 1);
      cursor += 1;
    }
  }
  return cursor === q.length ? score : -1;
}

const DEFAULT_ITEMS = [
  { group: 'Start', label: 'Start a project', hint: 'Open the project brief', action: 'project' },
  { group: 'Explore', label: 'Our approach', href: '#approach' },
  { group: 'Explore', label: 'Capabilities', href: '#services' },
  { group: 'Explore', label: 'Creative studio', href: '#studio' },
  { group: 'Explore', label: 'Demand intelligence', href: '#intelligence' },
  { group: 'Explore', label: 'Our method', href: '#method' },
  { group: 'Explore', label: 'Frequently asked questions', href: '#faq' },
  { group: 'Explore', label: 'Selected work', href: '/work/' },
  { group: 'Explore', label: 'Insights', href: '/insights/' },
  { group: 'Explore', label: 'About River Ways', href: '/about/' },
];

export default function CommandPalette({ items = DEFAULT_ITEMS, onStartProject, triggerLabel = 'Explore River Ways' }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const previousFocus = useRef(null);
  const rowsRef = useRef([]);

  const matches = useMemo(() => {
    const clean = query.trim();
    if (!clean) return items.map((item) => ({ item, score: 0 }));
    return items.map((item) => ({ item, score: matchScore(clean, item.label) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score);
  }, [items, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
    previousFocus.current?.focus?.();
  };

  const show = () => {
    previousFocus.current = document.activeElement;
    setOpen(true);
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (open) close();
        else show();
      }
      if (event.key === 'Escape' && open) close();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => { rowsRef.current[active]?.scrollIntoView?.({ block: 'nearest' }); }, [active]);

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    const onTab = (event) => {
      if (event.key !== 'Tab') return;
      const nodes = [...panel.querySelectorAll('button:not([disabled]), input:not([disabled])')];
      if (!nodes.length) return;
      if (event.shiftKey && document.activeElement === nodes[0]) {
        event.preventDefault();
        nodes[nodes.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === nodes[nodes.length - 1]) {
        event.preventDefault();
        nodes[0].focus();
      }
    };
    document.addEventListener('keydown', onTab);
    return () => document.removeEventListener('keydown', onTab);
  }, [open]);

  const run = (item) => {
    if (!item) return;
    close();
    if (item.action === 'project') onStartProject?.(query);
    else if (item.href) {
      if (item.href.startsWith('#')) document.querySelector(item.href)?.scrollIntoView({ behavior: 'smooth' });
      else window.location.assign(item.href);
    }
  };

  const onInputKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((index) => Math.min(index + 1, matches.length - 1));
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      run(matches[active]?.item);
    }
  };

  let lastGroup = '';
  return <>
    <button type="button" className="rw-palette-trigger" onClick={show} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">
      <span aria-hidden="true">⌕</span>{triggerLabel}<kbd>⌘ / Ctrl K</kbd>
    </button>
    {open && <div className="rw-palette-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section className="rw-palette" role="dialog" aria-modal="true" aria-label="River Ways navigation" ref={panelRef}>
        <label className="rw-palette-search"><span aria-hidden="true">⌕</span><input ref={inputRef} value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={onInputKeyDown} placeholder="Search pages, services and actions…" aria-label="Search River Ways" /></label>
        <div className="rw-palette-results" role="listbox" aria-label="Destinations">
          {matches.map(({ item }, index) => {
            const heading = item.group && item.group !== lastGroup;
            lastGroup = item.group || lastGroup;
            return <React.Fragment key={item.label}>
              {heading && <div className="rw-palette-group">{item.group}</div>}
              <button ref={(node) => { rowsRef.current[index] = node; }} type="button" role="option" aria-selected={active === index} className={active === index ? 'rw-palette-row is-active' : 'rw-palette-row'} onMouseEnter={() => setActive(index)} onClick={() => run(item)}>
                <span className="rw-palette-row-icon" aria-hidden="true">{item.action === 'project' ? '✳' : '↗'}</span>
                <span>{item.label}{item.hint && <small>{item.hint}</small>}</span>
                {item.action === 'project' && <kbd>↵</kbd>}
              </button>
            </React.Fragment>;
          })}
          {!matches.length && <p className="rw-palette-empty">No matching destinations. Try another search.</p>}
        </div>
        <footer className="rw-palette-footer"><span>↑↓ Navigate</span><span>↵ Open</span><span>Esc Close</span></footer>
      </section>
    </div>}
  </>;
}

import React, { useEffect, useMemo, useState } from 'react';
import { useToasts } from './ToastProvider.jsx';

const SERVICES = ['Demand strategy', 'Website & CRO', 'Search & AI discovery', 'Performance marketing', 'Content & creative', 'Demand intelligence'];
const TIMELINES = ['As soon as possible', 'Within 30 days', '1–3 months', 'Exploring'];
const BUDGETS = ['Under ₦500k', '₦500k–₦2m', '₦2m–₦5m', '₦5m+', 'Let’s scope it'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function editDistance(left, right) {
  const row = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= right.length; j += 1) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (left[i - 1] === right[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[right.length];
}

function suggestEmail(value) {
  const match = value.trim().match(/^([^@\s]+)@([^@\s]+)$/);
  if (!match) return '';
  const known = ['gmail.com', 'outlook.com', 'yahoo.com'];
  const domain = match[2].toLowerCase();
  const candidate = known
    .map((item) => ({ item, distance: editDistance(domain, item) }))
    .sort((a, b) => a.distance - b.distance)[0];
  return candidate && candidate.distance > 0 && candidate.distance <= 2
    ? match[1] + '@' + candidate.item
    : '';
}

export default function ProjectBriefForm({ onSubmit, initialMessage = '', onSuccess }) {
  const { notify } = useToasts();
  const [values, setValues] = useState({
    name: '', email: '', company: '', message: initialMessage, website: '',
    timeline: TIMELINES[1], budget: BUDGETS[1]
  });
  const [services, setServices] = useState(['Demand strategy']);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const suggestion = useMemo(() => suggestEmail(values.email), [values.email]);

  useEffect(() => {
    setValues((current) => current.message === initialMessage ? current : { ...current, message: initialMessage });
  }, [initialMessage]);

  const set = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const toggleService = (service) => setServices((current) => current.includes(service) ? current.filter((item) => item !== service) : [...current, service]);

  const handleMagnet = (event) => {
    if (event.pointerType !== 'mouse' || status === 'submitting' || status === 'success' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    if (Math.hypot(dx, dy) > 90) {
      event.currentTarget.style.setProperty('--magnet-x', '0px');
      event.currentTarget.style.setProperty('--magnet-y', '0px');
      return;
    }
    event.currentTarget.style.setProperty('--magnet-x', (dx * 0.18) + 'px');
    event.currentTarget.style.setProperty('--magnet-y', (dy * 0.18) + 'px');
  };
  const resetMagnet = (event) => {
    event.currentTarget.style.setProperty('--magnet-x', '0px');
    event.currentTarget.style.setProperty('--magnet-y', '0px');
    event.currentTarget.style.setProperty('--press-scale', '1');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (status === 'submitting' || status === 'success') return;
    const next = {};
    if (!values.name.trim()) next.name = 'Add your name.';
    if (!EMAIL_RE.test(values.email.trim())) next.email = 'Enter a valid email address.';
    if (!services.length) next.services = 'Choose at least one area.';
    setErrors(next);
    if (Object.keys(next).length) return;
    if (typeof onSubmit !== 'function') {
      setSubmitError('The enquiry service is not connected. Please use the email link on this page.');
      return;
    }
    setSubmitError('');
    setStatus('submitting');
    try {
      const result = await onSubmit({ ...values, services });
      if (!result || result.ok !== true) throw new Error(result?.message || 'We could not send your enquiry. Please try again.');
      setStatus('success');
      setSuccessMessage((result.message || 'Thank you. Your enquiry has been received.') + (result.reference ? ' Reference: ' + result.reference : ''));
      notify('Enquiry received', { description: result.reference ? 'Reference: ' + result.reference : 'Your project brief has been sent.' });
      onSuccess?.(result);
    } catch (error) {
      setStatus('error');
      setSubmitError(error instanceof Error ? error.message : 'Something went wrong. Please try again.');
    }
  };

  return <form className="rw-project-form" onSubmit={submit} noValidate>
      <label className="rw-honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => set('website', event.target.value)} /></label>
    <div className="rw-form-intro"><span>START A PROJECT</span><p>Share the essentials. We’ll take it from there.</p></div>
    {Object.keys(errors).length > 0 && <p className="rw-form-validation" role="alert">{Object.values(errors).join(" ")}</p>}
    <div className="rw-form-grid">
      <label className="rw-field"><span>Your name</span><input autoComplete="name" value={values.name} onChange={(event) => set('name', event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "rw-name-error" : undefined} />{errors.name && <small id="rw-name-error" className="rw-field-error">{errors.name}</small>}</label>
      <label className="rw-field"><span>Work email</span><input type="email" autoComplete="email" value={values.email} onChange={(event) => set('email', event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "rw-email-error" : undefined} />{errors.email && <small id="rw-email-error" className="rw-field-error">{errors.email}</small>}{suggestion && <button className="rw-fix-chip" type="button" onClick={() => set('email', suggestion)}>Use {suggestion}</button>}</label>
    </div>
    <label className="rw-field"><span>Company <i>Optional</i></span><input autoComplete="organization" value={values.company} onChange={(event) => set('company', event.target.value)} /></label>
    <fieldset className="rw-choice-field"><legend>What do you need? <i>Select all that apply</i></legend><div className="rw-chip-list">{SERVICES.map((service) => <button key={service} type="button" className={services.includes(service) ? 'rw-choice-chip is-selected' : 'rw-choice-chip'} aria-pressed={services.includes(service)} onClick={() => toggleService(service)}>{service}</button>)}</div>{errors.services && <small className="rw-field-error">{errors.services}</small>}</fieldset>
    <div className="rw-form-grid">
      <fieldset className="rw-choice-field"><legend>When do you want to start?</legend><div className="rw-segment-list">{TIMELINES.map((item) => <button key={item} type="button" className={values.timeline === item ? 'is-selected' : ''} aria-pressed={values.timeline === item} onClick={() => set('timeline', item)}>{item}</button>)}</div></fieldset>
      <fieldset className="rw-choice-field"><legend>Working budget</legend><div className="rw-segment-list rw-budget-list">{BUDGETS.map((item) => <button key={item} type="button" className={values.budget === item ? 'is-selected' : ''} aria-pressed={values.budget === item} onClick={() => set('budget', item)}>{item}</button>)}</div></fieldset>
    </div>
    <label className="rw-field"><span>Tell us about the project</span><textarea rows={4} maxLength={600} value={values.message} onChange={(event) => set('message', event.target.value)} aria-invalid={Boolean(errors.message)} /><small className={values.message.length >= 540 ? "rw-character-count is-near-limit" : "rw-character-count"} style={{ "--rw-progress": ((values.message.length / 600) * 100) + "%" }}><span>{values.message.length}/600</span></small>{errors.message && <small className="rw-field-error">{errors.message}</small>}</label>
    {submitError && <p className="rw-form-status is-error" role="alert">{submitError}</p>}
    {status === 'success' && <p className="rw-form-status is-success" role="status">{successMessage}</p>}
    <button
      className={status === 'submitting' ? 'rw-submit-button is-loading' : status === 'success' ? 'rw-submit-button is-success' : 'rw-submit-button'}
      type="submit"
      aria-label={status === 'submitting' ? 'Sending your enquiry' : status === 'success' ? 'Enquiry received' : 'Send project enquiry'}
      disabled={status === 'submitting' || status === 'success'}
      onPointerMove={handleMagnet}
      onPointerLeave={resetMagnet}
      onPointerDown={(event) => event.currentTarget.style.setProperty('--press-scale', '0.96')}
      onPointerUp={resetMagnet}
    >
      {status === 'submitting'
        ? <span className="rw-submit-spinner" aria-hidden="true" />
        : <><span>{status === 'success' ? 'Enquiry received' : 'Send project enquiry'}</span><span aria-hidden="true">{status === 'success' ? '✓' : '↗'}</span></>}
    </button>
    <p className="rw-form-footnote">Your information is used to respond to this enquiry. Please do not include passwords or payment details. See the <a href="/privacy/">privacy notice</a>.</p>
  </form>;
}

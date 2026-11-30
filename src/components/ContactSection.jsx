import { useEffect, useState } from 'react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';

const SUBJECT_OPTIONS = [
  'General Executive Office',
  'Excellent Group — Business & Trade',
  'Lake Valley Group — Real Estate & Resorts',
  'Education & Services — Institutional Partnership',
  'Chamber, Foundation & Public Speaking',
];

export default function ContactSection({ prefilledSubject }) {
  const [copiedKey, setCopiedKey] = useState(null);

  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState(SUBJECT_OPTIONS[0]);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(prefilledSubject);
      setSubmittedData(null);
      setErrorMessage(null);
    }
  }, [prefilledSubject]);

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    } catch {
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 2000);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim() || !emailRegex.test(email.trim())) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (phone.trim() && phone.replace(/[^0-9+]/g, '').length < 7) {
      setErrorMessage('Please enter a valid contact phone number.');
      return;
    }

    if (!message.trim() || message.trim().length < 10) {
      setErrorMessage('Please include a brief message (at least 10 characters).');
      return;
    }

    setSubmittedData({
      fullName: fullName.trim(),
      organization: organization.trim(),
      email: email.trim(),
      phone: phone.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });
  };

  const buildMailtoHref = () => {
    if (!submittedData) return `mailto:${EXECUTIVE_PROFILE.email}`;
    const mailSubject = encodeURIComponent(
      `[Executive Inquiry] ${submittedData.subject} — ${submittedData.fullName}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${submittedData.fullName}\nOrganization: ${
        submittedData.organization || 'N/A'
      }\nEmail: ${submittedData.email}\nPhone: ${
        submittedData.phone || 'N/A'
      }\nSubject: ${submittedData.subject}\n\nMessage:\n${submittedData.message}`
    );
    return `mailto:${EXECUTIVE_PROFILE.email}?subject=${mailSubject}&body=${mailBody}`;
  };

  const handleReset = () => {
    setFullName('');
    setOrganization('');
    setEmail('');
    setPhone('');
    setSubject(SUBJECT_OPTIONS[0]);
    setMessage('');
    setErrorMessage(null);
    setSubmittedData(null);
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-[#060B17] via-[#0A152C] to-[#04070E] text-white"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/3 w-[560px] h-[560px] rounded-full opacity-35 blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(59,130,246,0.22) 0%, rgba(29,78,216,0.18) 45%, transparent 72%)',
        }}
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Executive Secretariat Contact */}
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wider uppercase text-sky-400">
              03. Executive Secretariat
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent"
              style={{ textWrap: 'balance' }}
            >
              Direct Office &amp; Corporate Inquiries
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              For joint ventures, institutional collaborations, real estate advisory, or official engagements with Anwar Hossain Rana, connect directly via telephone, email, or his official Facebook presence.
            </p>

            {/* Contact Channels List */}
            <div className="mt-10 divide-y divide-white/10 border-t border-b border-white/10">
              {EXECUTIVE_PROFILE.phones.map((phoneItem, idx) => {
                const key = `phone-${idx}`;
                const isCopied = copiedKey === key;
                return (
                  <div
                    key={phoneItem.display}
                    className="py-5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <svg
                        aria-hidden="true"
                        className="w-4 h-4 text-sky-400 mt-1 shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <div>
                        <p className="text-xs font-medium text-slate-400">
                          {phoneItem.label}
                        </p>
                        <a
                          href={phoneItem.href}
                          className="mt-1 block font-mono tabular-nums text-lg font-medium text-white hover:text-sky-300 transition-colors"
                        >
                          {phoneItem.display}
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(key, phoneItem.display)}
                      className="btn btn-xs h-8 px-3 bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 hover:border-sky-400 text-slate-200 hover:text-white rounded-md whitespace-nowrap shrink-0"
                    >
                      {isCopied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                );
              })}

              {/* Official Email */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 text-sky-400 mt-1 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Official Email
                    </p>
                    <a
                      href={`mailto:${EXECUTIVE_PROFILE.email}`}
                      className="mt-1 block text-sm sm:text-base font-medium text-white hover:text-sky-300 transition-colors truncate"
                    >
                      {EXECUTIVE_PROFILE.email}
                    </a>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy('email', EXECUTIVE_PROFILE.email)}
                  className="btn btn-xs h-8 px-3 bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 hover:border-sky-400 text-slate-200 hover:text-white rounded-md whitespace-nowrap shrink-0"
                >
                  {copiedKey === 'email' ? 'Copied' : 'Copy'}
                </button>
              </div>

              {/* Official Facebook Page */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 text-sky-400 mt-1 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-400">
                      Official Facebook Page <span aria-hidden="true" className="mx-1">·</span> {EXECUTIVE_PROFILE.facebookFollowers} Followers
                    </p>
                    <a
                      href={EXECUTIVE_PROFILE.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-white hover:text-sky-300 transition-colors"
                    >
                      <span>Anwar Hossain Rana</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                      </svg>
                    </a>
                  </div>
                </div>

                <a
                  href={EXECUTIVE_PROFILE.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-xs h-8 px-3 bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 hover:border-sky-400 text-slate-200 hover:text-white rounded-md whitespace-nowrap shrink-0"
                >
                  Visit Page
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: DaisyUI Card Executive Inquiry Dispatch Form */}
          <div className="lg:col-span-7">
            <div className="card bg-gradient-to-br from-[#122042]/95 via-[#0C162E]/95 to-[#080F20]/95 border border-white/15 border-t-sky-400/40 rounded-xl p-6 sm:p-8 lg:p-10 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75)]">
              {!submittedData ? (
                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div className="pb-4 border-b border-white/10">
                    <h3 className="font-display text-2xl font-semibold text-white">
                      Request an Executive Appointment
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      Compose a formal inquiry addressed to the office of Anwar Hossain Rana.
                    </p>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="alert alert-error bg-rose-950/70 border border-rose-400/40 text-sm text-rose-200 rounded-md"
                    >
                      <span>{errorMessage}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block text-xs font-medium text-slate-300 mb-2"
                      >
                        Full Name <span className="text-sky-400">*</span>
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., Tariqul Islam"
                        className="input input-bordered w-full text-sm bg-[#060911]/90 border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-org"
                        className="block text-xs font-medium text-slate-300 mb-2"
                      >
                        Organization / Designation
                      </label>
                      <input
                        id="inquiry-org"
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="e.g., Managing Partner, Apex Holdings"
                        className="input input-bordered w-full text-sm bg-[#060911]/90 border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block text-xs font-medium text-slate-300 mb-2"
                      >
                        Email Address <span className="text-sky-400">*</span>
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="input input-bordered w-full text-sm bg-[#060911]/90 border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-phone"
                        className="block text-xs font-medium text-slate-300 mb-2"
                      >
                        Phone Number
                      </label>
                      <input
                        id="inquiry-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="input input-bordered w-full text-sm bg-[#060911]/90 border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-subject"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Portfolio Division or Subject
                    </label>
                    <input
                      id="inquiry-subject"
                      list="subject-presets"
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="input input-bordered w-full text-sm bg-[#060911]/90 border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                    />
                    <datalist id="subject-presets">
                      {SUBJECT_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} />
                      ))}
                    </datalist>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Brief / Agenda <span className="text-sky-400">*</span>
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Outline your partnership proposal, meeting agenda, or official invitation..."
                      className="textarea textarea-bordered w-full text-sm bg-[#060911]/90 border-white/15 text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400 resize-y"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-slate-400">
                      Direct dispatch to {EXECUTIVE_PROFILE.email}
                    </p>
                    <button
                      type="submit"
                      className="btn border-none inline-flex items-center gap-2 px-6 h-11 text-sm font-semibold text-white btn-accent-3d rounded-md"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                      </svg>
                      <span>Prepare Inquiry</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="pb-4 border-b border-white/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                      Inquiry Ready for Dispatch
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                      Thank you, {submittedData.fullName}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-300">
                      Your executive brief has been formatted. Send it directly via your email client or reach our secretariat by phone.
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#060911]/90 border border-white/10 rounded-lg p-5">
                    <div>
                      <dt className="text-xs text-slate-400">Subject</dt>
                      <dd className="mt-1 font-medium text-white">
                        {submittedData.subject}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Reply Email</dt>
                      <dd className="mt-1 font-medium text-white">
                        {submittedData.email}
                      </dd>
                    </div>
                    <div className="sm:col-span-2 pt-3 border-t border-white/10">
                      <dt className="text-xs text-slate-400">Message</dt>
                      <dd className="mt-1 text-slate-200 whitespace-pre-line">
                        {submittedData.message}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                      type="button"
                      onClick={handleReset}
                      className="btn btn-outline px-4 h-10 text-sm font-medium text-slate-300 hover:text-white border-white/15 rounded-md"
                    >
                      Compose Another
                    </button>
                    <a
                      href={buildMailtoHref()}
                      className="btn border-none inline-flex items-center gap-2 px-6 h-10 text-sm font-semibold text-white btn-accent-3d rounded-md"
                    >
                      <span>Send via Email Client</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

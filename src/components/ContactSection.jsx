import { useEffect, useState } from 'react';
import { EXECUTIVE_PROFILE } from '../data/portfolioData';
import LiquidButton from './LiquidButton';

export default function ContactSection({ prefilledSubject }) {
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState(null);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    if (prefilledSubject) {
      setMessage(`Regarding ${prefilledSubject}: `);
      setSubmittedData(null);
      setErrorMessage(null);
    }
  }, [prefilledSubject]);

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
      message: message.trim(),
    });
  };

  const buildMailtoHref = () => {
    if (!submittedData) return `mailto:${EXECUTIVE_PROFILE.email}`;
    const mailSubject = encodeURIComponent(
      `[Executive Inquiry] ${submittedData.fullName}`
    );
    const mailBody = encodeURIComponent(
      `Name: ${submittedData.fullName}\nOrganization: ${
        submittedData.organization || 'N/A'
      }\nEmail: ${submittedData.email}\nPhone: ${
        submittedData.phone || 'N/A'
      }\n\nMessage:\n${submittedData.message}`
    );
    return `mailto:${EXECUTIVE_PROFILE.email}?subject=${mailSubject}&body=${mailBody}`;
  };

  const handleReset = () => {
    setFullName('');
    setOrganization('');
    setEmail('');
    setPhone('');
    setMessage('');
    setErrorMessage(null);
    setSubmittedData(null);
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden py-20 lg:py-28 bg-transparent text-white"
    >
      <div
        aria-hidden="true"
        className="red-halo absolute top-0 left-1/3 w-[560px] h-[560px] opacity-40"
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Direct Executive Secretariat Contact */}
          <div className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-[#ff2a3b]">
              03. Executive Secretariat
            </p>
            <h2
              className="mt-3 font-display text-3xl sm:text-4xl font-semibold tracking-tight bg-gradient-to-r from-white via-slate-100 to-rose-200 bg-clip-text text-transparent"
              style={{ textWrap: 'balance' }}
            >
              Direct Office &amp; Corporate Inquiries
            </h2>
            <div className="mt-4 h-1 w-20 bg-[#d81e2f] rounded-full" />
            <p className="mt-4 text-base text-slate-300 leading-relaxed">
              For joint ventures, institutional collaborations, real estate advisory, or official engagements with Anwar Hossain Rana, connect directly via telephone, email, or his official Facebook presence.
            </p>

            {/* Contact Channels List */}
            <div className="mt-10 divide-y divide-white/10 border-t border-b border-white/10">
              {EXECUTIVE_PROFILE.phones.map((phoneItem) => (
                <div
                  key={phoneItem.display}
                  className="py-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <svg
                      aria-hidden="true"
                      className="w-4 h-4 text-[#ff465a] mt-1 shrink-0"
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
                        className="mt-1 block font-mono tabular-nums text-lg font-medium text-white hover:text-[#ff7887] transition-colors"
                      >
                        {phoneItem.display}
                      </a>
                    </div>
                  </div>

                  <LiquidButton
                    variant="secondary"
                    liquidGL={false}
                    href={phoneItem.href}
                    ariaLabel={`Call ${phoneItem.display}`}
                    className="h-9 px-4 text-[11px]"
                  >
                    <svg
                      aria-hidden="true"
                      className="w-3.5 h-3.5 text-[#ff465a]"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>Call</span>
                  </LiquidButton>
                </div>
              ))}

              {/* Official Email */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 text-[#ff465a] mt-1 shrink-0"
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
                      className="mt-1 block text-sm sm:text-base font-medium text-white hover:text-[#ff7887] transition-colors truncate"
                    >
                      {EXECUTIVE_PROFILE.email}
                    </a>
                  </div>
                </div>

                <LiquidButton
                  variant="secondary"
                  liquidGL={false}
                  href={`mailto:${EXECUTIVE_PROFILE.email}`}
                  ariaLabel={`Send direct email to ${EXECUTIVE_PROFILE.email}`}
                  className="h-9 px-4 text-[11px]"
                >
                  <svg
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-[#ff465a]"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>Direct Mail</span>
                </LiquidButton>
              </div>

              {/* Official Facebook Page */}
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <svg
                    aria-hidden="true"
                    className="w-4 h-4 text-[#ff465a] mt-1 shrink-0"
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
                      className="mt-1 inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-white hover:text-[#ff7887] transition-colors"
                    >
                      <span>Anwar Hossain Rana</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3" />
                      </svg>
                    </a>
                  </div>
                </div>

                <LiquidButton
                  variant="secondary"
                  liquidGL={false}
                  href={EXECUTIVE_PROFILE.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-9 px-4 text-[11px]"
                >
                  Visit Page
                </LiquidButton>
              </div>
            </div>
          </div>

          {/* Right Column: Liquid Glass Executive Inquiry Dispatch Form */}
          <div className="lg:col-span-7 relative">
            <div
              aria-hidden="true"
              className="red-halo"
              style={{ inset: '-14% -10%' }}
            />
            <div className="card relative z-10 glass-panel-card rounded-3xl p-6 sm:p-8 lg:p-10">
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
                      className="alert alert-error bg-rose-950/70 border border-rose-400/40 text-sm text-rose-200 rounded-xl"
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
                        Full Name <span className="text-[#ff465a]">*</span>
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g., Tariqul Islam"
                        className="input glass-input w-full text-sm text-white placeholder:text-slate-500 focus:outline-none rounded-xl"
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
                        className="input glass-input w-full text-sm text-white placeholder:text-slate-500 focus:outline-none rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block text-xs font-medium text-slate-300 mb-2"
                      >
                        Email Address <span className="text-[#ff465a]">*</span>
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@company.com"
                        className="input glass-input w-full text-sm text-white placeholder:text-slate-500 focus:outline-none rounded-xl"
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
                        className="input glass-input w-full text-sm text-white placeholder:text-slate-500 focus:outline-none rounded-xl"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-message"
                      className="block text-xs font-medium text-slate-300 mb-2"
                    >
                      Brief / Agenda <span className="text-[#ff465a]">*</span>
                    </label>
                    <textarea
                      id="inquiry-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Outline your partnership proposal, meeting agenda, or official invitation..."
                      className="textarea glass-input w-full text-sm text-white placeholder:text-slate-500 focus:outline-none resize-y rounded-xl"
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <p className="text-xs text-slate-400">
                      Direct dispatch to {EXECUTIVE_PROFILE.email}
                    </p>
                    <LiquidButton
                      variant="primary"
                      type="submit"
                      className="px-7 h-12 text-xs"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                      </svg>
                      <span>Prepare Inquiry</span>
                    </LiquidButton>
                  </div>
                </form>
              ) : (
                <div className="space-y-6">
                  <div className="pb-4 border-b border-white/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#ff7887]">
                      Inquiry Ready for Dispatch
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                      Thank you, {submittedData.fullName}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-300">
                      Your executive brief has been formatted. Send it directly via your email client or reach our secretariat by phone.
                    </p>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-[#050507]/90 border border-white/10 rounded-2xl p-5">
                    <div>
                      <dt className="text-xs text-slate-400">Name</dt>
                      <dd className="mt-1 font-medium text-white">
                        {submittedData.fullName}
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
                    <LiquidButton
                      variant="secondary"
                      liquidGL={false}
                      onClick={handleReset}
                      className="px-5 h-11 text-xs"
                    >
                      Compose Another
                    </LiquidButton>
                    <LiquidButton
                      variant="primary"
                      href={buildMailtoHref()}
                      className="px-7 h-11 text-xs"
                    >
                      <span>Send via Email Client</span>
                    </LiquidButton>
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

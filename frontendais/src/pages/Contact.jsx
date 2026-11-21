import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  MapPin,
  Clock,
  Phone,
  Send,
  CheckCircle2,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  GraduationCap,
  Briefcase,
  Trophy,
  BookOpen,
  MessageSquare,
  Globe2
} from 'lucide-react';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    category: 'scholarships',
    priority: 'normal',
    subject: '',
    message: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Simulate realistic async helpdesk ticket submission
    setTimeout(() => {
      const randomTicketId = `OPP-${Math.floor(10000 + Math.random() * 90000)}`;
      setSubmittedTicket({
        id: randomTicketId,
        createdAt: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
        category: formData.category,
        email: formData.email,
        name: formData.name
      });
      setSubmitting(false);
    }, 700);
  };

  const handleResetForm = () => {
    setSubmittedTicket(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      category: 'scholarships',
      priority: 'normal',
      subject: '',
      message: ''
    });
  };

  const faqs = [
    {
      q: 'Is OpportunityAI completely free for students and early career job seekers?',
      a: 'Yes, 100% free. OpportunityAI does not charge applicants or students any fees to access verified listings, personalized AI match scores, deadline alerts, or application guides.'
    },
    {
      q: 'How does the AI Match Score calculate my eligibility?',
      a: 'Our scoring engine evaluates your degree level, field of study, citizenship/location, and verified skills against each program’s hard criteria and preferred qualifications, generating a transparent 0–100% score with clear explanatory rationales.'
    },
    {
      q: 'How often are deadlines and listings updated?',
      a: 'Our autonomous verification pipeline audits listings daily. Expired deadlines and dead external links are automatically archived so you never spend time applying to closed programs.'
    },
    {
      q: 'How can universities, training programs, or companies list opportunities?',
      a: 'Institutions can submit listings directly by emailing partnerships@opportunityai.com or selecting "Institution Partnership & Listing Submission" in the inquiry form below.'
    },
    {
      q: 'Are Ethiopian local opportunities separated from international listings?',
      a: 'Yes! Every category (Internships, Jobs, Training, Competitions) features instant "National (ET)" and "International (Global)" filters. Scholarships are also broken down by Bachelor, Master, and PhD.'
    }
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#f3f7ff] via-[#f8faff] to-[#eef3ff] text-slate-800 selection:bg-blue-500/20 dark:bg-slate-950 dark:text-slate-100">

      {/* Header Banner */}
      <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#07152f] px-4 py-16 sm:px-6 sm:py-20 lg:px-8">

        {/* Background Image */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=2200&q=85')"
          }}
        />

        {/* Dark Overlay for Text Readability */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06132d]/95 via-[#0b1e42]/85 to-[#17275a]/65"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#07142f]/70 via-transparent to-[#07142f]/35"
        />

        {/* Decorative Color Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-20 -z-10 h-80 w-80 rounded-full bg-blue-500/20 blur-[100px]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 bottom-0 -z-10 h-72 w-72 rounded-full bg-violet-500/20 blur-[100px]"
        />

        <div className="relative mx-auto max-w-5xl space-y-4 text-center">

          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-cyan-100 backdrop-blur-md">
            <Mail className="h-3.5 w-3.5" />
            <span>Support & Partner Help Desk</span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
            Get in Touch with OpportunityAI
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Have questions about verified scholarships, need help configuring your AI profile, or want to list your company's opportunities? Our team is here to assist you.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs font-bold text-slate-200">

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              Avg. Response &lt; 2 Hours
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Verified Support Team
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 backdrop-blur-sm">
              <Globe2 className="h-3.5 w-3.5 text-indigo-400" />
              Addis Ababa & Global Remote
            </span>

          </div>
        </div>
      </section>

      {/* Main Content: Info Cards & Interactive Help Desk Form */}
      <section className="bg-gradient-to-b from-transparent via-blue-50/40 to-indigo-50/40 px-4 py-16 sm:px-6 lg:px-8 dark:via-slate-950 dark:to-slate-950">

        <div className="mx-auto max-w-7xl">

          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">

            {/* Left Column: Direct Support Channels */}
            <div className="space-y-6 lg:col-span-5">

              {/* Channel 1: Student Support Desk */}
              <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-sm shadow-blue-950/[0.04] transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/[0.08] dark:border-slate-800 dark:bg-slate-900">

                <div className="flex items-start gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-cyan-100 text-blue-600 dark:border-blue-900 dark:from-blue-950/60 dark:to-cyan-950/40 dark:text-blue-400">
                    <GraduationCap className="h-6 w-6" />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Student & Applicant Desk
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Questions on scholarship requirements, matching algorithms, or profile assistance.
                    </p>

                    <a
                      href="mailto:support@opportunityai.com"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      support@opportunityai.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Channel 2: Institutional & Employer Partnerships */}
              <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-sm shadow-blue-950/[0.04] transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-950/[0.08] dark:border-slate-800 dark:bg-slate-900">

                <div className="flex items-start gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 dark:border-indigo-900 dark:from-indigo-950/60 dark:to-violet-950/40 dark:text-indigo-400">
                    <Building2 className="h-6 w-6" />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Universities & Employers
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      For grant organizations, universities, tech bootcamps, and recruiters wanting to list programs.
                    </p>

                    <a
                      href="mailto:partnerships@opportunityai.com"
                      className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      partnerships@opportunityai.com
                    </a>
                  </div>
                </div>
              </div>

              {/* Channel 3: Headquarters & Community Desk */}
              <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-6 shadow-sm shadow-blue-950/[0.04] transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/[0.08] dark:border-slate-800 dark:bg-slate-900">

                <div className="flex items-start gap-4">

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-600 dark:border-emerald-900 dark:from-emerald-950/60 dark:to-teal-950/40 dark:text-emerald-400">
                    <MapPin className="h-6 w-6" />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Official Headquarters
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      Bole Subcity, Addis Ababa, Ethiopia · Global Remote Network (Nairobi, Berlin, London).
                    </p>

                    <div className="mt-3 flex items-center gap-2">

                      <a
                        href="https://t.me/opportunityai"
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-blue-600 transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-blue-400"
                      >
                        Telegram Community
                      </a>

                      <a
                        href="https://linkedin.com"
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-700 transition hover:border-blue-400 hover:bg-blue-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      >
                        LinkedIn
                      </a>

                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Help Desk Form */}
            <div className="lg:col-span-7">

              <div className="rounded-3xl border border-blue-100 bg-white p-7 shadow-xl shadow-blue-950/[0.05] sm:p-9 dark:border-slate-800 dark:bg-slate-900">

                {submittedTicket ? (

                  <div className="space-y-6 py-8 text-center">

                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-teal-100 text-emerald-600 shadow-lg dark:border-emerald-800 dark:from-emerald-950 dark:to-teal-950 dark:text-emerald-400">
                      <CheckCircle2 className="h-9 w-9 stroke-[2.5]" />
                    </div>

                    <div className="space-y-2">

                      <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                        Inquiry Received & Tracked
                      </span>

                      <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                        Ticket Created: {submittedTicket.id}
                      </h2>

                      <p className="mx-auto max-w-md text-sm text-slate-600 dark:text-slate-300">
                        Thank you, <span className="font-bold">{submittedTicket.name}</span>! Our response desk has received your inquiry regarding <span className="font-bold capitalize">{submittedTicket.category}</span>.
                      </p>
                    </div>

                    {/* Receipt Details Box */}
                    <div className="mx-auto max-w-md space-y-2.5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-blue-50 p-5 text-left text-xs dark:border-slate-800 dark:from-slate-800 dark:to-slate-900">

                      <div className="flex justify-between">
                        <span className="text-slate-500">Ticket Reference:</span>
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                          {submittedTicket.id}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-500">Registered Email:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {submittedTicket.email}
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-500">Submitted At:</span>
                        <span className="text-slate-700 dark:text-slate-300">
                          {submittedTicket.createdAt} EAT
                        </span>
                      </div>

                      <div className="flex justify-between">
                        <span className="text-slate-500">Assigned Department:</span>
                        <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                          Student & Partner Operations
                        </span>
                      </div>

                      <div className="flex justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                        <span className="text-slate-500">Est. Reply Window:</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          &lt; 90 minutes
                        </span>
                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-6 py-2.5 text-xs font-bold text-white transition-all hover:bg-blue-700 dark:bg-slate-800"
                    >
                      <span>Send Another Inquiry</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>

                  </div>

                ) : (

                  <form onSubmit={handleSubmit} className="space-y-5">

                    <div>
                      <h2 className="text-xl font-black text-slate-900 dark:text-white">
                        Send a Message
                      </h2>

                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Fill in your details below and our operations desk will reply directly to your email.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Your Full Name <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) =>
                            setFormData({ ...formData, name: e.target.value })
                          }
                          placeholder="e.g. Abebe Bikila"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Email Address <span className="text-red-500">*</span>
                        </label>

                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) =>
                            setFormData({ ...formData, email: e.target.value })
                          }
                          placeholder="abebe@example.com"
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                        />
                      </div>

                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Inquiry Department
                        </label>

                        <select
                          value={formData.category}
                          onChange={(e) =>
                            setFormData({ ...formData, category: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                        >
                          <option value="scholarships">Scholarship Verification & Eligibility</option>
                          <option value="internships">Internship & Job Postings</option>
                          <option value="training">Training Bootcamps & AI Cohorts</option>
                          <option value="competitions">Competitions & Hackathons</option>
                          <option value="partnerships">University / Employer Partnership</option>
                          <option value="technical">Profile & Technical Support</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                          Urgency Priority
                        </label>

                        <select
                          value={formData.priority}
                          onChange={(e) =>
                            setFormData({ ...formData, priority: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                        >
                          <option value="normal">Normal (Standard inquiry)</option>
                          <option value="urgent">Urgent (Deadline approaching in &lt; 48h)</option>
                          <option value="partnership">Institutional Collaboration</option>
                        </select>
                      </div>

                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Subject Line <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        placeholder="e.g. Question regarding DAAD MSc scholarship deadline verification"
                        className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Detailed Message <span className="text-red-500">*</span>
                      </label>

                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        placeholder="Please include relevant links, program names, or questions..."
                        className="w-full resize-none rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition-all hover:-translate-y-0.5 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] disabled:opacity-50"
                    >
                      {submitting ? (
                        <>
                          <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                          <span>Routing Ticket...</span>
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          <span>Submit Help Desk Ticket</span>
                          <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>

                  </form>

                )}

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Frequently Asked Questions Accordion Section */}
      <section className="border-t border-blue-100/80 bg-gradient-to-b from-white via-[#f5f8ff] to-[#edf3ff] px-4 py-16 sm:px-6 lg:px-8 dark:border-slate-800 dark:from-slate-900/40 dark:via-slate-950 dark:to-slate-950">

        <div className="mx-auto max-w-4xl space-y-8">

          <div className="space-y-2 text-center">

            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <HelpCircle className="h-4 w-4" />
              Frequently Asked Questions
            </span>

            <h2 className="text-2xl font-black text-slate-900 sm:text-3xl dark:text-white">
              Common Questions Answered
            </h2>

          </div>

          <div className="space-y-3">

            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;

              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm shadow-blue-950/[0.025] transition-colors dark:border-slate-800 dark:bg-slate-900"
                >

                  <button
                    type="button"
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between p-5 text-left text-sm font-bold text-slate-900 hover:text-blue-600 sm:text-base dark:text-white"
                  >
                    <span>{faq.q}</span>

                    {isOpen ? (
                      <ChevronUp className="ml-4 h-4 w-4 shrink-0 text-blue-600" />
                    ) : (
                      <ChevronDown className="ml-4 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-200/50 px-5 pb-5 pt-1 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-slate-800/60 dark:text-slate-300">
                      {faq.a}
                    </div>
                  )}

                </div>
              );
            })}

          </div>

          <div className="pt-4 text-center">
            <p className="text-xs text-slate-500">
              Didn't find what you were looking for?{' '}
              <a
                href="mailto:support@opportunityai.com"
                className="font-bold text-blue-600 hover:underline"
              >
                Email our student support team
              </a>
            </p>
          </div>

        </div>
      </section>

    </div>
  );
};
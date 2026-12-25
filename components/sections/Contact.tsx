'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { Send, CheckCircle, AlertCircle, Mail, MapPin, Github, Linkedin, Download } from 'lucide-react';
import { PERSONAL } from '@/lib/constants';

import type { ContactFormData } from '@/types';

const SUBJECTS = ['Collaboration', 'Opportunity', 'General', 'Other'];

export function Contact() {

  const [form, setForm] = useState<ContactFormData>({ name: '', email: '', subject: 'General', message: '' });
  const [errors, setErrors] = useState<Partial<ContactFormData>>({});
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [copyLabel, setCopyLabel] = useState('Copy');

  const validate = () => {
    const e: Partial<ContactFormData> = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (form.message.trim().length < 10) e.message = 'Message must be at least 10 characters';
    setErrors(e);
    const first = e.name ? 'Name' : e.email ? 'Email' : e.message ? 'message' : null;
    if (first) document.getElementById(first)?.focus();
    return !first;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus('success');
        setForm({ name: '', email: '', subject: 'General', message: '' });
        setTimeout(() => setStatus('idle'), 5000);
      } else setStatus('error');
    } catch { setStatus('error'); }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PERSONAL.email);
      setCopyLabel('Copied!');
    } catch {
      setCopyLabel('Select email to copy');
    }
    setTimeout(() => setCopyLabel('Copy'), 2500);
  };

  return (
    <section id="contact" className="section-padding relative" style={{ background: 'var(--bg-base)' }}>
      <div className="frame">
        <div className="contact-layout">
          <div className="contact-info">
            <p className="eyebrow">05 / Contact</p>
            <h2>Let&apos;s build<br/><span className="gradient-text">something</span></h2>
            <p className="contact-note">Have a project in mind or an internship opening? I&apos;d love to hear from you.</p>
            <div className="contact-status"><span className="signal"/>Open to opportunities</div>
            <div className="contact-line">
              <Mail size={18}/>
              <a href={'mailto:'+PERSONAL.email}>{PERSONAL.email}</a>
              <button type="button" onClick={copyEmail} aria-live="polite">{copyLabel}</button>
            </div>
            <div className="contact-line"><MapPin size={18}/>Punjab, India</div>
            <div className="contact-links">
              <a href={PERSONAL.github} target="_blank" rel="noopener noreferrer"><Github size={17}/>GitHub</a>
              <a href={PERSONAL.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={17}/>LinkedIn</a>
              <a href="/resume/Ansh_Tripathi_Resume.pdf" download><Download size={17}/>Download Resume</a>
            </div>
          </div>
          <motion.div className="contact-panel">
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  key="success" role="status"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center h-full min-h-[400px] gap-4 text-center"
                >
                  <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                    <CheckCircle size={64} style={{ color: 'var(--accent-emerald)' }} />
                  </motion.div>
                  <h3 className="font-syne font-bold text-2xl" style={{ color: 'var(--text-primary)' }}>Message Sent!</h3>
                  <p style={{ color: 'var(--text-secondary)' }}>Thanks for reaching out. I&apos;ll get back to you soon.</p>
                </motion.div>
              ) : (
                <motion.form key="form" noValidate onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="field" htmlFor="Name">Name</label><input type="text" id="Name" autoComplete="name" placeholder="Your name" required aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} value={form.name}
                        onChange={(e) => {
                          setForm({ ...form, name: e.target.value });
                          if (errors.name) setErrors({ ...errors, name: undefined });
                        }}
                        className={`form-input ${errors.name ? 'error' : ''}`} />
                      {errors.name && <p id="name-error" role="alert" className="text-xs mt-1" style={{ color: 'var(--accent-rose)' }}>{errors.name}</p>}
                    </div>
                    <div>
                      <label className="field" htmlFor="Email">Email</label><input type="email" id="Email" autoComplete="email" placeholder="you@example.com" required aria-invalid={!!errors.email} aria-describedby={errors.email ? 'email-error' : undefined} value={form.email}
                        onChange={(e) => {
                          setForm({ ...form, email: e.target.value });
                          if (errors.email) setErrors({ ...errors, email: undefined });
                        }}
                        className={`form-input ${errors.email ? 'error' : ''}`} />
                      {errors.email && <p id="email-error" role="alert" className="text-xs mt-1" style={{ color: 'var(--accent-rose)' }}>{errors.email}</p>}
                    </div>
                  </div>

                  <label className="field">Subject<select className="form-input" value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})}>{SUBJECTS.map(s=><option key={s}>{s}</option>)}</select></label>

                  <div>
                    <label className="field" htmlFor="message">Message</label><textarea id="message" required aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-error' : undefined} value={form.message}
                      onChange={(e) => {
                          setForm({ ...form, message: e.target.value });
                          if (errors.message) setErrors({ ...errors, message: undefined });
                        }}
                      rows={4} placeholder="Tell me about your project or opportunity" className={`form-input resize-none ${errors.message ? 'error' : ''}`} />
                    {errors.message && <p id="message-error" role="alert" className="text-xs mt-1" style={{ color: 'var(--accent-rose)' }}>{errors.message}</p>}
                  </div>

                  <motion.button
                    type="submit"
                    disabled={status === 'loading'}
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-outfit font-semibold text-base relative overflow-hidden"
                    style={{ background: 'var(--grad-btn-primary)', color: 'var(--text-inverse)' }}
                    whileHover={{ scale: 1.01, boxShadow: 'var(--glow-btn)' }}
                    whileTap={{ scale: 0.99 }}
                  >
                    <div className="absolute inset-0 shimmer-bg opacity-0 hover:opacity-100 transition-opacity" />
                    {status === 'loading' ? (
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="w-5 h-5 border-2 border-t-transparent rounded-full"
                        style={{ borderColor: 'var(--text-inverse)', borderTopColor: 'transparent' }} />
                    ) : status === 'error' ? (
                      <><AlertCircle size={16} />Failed — Try Again</>
                    ) : (
                      <><Send size={16} />Send Message</>
                    )}
                  </motion.button>
                  {status === 'error' && <p role="alert" className="text-sm">
                    Your message wasn&apos;t sent. <a className="underline" href={`mailto:${PERSONAL.email}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(form.message)}`}>Open your email app</a> or try again.
                  </p>}
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

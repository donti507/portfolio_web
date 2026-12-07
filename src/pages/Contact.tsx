import { useState, type FormEvent } from 'react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { CopyButton } from '../components/ui';
import { EditorialHeader, EditorialPage } from '../components/ui/EditorialPage';
import { email } from '../components/Shell';
import { person } from '../data/site';

const service = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const available = Boolean(service && template && publicKey);
const topics = ['Research collaboration', 'Position or opportunity', 'Talk or interview', 'Other'];
const field = 'mt-1 block w-full rounded-md border border-line bg-card px-3 py-2 text-base';

function ContactForm() {
  const [state, setState] = useState<'ready' | 'sending' | 'sent' | 'error'>('ready');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'sending') return;
    const form = event.currentTarget;
    if (new FormData(form).get('website')) return;
    setState('sending');
    try {
      const { default: emailjs } = await import('@emailjs/browser');
      await emailjs.sendForm(service, template, form, { publicKey });
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  }
  return <form onSubmit={submit} className="space-y-4">
    <label className="block text-sm">Name<input className={field} name="from_name" autoComplete="name" required maxLength={100} /></label>
    <label className="block text-sm">Email<input className={field} name="from_email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label className="block text-sm"><span id="contact-topic-label">Topic</span>
      <select aria-labelledby="contact-topic-label" className={field} name="topic" defaultValue="" required>
      <option value="" disabled>Choose a topic</option>{topics.map(topic => <option key={topic}>{topic}</option>)}</select></label>
    <label className="block text-sm">Message<textarea className={field} name="message" rows={6} required maxLength={5000} /></label>
    <input type="hidden" name="to_email" value={person.email} />
    <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <button className="min-h-10 rounded-md bg-primary px-4 text-sm font-semibold text-on-primary disabled:opacity-75" disabled={state === 'sending'}>
      {state === 'sending' ? 'Sending…' : 'Send message'}
    </button>
    <p role="status" className="text-sm">{state === 'sent' ? 'Message sent.' : state === 'error' ? 'Message could not be sent. Please try again or email me.' : ''}</p>
  </form>;
}

export default function Contact() {
  return <EditorialPage>
    <EditorialHeader label="Contact" title="Get in touch">
      <p>I'm always happy to talk about research in NeuroAI, connectomics and reliable ML. Email is the fastest way to reach me.</p>
    </EditorialHeader>
    <div className="editorial-column-layout">
      <div>
        <section className="editorial-section" aria-labelledby="email-heading">
          <h2 id="email-heading">Email</h2>
          <p className="mb-4"><a className="editorial-contact-address" href={email}>{person.email}</a></p>
          <CopyButton value={person.email} text="Copy email" />
          <p className="mt-4 flex items-center gap-2 text-sm text-muted"><MapPin size={16} aria-hidden="true" />{person.location}</p>
        </section>
        {available && <Profiles />}
      </div>
      {available ? <section className="editorial-section" aria-labelledby="message-heading">
        <h2 id="message-heading">Send a message</h2>
        <ContactForm />
      </section> : <Profiles />}
    </div>
  </EditorialPage>;
}

function Profiles() {
  return <section className="editorial-section" aria-labelledby="profiles-heading">
    <h2 id="profiles-heading">Research profiles</h2>
    <ul className="editorial-contact-links">
      {([['GitHub', person.links.github], ['Google Scholar', person.links.scholar], ['LinkedIn', person.links.linkedin], ['arXiv', person.links.arxiv]] as const).map(([name, href]) =>
        <li key={name}><a href={href}>{name}<ArrowUpRight size={17} aria-hidden="true" /></a></li>)}
    </ul>
  </section>;
}

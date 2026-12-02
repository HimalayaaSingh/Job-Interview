import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/index.js';
export default function NotFound() {
  return <div className="mx-auto max-w-2xl py-16 text-left sm:py-24"><p className="text-xs font-semibold uppercase tracking-widest text-accent">404 · Page not found</p><h1 className="mt-3 font-serif text-5xl leading-tight">This page isn’t here.</h1><p className="mt-4 max-w-lg text-base leading-7 text-ink-secondary">The address may be incorrect, or the page may have moved.</p><Link to="/" className="mt-7 inline-block"><Button><ArrowLeft size={16} />Back to home</Button></Link></div>;
}

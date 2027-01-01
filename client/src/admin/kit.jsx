import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'motion/react';

export const PageHead = ({ title, sub, children }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><h1 className="text-2xl sm:text-3xl">{title}</h1>{sub && <p className="mt-1 text-slate-500">{sub}</p>}</div>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);

const TONES = { green: 'bg-emerald-50 text-emerald-700', amber: 'bg-amber-50 text-amber-700', blue: 'bg-sky-50 text-sky-700', grey: 'bg-slate-100 text-slate-600', violet: 'bg-[#eeebff] text-[#4a3bc4]', red: 'bg-rose-50 text-rose-700' };
export const Badge = ({ tone = 'grey', children }) => <span className={`s-badge ${TONES[tone]}`}><span className="size-1.5 rounded-full bg-current" />{children}</span>;

export function Confirm({ title, text, action = 'Delete', onCancel, onConfirm }) {
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onCancel]);
  return createPortal(
    <div className="studio !fixed inset-0 z-[70] grid place-items-center !bg-slate-900/50 p-4" role="alertdialog" aria-modal="true" aria-label={title}>
      <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="s-card w-full max-w-sm">
        <h2 className="text-lg">{title}</h2>
        <p className="mt-1 text-slate-500">{text}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button className="s-btn" autoFocus onClick={onCancel}>Cancel</button>
          <button className="s-btn s-danger" onClick={onConfirm}>{action}</button>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}

export const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
export const toLocalInput = (d) => (d ? new Date(new Date(d) - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
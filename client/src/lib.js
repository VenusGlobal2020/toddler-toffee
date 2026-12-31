import { useEffect, useState, useCallback } from 'react';
import confetti from 'canvas-confetti';
import { SITE_NAME, DEFAULT_KEYWORDS } from './seo-data';

const env = import.meta.env;
export const API = (env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export const SITE = (env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
export const YOUTUBE = env.VITE_YOUTUBE_URL || 'https://youtube.com/@toddlertoffee';
export const INSTAGRAM = env.VITE_INSTAGRAM_URL || '';
export const CONTACT = env.VITE_CONTACT_EMAIL || '';

export async function api(path, { method = 'GET', body, token, signal } = {}) {
  const isForm = body instanceof FormData;
  let res;
  try {
    res = await fetch(`${API}/api${path}`, {
      method,
      signal,
      headers: {
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error('Cannot reach the server. Check your internet and try again.');
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw Object.assign(new Error(data?.message || 'Request failed'), { status: res.status });
  return data;
}

export function useFetch(path, token) {
  const [state, setState] = useState({ loading: true });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    setState((s) => ({ data: s.path === path ? s.data : undefined, path, loading: true }));
    api(path, { token, signal: ctrl.signal })
      .then((data) => setState({ data, path, loading: false }))
      .catch((error) => error.name !== 'AbortError' && setState({ error, path, loading: false }));
    return () => ctrl.abort();
  }, [path, token, tick]);
  const reload = useCallback(() => setTick((n) => n + 1), []);
  return { ...state, reload };
}

const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

export function useSeo({ title, description, keywords, image, path, noindex } = {}) {
  useEffect(() => {
    if (!title) return;
    const url = SITE + (path ?? window.location.pathname);
    const img = image || `${SITE}/og-default.jpg`;
    document.title = title;
    setMeta('name', 'description', description || '');
    setMeta('name', 'keywords', keywords || DEFAULT_KEYWORDS);
    setMeta('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow,max-image-preview:large');
    for (const [k, v] of Object.entries({ title, description: description || '', url, image: img, site_name: SITE_NAME })) setMeta('property', `og:${k}`, v);
    for (const [k, v] of Object.entries({ card: 'summary_large_image', title, description: description || '', image: img })) setMeta('name', `twitter:${k}`, v);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) {
      link = Object.assign(document.createElement('link'), { rel: 'canonical' });
      document.head.appendChild(link);
    }
    link.href = url;
  }, [title, description, keywords, image, path, noindex]);
}

// Small synthesised sounds, so there are no audio files to load.
let ctx;
export const isMuted = () => { try { return localStorage.getItem('tt-muted') === '1'; } catch { return false; } };
export const setMuted = (v) => {
  try { localStorage.setItem('tt-muted', v ? '1' : '0'); } catch { /* private mode */ }
  if (v) window.speechSynthesis?.cancel();
};

export function tone(freq, duration = 0.18, type = 'sine', delay = 0) {
  if (isMuted()) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx ||= new AC();
  if (ctx.state === 'suspended') ctx.resume();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const at = ctx.currentTime + delay;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.18, at);
  g.gain.exponentialRampToValueAtTime(0.001, at + duration);
  o.connect(g).connect(ctx.destination);
  o.start(at);
  o.stop(at + duration);
}
export const sfx = {
  pop: () => tone(520, 0.09, 'triangle'),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, 0.16, 'triangle', i * 0.08)),
  oops: () => tone(180, 0.25, 'sine'),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 'triangle', i * 0.12)),
};

export function speak(text) {
  if (isMuted() || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.85;
  u.pitch = 1.2;
  u.lang = 'en-IN';
  window.speechSynthesis.speak(u);
}

export const celebrate = () => confetti({ particleCount: 140, spread: 90, origin: { y: 0.7 }, disableForReducedMotion: true });
export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

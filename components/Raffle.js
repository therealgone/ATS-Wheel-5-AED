'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { drawWheel } from './wheel';

const STORE_KEY = 'ats-wheel-2-winners';
const PRIZES = [
  { ta: 'முதல் பரிசு', en: '1st Prize', medal: '🥇' },
  { ta: 'இரண்டாம் பரிசு', en: '2nd Prize', medal: '🥈' },
  { ta: 'மூன்றாம் பரிசு', en: '3rd Prize', medal: '🥉' },
];

function randomIndex(n) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % n;
}

export default function Raffle({ formUrl }) {
  const canvasRef = useRef(null);
  const dialogRef = useRef(null);
  const logoRef = useRef(null);
  const rotation = useRef(0);

  const [entries, setEntries] = useState([]);
  const [status, setStatus] = useState('Loading…');
  const [winners, setWinners] = useState([]);   // [{ place, entry }]
  const [wheelEntries, setWheelEntries] = useState([]);
  const [spinning, setSpinning] = useState(false);
  const [shown, setShown] = useState(null);      // winner shown in the dialog
  const [loaded, setLoaded] = useState(false);

  // Winners survive a page refresh.
  useEffect(() => {
    try { setWinners(JSON.parse(localStorage.getItem(STORE_KEY)) || []); } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(STORE_KEY, JSON.stringify(winners));
  }, [winners, loaded]);

  const load = useCallback(async () => {
    setStatus('Loading…');
    try {
      const r = await fetch('/api/entries', { cache: 'no-store' });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error || r.statusText);
      setEntries(data.entries);
      const people = new Set(data.entries.map((e) => e.person)).size;
      setStatus(`${data.entries.length} paid entr${data.entries.length === 1 ? 'y' : 'ies'} · ${people} people · ${data.source}`);
    } catch (e) {
      setStatus(`Sheet not connected (${e.message})`);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Entries still in the draw: anyone who has won is out, with all their entries.
  // The wheel only changes while no winner is on screen.
  useEffect(() => {
    if (shown) return;
    const won = new Set(winners.map((w) => w.entry.person));
    setWheelEntries(entries.filter((e) => !won.has(e.person)));
  }, [entries, winners, shown]);

  const redraw = useCallback(() => {
    if (canvasRef.current) drawWheel(canvasRef.current, wheelEntries, logoRef.current);
  }, [wheelEntries]);

  useEffect(() => {
    redraw();
    document.fonts?.ready.then(redraw);
  }, [redraw]);

  useEffect(() => {
    const img = new Image();
    img.src = '/img/ats-logo.webp';
    img.onload = () => { logoRef.current = img; redraw(); };
  }, [redraw]);

  const done = winners.length >= PRIZES.length;
  // Draw order: 3rd prize first, then 2nd, then 1st.
  const nextPlace = PRIZES.length - winners.length;   // 3, 2, 1
  const nextPrize = PRIZES[nextPlace - 1];

  function spin() {
    if (spinning || done || !wheelEntries.length) return;
    setSpinning(true);

    const pool = wheelEntries;
    const i = randomIndex(pool.length);
    const segDeg = 360 / pool.length;
    const jitter = (Math.random() - 0.5) * segDeg * 0.7;
    const target = (((-(i + 0.5) * segDeg + jitter) % 360) + 360) % 360;
    const current = ((rotation.current % 360) + 360) % 360;
    rotation.current += 360 * 6 + ((target - current + 360) % 360);

    const cv = canvasRef.current;
    cv.style.transition = 'transform 5s cubic-bezier(0.17, 0.67, 0.12, 1)';
    cv.style.transform = `rotate(${rotation.current}deg)`;
    // Finish on transitionend, with a timer as backup (e.g. if the tab was in the background).
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      const win = { place: nextPlace, entry: pool[i] };
      setWinners((w) => [...w, win]);
      setShown(win);
      setSpinning(false);
      dialogRef.current?.showModal();
    };
    const timer = setTimeout(finish, 5400);
    cv.addEventListener('transitionend', finish, { once: true });
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function reset() {
    if (!confirm('Clear all 3 winners and start the draw again?\nஅனைத்து வெற்றியாளர்களையும் நீக்கவா?')) return;
    setWinners([]);
  }

  return (
    <>
      <header className="top">
        <img className="corner corner-left" src="/img/sheelu.webp" alt="Dr. Sheelu" />
        <div className="brand">
          <img className="emblem" src="/img/emblem-red.webp" alt="முப்பெரும் விழா – Muperum Vizha" />
          <h1>அதிர்ஷ்டக் குலுக்கல்</h1>
          <p className="tagline"><span>Lucky Draw</span><i></i><span>Top 3 Winners</span></p>
        </div>
        <img className="corner corner-right" src="/img/ats-logo.webp" alt="Ameeraga Tamil Sangam (ATS)" />
      </header>

      <div className="bar">
        <span>{status}</span>
        <button className="chip" onClick={load} disabled={spinning}>↻ Refresh</button>
        {formUrl && <a className="chip" href={formUrl} target="_blank" rel="noopener">Registration form ↗</a>}
        {winners.length > 0 && <button className="chip" onClick={reset} disabled={spinning}>Reset winners</button>}
      </div>

      <main className="draw">
        <div className="wheel-col">
          <div className="wheel-wrap">
            <svg className="pointer" viewBox="0 0 40 52" aria-hidden="true">
              <path d="M20 50 L4 12 A17 17 0 1 1 36 12 Z" fill="#f6c453" stroke="#4d070b" strokeWidth="3" />
              <circle cx="20" cy="17" r="6" fill="#4d070b" />
            </svg>
            <canvas ref={canvasRef} width="640" height="640" />
          </div>
          {done ? (
            <p className="finished">வாழ்த்துகள்! · All 3 winners drawn</p>
          ) : (
            <button className="spin" onClick={spin} disabled={spinning || !wheelEntries.length}>
              SPIN<small>{nextPrize.ta} · {nextPrize.en}</small>
            </button>
          )}
        </div>

        <ol className="podium">
          {PRIZES.map((p, n) => {
            const w = winners.find((x) => x.place === n + 1);
            return (
              <li key={p.en} className={`place place-${n + 1}${w ? ' won' : ''}`}>
                <span className="medal">{p.medal}</span>
                <div>
                  <p className="p-label">{p.ta}<small>{p.en}</small></p>
                  {w ? (
                    <>
                      <p className="p-name">{w.entry.name}</p>
                      <p className="p-meta">{w.entry.id}{w.entry.phone && ` · ${w.entry.phone}`}</p>
                    </>
                  ) : (
                    <p className="p-wait">காத்திருக்கிறது · Waiting</p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </main>

      <footer>
        <img className="festivals" src="/img/three-festivals-red.webp" alt="Pongal + Christmas + New Year" />
        <p className="slogan">ஒற்றுமையில் வளர்வோம்</p>
        <p className="event">Sunday, 20 December 2026 · New Dawn Private School, Muhaisnah 4, Dubai</p>
      </footer>

      <dialog ref={dialogRef} onClose={() => setShown(null)}>
        {shown && (
          <>
            <p className="w-medal">{PRIZES[shown.place - 1].medal}</p>
            <p className="w-kicker">{PRIZES[shown.place - 1].ta}</p>
            <p className="w-label">{PRIZES[shown.place - 1].en}</p>
            <h2 className="w-name">{shown.entry.name}</h2>
            <p className="w-meta">
              Entry {shown.entry.id}{shown.entry.phone && <> · Mobile {shown.entry.phone}</>}
            </p>
          </>
        )}
        <button className="spin small" onClick={closeDialog}>Close</button>
      </dialog>
    </>
  );
}

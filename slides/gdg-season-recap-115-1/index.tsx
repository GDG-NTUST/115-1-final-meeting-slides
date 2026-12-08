import { MorphElement, useIsActivePage, useSlidePageNumber } from '@open-slide/core';
import type { DesignSystem, Page, SlideMeta, SlideTransition } from '@open-slide/core';
import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
// 頭像：從社團 Canva「OUR TEAM」頁裁下來的（av-*.png，保留卡片的切角外框）
import zyzy from './assets/av-zyzy.png';
import jim from './assets/av-jim.png';
import lime from './assets/av-lime.png';
import andy from './assets/av-andy.png';
import lin from './assets/av-lin.png';
import tianfeng from './assets/av-tianfeng.png';
import ryan from './assets/av-ryan.png';
import momo from './assets/momo.jpg';
import fred from './assets/av-fred.png';
import ruth from './assets/av-ruth.png';
import william from './assets/av-william.png';
import shawn from './assets/Shawn.jpg';
import manpara from './assets/av-manpara.png';
import amy from './assets/av-amy.png';
import yuri from './assets/av-yuri.png';
import xinge from './assets/av-xinge.png';
import bing from './assets/av-bing.png';
import mDocker from './assets/m-docker.png';
import mGeneral from './assets/m-general.png';
import mAi from './assets/m-ai.png';
import mWeb from './assets/m-web.png';
import mGame from './assets/m-game.png';
import mDb from './assets/m-db.png';
import mReverse from './assets/m-reverse.png';
import mPet from './assets/m-pet.png';

// ======================================================================
// ⚙️ 設定：填好這三樣，QR code 頁和即時回饋頁就會接上真的表單
// ======================================================================
/** 回饋表單的填寫網址（https://forms.gle/... 或 docs.google.com/forms/.../viewform） */
const FORM_URL = 'https://gdg-ntust.org/1151-fee664ck';
/** 回應試算表 →「檔案 > 共用 > 發布到網路」→ 選回應工作表、格式選 CSV → 貼上產生的網址 */
// 網址放在同資料夾的 results.local.ts（export default '網址'），這個檔不會被 push 上 GitHub；沒有這個檔就顯示 DEMO 資料
// @ts-ignore -- Vite glob import
const LOCAL_RESULTS = import.meta.glob('./results.local.ts', { eager: true, import: 'default' }) as Record<string, string>;
const RESULTS_CSV_URL: string = Object.values(LOCAL_RESULTS)[0] ?? '';
/** 表單題目標題裡的關鍵字（只要題目標題「包含」這幾個字就會對上） */
const COL = {
  attended: '參加過哪些社課',
  events: '還參加過哪些活動',
  course: '收穫最多的兩堂課',
  hard: '跟不上',
  score: '整體而言',
  lecturer: '最喜歡的講師',
  /** 兩題都叫「趁這個機會，你想對他說點什麼嗎？」：第一題是給講師，第二題自動加上 #2 */
  lecturerMsg: '說點什麼嗎？',
  ta: '最喜歡的助教',
  taMsg: '說點什麼嗎？#2',
  pace: '教學節奏',
  topic: '想聽的主題',
  company: '想去的企業',
  wish: '建議與許願',
  /** 抽獎用的欄位（Email 會打碼後才顯示） */
  name: 'Email',
};
/** 滿意度量表的最高分 */
const SCORE_MAX = 10;
/** 即時回饋頁多久重新抓一次資料（毫秒） */
const POLL_MS = 10000;

export const meta: SlideMeta = { title: 'Season Recap 115-1', createdAt: "2026-12-08T10:22:15.355Z" };

export const design: DesignSystem = {
  palette: { bg: '#0B0E14', text: '#EEF1F6', accent: '#6EA6FF' },
  fonts: {
    display: '"Space Grotesk", "Noto Sans TC", "Microsoft JhengHei", sans-serif',
    body: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif',
  },
  typeScale: { hero: 150, body: 32 },
  radius: 28,
};

// ---------- GDG palette & tokens ----------
const BLUE = '#6EA6FF';
const RED = '#FF7A6E';
const YELLOW = '#FFC83D';
const GREEN = '#3DD68C';
const CREAM = '#F3F1EA';
const MUTED = '#8A96AA';
const SOFT = '#AEB9CA';
const CARD = '#121722';
const CARD2 = '#161C28';
const EDGE = '#232B3A';
const EDGE2 = '#2A3345';
const MONO = '"JetBrains Mono", ui-monospace, Consolas, monospace';
const NUM = '"Space Grotesk", "JetBrains Mono", sans-serif';
const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const PAD = 128;

// ---------- fonts + keyframes ----------
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;700;900&family=JetBrains+Mono:wght@500;700&family=Space+Grotesk:wght@500;700&display=swap';
const FONT_LINK_ID = 'osd-webfont-season-recap';
const STYLE_ID = 'osd-styles-season-recap';
const css = `
@keyframes sr-rise { from { opacity: 0; transform: translateY(48px); } to { opacity: 1; transform: translateY(0); } }
@keyframes sr-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes sr-pop { from { opacity: 0; transform: scale(0.6); } to { opacity: 1; transform: scale(1); } }
@keyframes sr-slidel { from { opacity: 0; transform: translateX(-120px); } to { opacity: 1; transform: translateX(0); } }
@keyframes sr-slider { from { opacity: 0; transform: translateX(120px); } to { opacity: 1; transform: translateX(0); } }
@keyframes sr-spin { from { opacity: 0; transform: rotate(-40deg) scale(0.5); } to { opacity: 1; transform: rotate(0deg) scale(1); } }
@keyframes sr-fill { from { transform: translateX(-1076px); } to { transform: translateX(0); } }
@keyframes sr-bob { from { transform: translateY(0); } to { transform: translateY(-36px); } }
@keyframes sr-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
@keyframes sr-float { from { transform: translateY(0) rotate(-2deg); } to { transform: translateY(-18px) rotate(2deg); } }
@keyframes sr-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
@keyframes sr-drift { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes sr-stamp { 0% { opacity: 0; transform: scale(2.6) rotate(-18deg); } 70% { opacity: 1; transform: scale(0.92) rotate(-12deg); } 100% { opacity: 1; transform: scale(1) rotate(-12deg); } }
@keyframes sr-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes sr-glow { 0%, 100% { box-shadow: 0 0 0 0 rgba(110,166,255,0); } 50% { box-shadow: 0 0 60px 4px rgba(110,166,255,0.35); } }
`;
if (typeof document !== 'undefined') {
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== FONT_HREF) link.href = FONT_HREF;
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== css) style.textContent = css;
}

// ---------- motion helpers (static when the page isn't the live one) ----------
type Anim = 'rise' | 'fade' | 'pop' | 'slidel' | 'slider' | 'spin';
const DUR: Record<Anim, number> = { rise: 800, fade: 900, pop: 700, slidel: 800, slider: 800, spin: 1000 };
const mo = (on: boolean, kind: Anim, i: number, base = 0): CSSProperties =>
  on ? { animation: `sr-${kind} ${DUR[kind]}ms ${kind === 'fade' ? 'ease-out' : EASE} ${base + i * 110}ms both` } : {};

// ---------- background ----------
const Backdrop = ({
  c1 = BLUE,
  c2 = GREEN,
  x1 = 1800,
  y1 = 100,
  x2 = 0,
  y2 = 1080,
  o1 = 0.32,
  o2 = 0.2,
}: {
  c1?: string;
  c2?: string;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  o1?: number;
  o2?: number;
}) => {
  const id = useId().replace(/:/g, '');
  return (
    <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0 }}>
      <defs>
        <pattern id={`${id}g`} width="80" height="80" patternUnits="userSpaceOnUse">
          <path d="M80 0H0V80" fill="none" stroke="#161D2A" strokeWidth="1.5" />
        </pattern>
        <radialGradient id={`${id}a`}>
          <stop offset="0" stopColor={c1} stopOpacity={o1} />
          <stop offset="1" stopColor={c1} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}b`}>
          <stop offset="0" stopColor={c2} stopOpacity={o2} />
          <stop offset="1" stopColor={c2} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1920" height="1080" fill="#0B0E14" />
      <rect width="1920" height="1080" fill={`url(#${id}g)`} />
      <circle cx={x1} cy={y1} r="760" fill={`url(#${id}a)`} />
      <circle cx={x2} cy={y2} r="700" fill={`url(#${id}b)`} />
    </svg>
  );
};

const Footer = ({ text = 'GDG ON CAMPUS NTUST · 期末社員大會' }: { text?: string }) => {
  const { current } = useSlidePageNumber();
  return (
    <div
      style={{
        position: 'absolute',
        left: PAD,
        right: PAD,
        bottom: 56,
        display: 'flex',
        justifyContent: 'space-between',
        fontFamily: MONO,
        fontSize: 24,
        letterSpacing: 2,
        color: '#5E6A7E',
      }}
    >
      <span>{text}</span>
      <span>{String(current).padStart(2, '0')}</span>
    </div>
  );
};

const Stage = ({ children, bg, footer = true }: { children: ReactNode; bg?: ReactNode; footer?: boolean }) => (
  <div
    style={{
      width: '100%',
      height: '100%',
      position: 'relative',
      overflow: 'hidden',
      background: 'var(--osd-bg)',
      color: 'var(--osd-text)',
      fontFamily: 'var(--osd-font-body)',
    }}
  >
    {bg ?? <Backdrop />}
    <div style={{ position: 'absolute', inset: 0, padding: PAD }}>{children}</div>
    {footer && <Footer />}
  </div>
);

const GdgBar = ({ width = 240 }: { width?: number }) => (
  <div style={{ display: 'flex', gap: 8, width }}>
    <div style={{ flex: 1, height: 6, borderRadius: 3, background: BLUE }} />
    <div style={{ flex: 1, height: 6, borderRadius: 3, background: RED }} />
    <div style={{ flex: 1, height: 6, borderRadius: 3, background: YELLOW }} />
    <div style={{ flex: 1, height: 6, borderRadius: 3, background: GREEN }} />
  </div>
);

// ---------- canvas effects ----------
const COLORS4 = ['#5B9BFF', '#FF6B5E', '#FFC83D', '#3DD68C'];

/** Floating particle network. Animates only on the live page; static frame elsewhere. */
const Particles = ({ count = 130 }: { count?: number }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useIsActivePage();
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const x = c.getContext('2d');
    if (!x) return;
    const W = 1920;
    const H = 1080;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const P = Array.from({ length: count }, (_, i) => {
      const a = rnd() * 6.283;
      const v = 0.25 + rnd() * 0.5;
      return { x: rnd() * W, y: rnd() * H, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.4 + rnd() * 2.8, c: COLORS4[i % 4] };
    });
    const draw = () => {
      x.clearRect(0, 0, W, H);
      const L = 150;
      x.lineWidth = 1;
      for (let i = 0; i < P.length; i++) {
        for (let j = i + 1; j < P.length; j++) {
          const dx = P[i].x - P[j].x;
          const dy = P[i].y - P[j].y;
          const d = dx * dx + dy * dy;
          if (d < L * L) {
            x.strokeStyle = `rgba(140,175,235,${(0.22 * (1 - Math.sqrt(d) / L)).toFixed(3)})`;
            x.beginPath();
            x.moveTo(P[i].x, P[i].y);
            x.lineTo(P[j].x, P[j].y);
            x.stroke();
          }
        }
      }
      for (const p of P) {
        x.globalAlpha = 0.9;
        x.fillStyle = p.c;
        x.beginPath();
        x.arc(p.x, p.y, p.r, 0, 6.283);
        x.fill();
      }
      x.globalAlpha = 1;
    };
    if (!live) {
      draw();
      return;
    }
    let raf = 0;
    const tick = () => {
      for (const p of P) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live, count]);
  return <canvas ref={ref} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }} />;
};

/** Confetti burst from both bottom corners, then a gentle fall. Live page only. */
const Confetti = () => {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useIsActivePage();
  useEffect(() => {
    const c = ref.current;
    if (!c || !live) return;
    const x = c.getContext('2d');
    if (!x) return;
    const W = 1920;
    const H = 1080;
    const C = [...COLORS4, CREAM];
    const mk = (burst: boolean) => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const sp = 14 + Math.random() * 16;
      const left = Math.random() < 0.5;
      return {
        x: burst ? (left ? 0.12 : 0.88) * W : Math.random() * W,
        y: burst ? H + 20 : -40 - Math.random() * 400,
        vx: burst ? Math.cos(a) * sp * (left ? 1 : -1) * 0.6 : (Math.random() - 0.5) * 2,
        vy: burst ? Math.sin(a) * sp * 1.6 : 2 + Math.random() * 2,
        r: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 0.2,
        w: 12 + Math.random() * 12,
        h: 7 + Math.random() * 7,
        c: C[Math.floor(Math.random() * C.length)],
      };
    };
    const P = Array.from({ length: 180 }, () => mk(true));
    let raf = 0;
    const tick = () => {
      x.clearRect(0, 0, W, H);
      for (const p of P) {
        p.vy = Math.min(p.vy + 0.35, 5);
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        if (p.y > H + 60) Object.assign(p, mk(false));
        x.save();
        x.translate(p.x, p.y);
        x.rotate(p.r);
        x.fillStyle = p.c;
        x.globalAlpha = 0.9;
        x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.3)));
        x.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      x.clearRect(0, 0, W, H);
    };
  }, [live]);
  return <canvas ref={ref} width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, pointerEvents: 'none' }} />;
};

// ---------- shared small pieces ----------
const Eyebrow = ({ children, color = BLUE, style }: { children: ReactNode; color?: string; style?: CSSProperties }) => (
  <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, fontWeight: 700, letterSpacing: 4, color, ...style }}>{children}</p>
);

const Chip = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <p
    style={{
      margin: 0,
      fontSize: 24,
      color: '#DCE3EE',
      background: CARD2,
      border: `2px solid ${EDGE2}`,
      padding: '10px 24px',
      borderRadius: 999,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </p>
);

const Card = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
  <div
    style={{
      background: CARD,
      border: `2px solid ${EDGE}`,
      borderRadius: 28,
      padding: 36,
      boxSizing: 'border-box',
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      ...style,
    }}
  >
    {children}
  </div>
);

// ======================================================================
// 1. Opening
// ======================================================================
const TYPED = 'SEASON 115-1';
const TYPE_MS = 70;

const Typewriter = ({ animate }: { animate: boolean }) => {
  const [n, setN] = useState(animate ? 0 : TYPED.length);
  useEffect(() => {
    if (!animate) {
      setN(TYPED.length);
      return;
    }
    setN(0);
    const id = window.setInterval(() => {
      setN((v) => {
        if (v >= TYPED.length) {
          window.clearInterval(id);
          return v;
        }
        return v + 1;
      });
    }, TYPE_MS);
    return () => window.clearInterval(id);
  }, [animate]);
  return (
    <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 56, letterSpacing: '0.12em', color: BLUE, whiteSpace: 'pre' }}>
      {TYPED.slice(0, n)}
      <span
        style={{
          display: 'inline-block',
          width: 30,
          height: 56,
          marginLeft: 6,
          verticalAlign: '-8px',
          background: BLUE,
          animation: 'sr-blink 1s steps(1) infinite',
        }}
      />
      <span style={{ opacity: 0 }}>{TYPED.slice(n)}</span>
    </div>
  );
};

const Opening: Page = () => {
  const on = useIsActivePage();
  const after = TYPED.length * TYPE_MS + 120;
  return (
    <Stage
      footer={false}
      bg={
        <>
          <Backdrop c1={BLUE} c2={GREEN} x1={1460} y1={540} x2={200} y2={1000} o1={0.45} o2={0.25} />
          <Particles />
        </>
      }
    >
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Typewriter animate={on} />
        <h1
          style={{
            margin: '48px 0 0',
            fontFamily: 'var(--osd-font-body)',
            fontWeight: 900,
            fontSize: 'var(--osd-size-hero)',
            lineHeight: 1.15,
          }}
        >
          <span style={{ display: 'block', ...mo(on, 'rise', 0, after) }}>這學期，</span>
          <span style={{ display: 'block', ...mo(on, 'rise', 1, after) }}>我們一起做了這些事</span>
        </h1>
      </div>
      <div
        style={{
          position: 'absolute',
          left: PAD,
          right: PAD,
          bottom: 100,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          ...mo(on, 'fade', 3, after),
        }}
      >
        <GdgBar />
        <div style={{ fontFamily: MONO, fontSize: 26, color: MUTED, letterSpacing: '0.08em' }}>
          GDG on Campus NTUST · 115-1 期末社員大會
        </div>
      </div>
    </Stage>
  );
};

// ======================================================================
// 2. Numbers
// ======================================================================
const CountUp = ({ value, animate, delay = 0 }: { value: number | null; animate: boolean; delay?: number }) => {
  const [shown, setShown] = useState(animate ? 0 : value ?? 0);
  useEffect(() => {
    if (value === null) return;
    if (!animate) {
      setShown(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, Math.max(0, (t - start - delay) / 1200));
      setShown(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    setShown(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, animate, delay]);
  if (value === null)
    return <span style={{ color: MUTED, fontFamily: 'var(--osd-font-body)', fontWeight: 700, fontSize: '0.6em' }}>[待填]</span>;
  return <>{shown.toLocaleString('en-US')}</>;
};

const StatRow = ({
  value,
  unit,
  label,
  color,
  on,
  i,
}: {
  value: number | null;
  unit: string;
  label: string;
  color: string;
  on: boolean;
  i: number;
}) => (
  <div style={{ borderTop: `2px solid ${EDGE}`, paddingTop: 28, ...mo(on, 'slider', i) }}>
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
      <span style={{ fontFamily: NUM, fontWeight: 700, fontSize: 112, lineHeight: 1, color, fontVariantNumeric: 'tabular-nums' }}>
        <CountUp value={value} animate={on} delay={i * 110} />
      </span>
      <span style={{ fontSize: 36, fontWeight: 700, color }}>{unit}</span>
    </div>
    <div style={{ marginTop: 14, fontSize: 32, color: MUTED }}>{label}</div>
  </div>
);

const Numbers: Page = () => {
  const on = useIsActivePage();
  return (
    <Stage bg={<Backdrop c1={BLUE} c2={YELLOW} x1={420} y1={620} x2={1700} y2={1000} o1={0.4} o2={0.18} />}>
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 120 }}>
        <div style={{ width: 760 }}>
          <Eyebrow style={mo(on, 'rise', 0)}>THIS SEASON</Eyebrow>
          <div
            style={{
              fontFamily: NUM,
              fontWeight: 700,
              fontSize: 520,
              lineHeight: 0.9,
              letterSpacing: '-0.04em',
              color: BLUE,
              marginTop: 24,
              ...mo(on, 'pop', 1),
            }}
          >
            <CountUp value={9} animate={on} delay={100} />
          </div>
          <div style={{ fontWeight: 900, fontSize: 120, lineHeight: 1.1, marginTop: 16, ...mo(on, 'rise', 2) }}>堂社課</div>
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 56 }}>
          <StatRow value={null} unit="人次" label="總參與人次" color={RED} on={on} i={3} />
          <StatRow value={null} unit="小時" label="總社課時數" color={YELLOW} on={on} i={4} />
          <StatRow value={null} unit="杯" label="[待填：好玩的數字，例如喝掉幾杯飲料]" color={GREEN} on={on} i={5} />
        </div>
      </div>
    </Stage>
  );
};

// ======================================================================
// 3. Season grid
// ======================================================================
const AVA_TILE: CSSProperties = { width: 110, height: 110, borderRadius: 0, objectFit: 'contain', flex: 'none', display: 'block' };

const EpTile = ({
  n,
  title,
  ava,
  who,
  color,
  on,
  morphId,
}: {
  n: number;
  title: string;
  ava: string;
  who: string;
  color: string;
  on: boolean;
  morphId?: string;
}) => {
  const img = <img src={ava} alt={who} style={AVA_TILE} />;
  return (
    <div
      style={{
        background: CARD,
        border: `2px solid ${EDGE}`,
        borderLeft: `8px solid ${color}`,
        borderRadius: 24,
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        ...mo(on, 'rise', n + 1),
      }}
    >
      {morphId ? <MorphElement id={morphId}>{img}</MorphElement> : img}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, fontWeight: 700, color }}>EP.0{n}</p>
        <p style={{ margin: 0, fontSize: 28, fontWeight: 700, lineHeight: 1.35 }}>{title}</p>
      </div>
    </div>
  );
};

const SeasonGrid: Page = () => {
  const on = useIsActivePage();
  return (
    <Stage bg={<Backdrop c1={BLUE} c2={YELLOW} x1={960} y1={0} x2={960} y2={1080} o1={0.32} o2={0.18} />}>
      <Eyebrow style={mo(on, 'rise', 0)}>THIS SEASON · 9 EPISODES</Eyebrow>
      <h2
        style={{
          margin: '20px 0 0',
          fontFamily: 'var(--osd-font-body)',
          fontSize: 72,
          fontWeight: 900,
          lineHeight: 1.15,
          ...mo(on, 'rise', 1),
        }}
      >
        這學期，我們一起走過
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 24, marginTop: 48 }}>
        <EpTile n={1} title="用 Docker 踏入開發世界" ava={zyzy} who="柯梓菱" color={BLUE} on={on} morphId="ava-01" />
        <EpTile n={2} title="Git 入門工作坊" ava={jim} who="秦翊竣" color={RED} on={on} />
        <EpTile n={3} title="釋放 AI 沉睡的 90% 力量——AI 協作指南" ava={lime} who="吳玥儒" color={YELLOW} on={on} />
        <EpTile n={4} title="Cloudflare 架設個人網頁" ava={andy} who="許張景安" color={GREEN} on={on} />
        <EpTile n={5} title="集合！Vibe 出你的自走棋大隊" ava={zyzy} who="柯梓菱" color={BLUE} on={on} />
        <EpTile n={6} title="關聯式資料庫" ava={lin} who="林天佑" color={RED} on={on} />
        <EpTile n={7} title="逆向工程入門與快速 AI 生成網頁" ava={tianfeng} who="歐威霆" color={YELLOW} on={on} />
        <EpTile n={8} title="網頁？桌寵！" ava={ryan} who="崔恩奇" color={GREEN} on={on} />
        <EpTile n={9} title="LeetCode 大賽 第三屆" ava={momo} who="全體幹部" color={BLUE} on={on} />
      </div>
    </Stage>
  );
};

/** Course mascot sticker: pops in, then floats gently. */
const Mascot = ({ src, on, right, top, height, delay = 5 }: { src: string; on: boolean; right: number; top: number; height: number; delay?: number }) => (
  <div style={{ position: 'absolute', right, top, height, ...mo(on, 'pop', delay) }}>
    <img
      src={src}
      alt="課程吉祥物"
      style={{
        height,
        display: 'block',
        filter: 'drop-shadow(0 0 2px #EAF4FF) drop-shadow(0 18px 40px rgba(0,0,0,0.55))',
        animation: 'sr-float 2.4s cubic-bezier(0.45,0,0.55,1) infinite alternate',
      }}
    />
  </div>
);

// ======================================================================
// Episode shell
// ======================================================================
const AVA_BIG: CSSProperties = { width: 280, height: 280, borderRadius: 0, objectFit: 'contain', display: 'block' };

const Episode = ({
  n,
  color,
  title,
  sub,
  ava,
  who,
  nick,
  morphId,
  mascot,
  children,
}: {
  n: number;
  color: string;
  title: string;
  sub: string;
  ava: string;
  who: string;
  nick: string;
  morphId?: string;
  mascot?: string;
  children: (on: boolean) => ReactNode;
}) => {
  const on = useIsActivePage();
  const img = <img src={ava} alt={who} style={AVA_BIG} />;
  return (
    <Stage bg={<Backdrop c1={color} c2={EDGE2} o1={0.32} o2={0.2} />}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20, ...mo(on, 'rise', 0) }}>
        <p
          style={{
            margin: 0,
            fontFamily: MONO,
            fontSize: 24,
            fontWeight: 700,
            color: '#0B0E14',
            background: color,
            padding: '6px 18px',
            borderRadius: 12,
          }}
        >
          EP.0{n}
        </p>
        <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: '#7C889B' }}>SEASON RECAP · {n} / 9</p>
      </div>
      <p
        style={{
          margin: '20px 0 0',
          fontFamily: 'var(--osd-font-display)',
          fontSize: 64,
          fontWeight: 900,
          lineHeight: 1.15,
          ...mo(on, 'rise', 1),
        }}
      >
        {title}
      </p>
      <p style={{ margin: '12px 0 0', fontSize: 32, color: SOFT, lineHeight: 1.5, ...mo(on, 'rise', 2) }}>{sub}</p>
      <div style={{ display: 'flex', gap: 48, marginTop: 36 }}>
        <div
          style={{
            width: 420,
            height: 540,
            boxSizing: 'border-box',
            background: CARD,
            border: `2px solid ${EDGE}`,
            borderRadius: 28,
            padding: 32,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            flex: 'none',
            ...mo(on, 'slidel', 3),
          }}
        >
          {morphId ? <MorphElement id={morphId}>{img}</MorphElement> : img}
          <p style={{ margin: '14px 0 0', fontSize: 44, fontWeight: 900, lineHeight: 1.3 }}>{who}</p>
          <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, color: '#7C889B' }}>{nick}</p>
        </div>
        <div style={{ position: 'relative', width: 1196, height: 540, flex: 'none' }}>{children(on)}</div>
      </div>
      {mascot && <Mascot src={mascot} on={on} right={110} top={36} height={300} />}
    </Stage>
  );
};

const Abs = ({ children, style }: { children: ReactNode; style: CSSProperties }) => (
  <div style={{ position: 'absolute', ...style }}>{children}</div>
);

// ---------- EP01 visual: live terminal ----------
type TermLine = [0 | 1 | 2, string, string?];
const TERM: TermLine[] = [
  [1, 'docker run -it ubuntu bash'],
  [0, "Unable to find image 'ubuntu:latest' locally", MUTED],
  [0, 'latest: Pulling from library/ubuntu', MUTED],
  [0, 'Status: Downloaded newer image for ubuntu:latest', YELLOW],
  [2, 'echo "成功逃離 GUI！"'],
  [0, '成功逃離 GUI！', BLUE],
  [2, 'ls /'],
  [0, 'bin  boot  dev  etc  home  root  usr  var', MUTED],
];
const PROMPT = (k: 1 | 2) => (k === 1 ? '$ ' : 'root@gdg:/# ');

const Terminal = ({ on }: { on: boolean }) => {
  // progress = [line index, chars typed on that line]
  const [prog, setProg] = useState<[number, number]>(on ? [0, 0] : [TERM.length, 0]);
  useEffect(() => {
    if (!on) {
      setProg([TERM.length, 0]);
      return;
    }
    let alive = true;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      while (alive) {
        setProg([0, 0]);
        await wait(700);
        for (let i = 0; i < TERM.length && alive; i++) {
          const [k, s] = TERM[i];
          if (k) {
            for (let c = 1; c <= s.length && alive; c++) {
              setProg([i, c]);
              await wait(60);
            }
            await wait(420);
          } else await wait(320);
          setProg([i + 1, 0]);
        }
        await wait(4500);
      }
    })();
    return () => {
      alive = false;
    };
  }, [on]);
  const [li, ch] = prog;
  const rows: ReactNode[] = [];
  for (let i = 0; i < Math.min(li + 1, TERM.length); i++) {
    const [k, s, col] = TERM[i];
    const typing = i === li;
    if (typing && !k) break;
    const text = typing ? s.slice(0, ch) : s;
    rows.push(
      <div key={i} style={{ color: col ?? '#C9D4E5', whiteSpace: 'pre' }}>
        {k ? <span style={{ color: GREEN }}>{PROMPT(k)}</span> : null}
        {text}
        {typing && <span style={{ display: 'inline-block', width: 14, height: 30, background: BLUE, verticalAlign: '-5px' }} />}
      </div>,
    );
  }
  if (li >= TERM.length || (li < TERM.length && !TERM[li][0]))
    rows.push(
      <span
        key="cur"
        style={{ display: 'inline-block', width: 14, height: 30, background: BLUE, verticalAlign: '-5px', animation: 'sr-blink 1s steps(1) infinite' }}
      />,
    );
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        borderRadius: 24,
        background: '#0F141E',
        border: `2px solid ${EDGE2}`,
        overflow: 'hidden',
        fontFamily: MONO,
        fontSize: 28,
        lineHeight: 1.6,
        ...mo(on, 'pop', 3),
      }}
    >
      <div style={{ height: 56, background: CARD2, display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', color: '#7C889B', fontSize: 24 }}>
        <span style={{ width: 18, height: 18, borderRadius: 9, background: '#FF6B5E' }} />
        <span style={{ width: 18, height: 18, borderRadius: 9, background: YELLOW }} />
        <span style={{ width: 18, height: 18, borderRadius: 9, background: GREEN }} />
        <span style={{ marginLeft: 16 }}>zyzy@gdg-ntust: ~</span>
      </div>
      <div style={{ padding: '22px 32px' }}>{rows}</div>
    </div>
  );
};

const Ep01: Page = () => (
  <Episode
    n={1}
    color={BLUE}
    title="用 Docker 踏入開發世界"
    sub="手把手逃離 GUI，學會用終端機操控電腦——在咖啡廳被當成駭客的那種。"
    ava={zyzy}
    who="柯梓菱"
    nick="zyzy · 主課程"
    mascot={mDocker}
    morphId="ava-01"
  >
    {(on) => <Terminal on={on} />}
  </Episode>
);

// ---------- EP02 visual: git graph ----------
const GitChip = ({ x, label, on, i }: { x: number; label: string; on: boolean; i: number }) => (
  <Abs style={{ left: x, top: 0, width: 132, ...mo(on, 'rise', i) }}>
    <p
      style={{
        margin: 0,
        fontFamily: MONO,
        fontSize: 24,
        fontWeight: 700,
        textAlign: 'center',
        color: '#DCE3EE',
        background: CARD2,
        border: `2px solid ${EDGE2}`,
        borderRadius: 999,
        padding: '8px 0',
      }}
    >
      {label}
    </p>
  </Abs>
);

const Lbl = ({ x, y, w, color, children, on, i }: { x: number; y: number; w: number; color: string; children: ReactNode; on: boolean; i: number }) => (
  <Abs style={{ left: x, top: y, width: w, fontFamily: MONO, fontSize: 24, fontWeight: 700, color, ...mo(on, 'fade', i) }}>{children}</Abs>
);

const GitGraph = ({ on }: { on: boolean }) => {
  const A = 'M200 300 C260 300 260 180 320 180 L680 180 C740 180 740 300 800 300';
  const Arel = 'M0 0 C60 0 60 -120 120 -120 L480 -120 C540 -120 540 0 600 0';
  const Bp = 'M420 300 C480 300 480 420 540 420 L880 420 C940 420 940 300 1000 300';
  const Brel = 'M0 0 C60 0 60 120 120 120 L460 120 C520 120 520 0 580 0';
  const node = (cx: number, cy: number, c: string, r = 16) => (
    <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#0B0E14" stroke={c} strokeWidth="6" />
  );
  return (
    <>
      <svg width="1196" height="540" viewBox="0 0 1196 540" style={{ position: 'absolute', left: 0, top: 0, ...mo(on, 'fade', 2) }}>
        <path d="M60 300 H1150" stroke={BLUE} strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d={A} stroke={RED} strokeWidth="6" fill="none" />
        <path d={Bp} stroke={GREEN} strokeWidth="6" fill="none" />
        {[80, 200, 420, 800, 1000, 1120].map((x) => node(x, 300, BLUE))}
        {[380, 520, 640].map((x) => node(x, 180, RED, 14))}
        {[600, 760].map((x) => node(x, 420, GREEN, 14))}
        <circle cx="200" cy="300" r="10" fill={RED}>
          <animateMotion path={Arel} dur="3.6s" begin="0s" repeatCount="indefinite" />
        </circle>
        <circle cx="420" cy="300" r="10" fill={GREEN}>
          <animateMotion path={Brel} dur="3.6s" begin="1.2s" repeatCount="indefinite" />
        </circle>
      </svg>
      <GitChip x={0} label="fork" on={on} i={3} />
      <GitChip x={150} label="clone" on={on} i={4} />
      <GitChip x={300} label="branch" on={on} i={5} />
      <GitChip x={450} label="add" on={on} i={6} />
      <GitChip x={600} label="commit" on={on} i={7} />
      <GitChip x={750} label="push" on={on} i={8} />
      <GitChip x={900} label="PR" on={on} i={9} />
      <GitChip x={1050} label="merge" on={on} i={10} />
      <Lbl x={40} y={330} w={200} color={BLUE} on={on} i={4}>main</Lbl>
      <Lbl x={330} y={120} w={260} color={RED} on={on} i={5}>feat/zyzy</Lbl>
      <Lbl x={560} y={444} w={260} color={GREEN} on={on} i={6}>feat/jim</Lbl>
      <Lbl x={860} y={236} w={330} color={MUTED} on={on} i={7}>Pull Request → merge</Lbl>
    </>
  );
};

const Ep02: Page = () => (
  <Episode
    n={2}
    color={RED}
    title="Git 入門工作坊"
    sub="不用再「報告_final_真的final.pptx」——一個原始檔、完整紀錄、一起協作。"
    ava={jim}
    who="秦翊竣"
    nick="Jim · 專案組小聚"
  >
    {(on) => <GitGraph on={on} />}
  </Episode>
);

// ---------- EP03 visual: 90% ----------
const LevelCard = ({ t, d, on, i }: { t: string; d: string; on: boolean; i: number }) => (
  <Card style={{ flex: 1, padding: '24px 28px', ...mo(on, 'rise', i) }}>
    <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, fontWeight: 700, color: YELLOW }}>{t}</p>
    <p style={{ margin: 0, fontSize: 24, color: '#9AA5B8' }}>{d}</p>
  </Card>
);

const AiPower = ({ on }: { on: boolean }) => (
  <>
    <Abs style={{ left: 0, top: 0, width: 540, fontFamily: NUM, fontSize: 200, fontWeight: 700, lineHeight: 1, color: YELLOW, ...mo(on, 'pop', 3) }}>
      90%
    </Abs>
    <Abs style={{ left: 560, top: 40, width: 620, fontSize: 32, color: '#DCE3EE', lineHeight: 1.5, ...mo(on, 'rise', 4) }}>
      大部分人只用到 AI 的一小部分。
      <br />
      剩下的力量，等你喚醒。
    </Abs>
    <Abs style={{ left: 0, top: 240, width: 1196, height: 48, borderRadius: 24, background: '#1A2130', overflow: 'hidden' }}>
      <div
        style={{
          width: 1196,
          height: 48,
          borderRadius: 24,
          background: `linear-gradient(90deg, ${YELLOW}, ${RED})`,
          ...(on ? { animation: 'sr-fill 2.2s cubic-bezier(0.3,0.7,0.2,1) 0.6s both' } : {}),
        }}
      />
    </Abs>
    <Lbl x={0} y={300} w={300} color={MUTED} on={on} i={5}>10% 會用</Lbl>
    <Abs style={{ left: 896, top: 300, width: 300, textAlign: 'right', fontFamily: MONO, fontSize: 24, fontWeight: 700, color: YELLOW, ...mo(on, 'fade', 9) }}>
      100% 很會用
    </Abs>
    <Abs style={{ left: 0, top: 370, width: 1196, display: 'flex', gap: 24 }}>
      <LevelCard t="會用 AI" d="問一句，拿一個答案" on={on} i={6} />
      <LevelCard t="很會用 AI" d="讓 AI 幫你思考、解決問題" on={on} i={7} />
      <LevelCard t="帶得走" d="改變處理日常事情的方式" on={on} i={8} />
    </Abs>
  </>
);

const Ep03: Page = () => (
  <Episode
    n={3}
    color={YELLOW}
    title="釋放 AI 沉睡的 90% 力量——AI 協作指南"
    sub="同樣是 ChatGPT，為什麼有些人就是用得比較強？#實用導向 #帶得走的提升"
    ava={lime}
    who="吳玥儒"
    nick="萊姆"
    mascot={mAi}
  >
    {(on) => <AiPower on={on} />}
  </Episode>
);

// ---------- pipeline (EP04, EP07) ----------
const PipeNode = ({
  x,
  y,
  w,
  h,
  t,
  d,
  on,
  i,
  hl,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  t: ReactNode;
  d: string;
  on: boolean;
  i: number;
  hl?: string;
}) => (
  <Abs
    style={{
      left: x,
      top: y,
      width: w,
      height: h,
      boxSizing: 'border-box',
      background: CARD,
      border: `2px solid ${hl ?? EDGE2}`,
      borderRadius: 24,
      padding: '20px 18px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      ...mo(on, 'rise', i),
    }}
  >
    <p style={{ margin: 0, fontSize: 28, fontWeight: 700, textAlign: 'center', lineHeight: 1.3, color: hl ?? 'var(--osd-text)' }}>{t}</p>
    <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, color: MUTED, textAlign: 'center' }}>{d}</p>
  </Abs>
);

const PipeLine = ({ count, y, h, colors }: { count: number; y: number; h: number; colors: string[] }) => {
  const bw = (1196 - (count - 1) * 36) / count;
  const cy = y + h / 2;
  const x0 = bw / 2;
  const x1 = (count - 1) * (bw + 36) + bw / 2;
  return (
    <svg width="1196" height="540" viewBox="0 0 1196 540" style={{ position: 'absolute', left: 0, top: 0 }}>
      <path d={`M${x0} ${cy} H${x1}`} stroke={EDGE2} strokeWidth="6" strokeDasharray="14 12" fill="none" />
      {colors.map((c, k) => (
        <circle key={k} cx={x0} cy={cy} r="10" fill={c}>
          <animateMotion path={`M0 0 H${x1 - x0}`} dur="3s" begin={`${k}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  );
};

const Arrow = ({ on, i }: { on: boolean; i: number }) => (
  <svg width="40" height="20" viewBox="0 0 40 20" style={mo(on, 'fade', i)}>
    <path d="M0 10 H32 M24 2 L34 10 L24 18" stroke="#3A4458" strokeWidth="4" fill="none" />
  </svg>
);

const CloudflarePipe = ({ on }: { on: boolean }) => {
  const bw = (1196 - 3 * 36) / 4;
  return (
    <>
      <PipeLine count={4} y={60} h={180} colors={[GREEN, BLUE, YELLOW]} />
      <PipeNode x={0} y={60} w={bw} h={180} t="GitHub" d="原始碼" on={on} i={3} />
      <PipeNode x={bw + 36} y={60} w={bw} h={180} t="Hugo" d="產生網站" on={on} i={4} />
      <PipeNode x={2 * (bw + 36)} y={60} w={bw} h={180} t={<>Cloudflare<br />Pages</>} d="自動部署" on={on} i={5} />
      <PipeNode x={3 * (bw + 36)} y={60} w={bw} h={180} t="你的網域" d="your.blog" on={on} i={6} hl={GREEN} />
      <Abs style={{ left: 0, top: 320, width: 1196, display: 'flex', alignItems: 'center', gap: 16 }}>
        <Chip style={mo(on, 'rise', 8)}>申請網域</Chip>
        <Arrow on={on} i={9} />
        <Chip style={mo(on, 'rise', 9)}>網域管理</Chip>
        <Arrow on={on} i={10} />
        <Chip style={mo(on, 'rise', 10)}>架設自己的 Blog</Chip>
      </Abs>
      <Abs style={{ left: 0, top: 420, width: 1196, fontSize: 32, color: '#DCE3EE', ...mo(on, 'rise', 11) }}>
        拿到 Domain 不再不知道要幹嘛：寫好的網站，終於讓大家看見。
      </Abs>
    </>
  );
};

const Ep04: Page = () => (
  <Episode
    n={4}
    color={GREEN}
    title="Cloudflare 架設個人網頁"
    sub="GitHub + Hugo + Cloudflare Pages，從申請網域一路做到自己的 Blog。"
    ava={andy}
    who="許張景安"
    nick="Andy"
    mascot={mWeb}
  >
    {(on) => <CloudflarePipe on={on} />}
  </Episode>
);

// ---------- EP05 visual: hex board ----------
const HexBoard = ({ on }: { on: boolean }) => {
  const r = 44;
  const w = Math.sqrt(3) * r;
  const pieces: Record<string, string> = { '1,1': BLUE, '3,1': RED, '5,2': YELLOW, '2,3': GREEN, '4,3': BLUE, '0,2': RED, '6,4': GREEN };
  const cells: ReactNode[] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) {
      const cx = 40 + w / 2 + col * w + (row % 2 ? w / 2 : 0);
      const cy = 50 + row * r * 1.5;
      const pts = Array.from({ length: 6 }, (_, k) => {
        const a = ((60 * k - 30) * Math.PI) / 180;
        return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
      }).join(' ');
      cells.push(<polygon key={`h${col}-${row}`} points={pts} fill={CARD2} stroke={EDGE2} strokeWidth="3" />);
      const pc = pieces[`${col},${row}`];
      if (pc) cells.push(<circle key={`p${col}-${row}`} cx={cx} cy={cy} r="24" fill={pc} />);
    }
  }
  const mcx = 40 + w / 2 + 2 * w;
  const mcy = 50;
  return (
    <svg width="640" height="440" viewBox="0 0 640 440" style={{ position: 'absolute', left: 0, top: 20, ...mo(on, 'pop', 3) }}>
      {cells}
      <circle cx={mcx} cy={mcy} r="24" fill={CREAM} stroke={YELLOW} strokeWidth="5">
        <animateMotion
          path={`M0 0 L${(w / 2).toFixed(1)} ${r * 1.5} L${w.toFixed(1)} ${r * 3} L${(w / 2).toFixed(1)} ${r * 1.5} Z`}
          dur="4s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
};

const StepCard = ({ y, n, t, d, color, on, i }: { y: number; n: string; t: string; d: string; color: string; on: boolean; i: number }) => (
  <Abs style={{ left: 680, top: y, width: 516, ...mo(on, 'slider', i) }}>
    <Card style={{ padding: '22px 28px', gap: 4, borderLeft: `8px solid ${color}` }}>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, fontWeight: 700, color }}>{n}</p>
      <p style={{ margin: 0, fontSize: 32, fontWeight: 700, lineHeight: 1.35 }}>{t}</p>
      <p style={{ margin: 0, fontSize: 24, color: '#9AA5B8' }}>{d}</p>
    </Card>
  </Abs>
);

const Ep05: Page = () => (
  <Episode
    n={5}
    color={BLUE}
    title="集合！Vibe 出你的自走棋大隊"
    sub="Vibe Coding 不是叫 AI 隨便寫寫，而是一門指揮的藝術。"
    ava={zyzy}
    who="柯梓菱"
    nick="zyzy · 本學期新課"
    mascot={mGame}
  >
    {(on) => (
      <>
        <HexBoard on={on} />
        <StepCard y={0} n="01" t="物件導向" d="看懂遊戲框架" color={BLUE} on={on} i={4} />
        <StepCard y={180} n="02" t="寫一份規則書" d="讓 AI 乖乖聽話" color={BLUE} on={on} i={5} />
        <StepCard y={360} n="03" t="Vibe 出你的大隊" d="優雅下 prompt 的碼農" color={BLUE} on={on} i={6} />
      </>
    )}
  </Episode>
);

// ---------- EP06 visual: DB tables ----------
const Table = ({ x, title, rows, on, i }: { x: number; title: string; rows: ReactNode[]; on: boolean; i: number }) => (
  <Abs
    style={{
      left: x,
      top: 20,
      width: 340,
      boxSizing: 'border-box',
      background: CARD,
      border: `2px solid ${EDGE2}`,
      borderTop: `8px solid ${RED}`,
      borderRadius: 24,
      padding: 28,
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      ...mo(on, 'rise', i),
    }}
  >
    <p style={{ margin: '0 0 12px', fontSize: 44, fontWeight: 900, lineHeight: 1.25 }}>{title}</p>
    {rows.map((r, k) => (
      <p key={k} style={{ margin: 0, fontSize: 32, color: '#C3CCDA' }}>
        {r}
      </p>
    ))}
  </Abs>
);
const PK = <b style={{ color: YELLOW }}>PK</b>;
const FK = <b style={{ color: BLUE }}>FK</b>;

const Database = ({ on }: { on: boolean }) => (
  <>
    <svg width="1196" height="540" viewBox="0 0 1196 540" style={{ position: 'absolute', left: 0, top: 0, ...mo(on, 'fade', 6) }}>
      <path d="M340 156 C384 156 384 156 428 156" stroke={RED} strokeWidth="5" fill="none" />
      <path d="M856 156 C812 156 812 214 768 214" stroke={RED} strokeWidth="5" fill="none" />
      <circle cx="340" cy="156" r="8" fill={YELLOW}>
        <animateMotion path="M0 0 H88" dur="1.6s" repeatCount="indefinite" />
      </circle>
      <circle cx="856" cy="156" r="8" fill={YELLOW}>
        <animateMotion path="M0 0 C-44 0 -44 58 -88 58" dur="1.6s" begin="0.8s" repeatCount="indefinite" />
      </circle>
    </svg>
    <Table x={0} title="學生" rows={[<>學號 · {PK}</>, '姓名', '系所']} on={on} i={3} />
    <Table x={428} title="選課" rows={[<>學號 · {FK}</>, <>課號 · {FK}</>, '成績']} on={on} i={4} />
    <Table x={856} title="課程" rows={[<>課號 · {PK}</>, '課名', '學分']} on={on} i={5} />
    <Abs style={{ left: 0, top: 420, width: 1196, display: 'flex', gap: 16 }}>
      <Chip style={mo(on, 'rise', 6)}>主鍵 PK</Chip>
      <Chip style={mo(on, 'rise', 7)}>外鍵 FK</Chip>
      <Chip style={mo(on, 'rise', 8)}>資料庫正規化</Chip>
      <Chip style={mo(on, 'rise', 9)}>SQL Server</Chip>
      <Chip style={mo(on, 'rise', 10)}>能配合 AI 建資料庫</Chip>
    </Abs>
  </>
);

const Ep06: Page = () => (
  <Episode
    n={6}
    color={RED}
    title="關聯式資料庫"
    sub="探索資料的住所：以學生系統為例，從零做出第一個資料庫。"
    ava={lin}
    who="林天佑"
    nick="Lin"
    mascot={mDb}
  >
    {(on) => <Database on={on} />}
  </Episode>
);

// ---------- EP07 visual: reverse pipeline ----------
const ReversePipe = ({ on }: { on: boolean }) => {
  const bw = (1196 - 4 * 36) / 5;
  const X = (k: number) => k * (bw + 36);
  return (
    <>
      <PipeLine count={5} y={60} h={180} colors={[RED, BLUE, YELLOW]} />
      <PipeNode x={X(0)} y={60} w={bw} h={180} t={<>政大公車<br />網站</>} d="資料源頭" on={on} i={3} />
      <PipeNode x={X(1)} y={60} w={bw} h={180} t="攔截！" d="Network" on={on} i={4} hl={RED} />
      <PipeNode x={X(2)} y={60} w={bw} h={180} t={<>取得資料<br />來源</>} d="JSON" on={on} i={5} />
      <PipeNode x={X(3)} y={60} w={bw} h={180} t="丟給 AI" d="Vibe" on={on} i={6} />
      <PipeNode x={X(4)} y={60} w={bw} h={180} t={<>自己的<br />好看網站</>} d="DEMO" on={on} i={7} />
      <Abs style={{ left: 0, top: 320, width: 1196, ...mo(on, 'rise', 9) }}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 28, borderLeft: `8px solid ${YELLOW}` }}>
          <svg width="56" height="56" viewBox="0 0 24 24" style={{ flex: 'none' }}>
            <path d="M13 2 L4 14 H11 L10 22 L20 9 H13 Z" fill={YELLOW} />
          </svg>
          <p style={{ margin: 0, fontSize: 32, color: '#DCE3EE', lineHeight: 1.5 }}>
            跟選課機器人同一套技術：不爬畫面，直接拿到網站背後的資料，再讓 AI 幫你生成新網頁。
          </p>
        </Card>
      </Abs>
    </>
  );
};

const Ep07: Page = () => (
  <Episode
    n={7}
    color={YELLOW}
    title="逆向工程入門與快速 AI 生成網頁"
    sub="臺科公布欄太多不好追？那就自己做一個訂閱網站。"
    ava={tianfeng}
    who="歐威霆"
    nick="天風"
    mascot={mReverse}
  >
    {(on) => <ReversePipe on={on} />}
  </Episode>
);

// ---------- EP08 visual: desktop pet ----------
const Kw = ({ children }: { children: ReactNode }) => <span style={{ color: YELLOW }}>{children}</span>;

const DesktopPet = ({ on }: { on: boolean }) => (
  <>
    <Abs style={{ left: 0, top: 0, width: 1196, height: 540, borderRadius: 28, background: 'linear-gradient(135deg,#1B2A4A,#3A2350)', ...mo(on, 'fade', 2) }}>
      {null}
    </Abs>
    <Abs style={{ left: 0, top: 484, width: 1196, height: 56, borderRadius: '0 0 28px 28px', background: '#0F141E' }}>{null}</Abs>
    <Abs style={{ left: 48, top: 48, width: 620, borderRadius: 28, overflow: 'hidden', background: '#0F141E', border: `2px solid ${EDGE}`, ...mo(on, 'rise', 3) }}>
      <div style={{ height: 44, background: CARD2, display: 'flex', alignItems: 'center', gap: 10, padding: '0 18px' }}>
        <div style={{ width: 14, height: 14, borderRadius: 7, background: RED }} />
        <div style={{ width: 14, height: 14, borderRadius: 7, background: YELLOW }} />
        <div style={{ width: 14, height: 14, borderRadius: 7, background: GREEN }} />
      </div>
      <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, lineHeight: 1.6, color: '#C9D4E5', padding: '18px 24px', whiteSpace: 'pre' }}>
        {'const pet = new '}
        <span style={{ color: BLUE }}>BrowserWindow</span>
        {'({\n  transparent: '}
        <Kw>true</Kw>
        {',\n  frame: '}
        <Kw>false</Kw>
        {',\n  alwaysOnTop: '}
        <Kw>true</Kw>
        {'\n})'}
      </p>
    </Abs>
    <Abs style={{ left: 850, top: 450, width: 180, height: 28, borderRadius: '50%', background: '#0B0E14', opacity: 0.5 }}>{null}</Abs>
    <Abs
      style={{
        left: 850,
        top: 290,
        width: 180,
        height: 160,
        borderRadius: '90px 90px 70px 70px',
        background: BLUE,
        display: 'flex',
        justifyContent: 'center',
        gap: 40,
        paddingTop: 56,
        boxSizing: 'border-box',
        animation: 'sr-bob 0.9s cubic-bezier(0.45,0,0.55,1) infinite alternate',
      }}
    >
      <div style={{ width: 22, height: 32, borderRadius: 11, background: '#0B0E14' }} />
      <div style={{ width: 22, height: 32, borderRadius: 11, background: '#0B0E14' }} />
    </Abs>
    <Abs
      style={{
        left: 760,
        top: 170,
        width: 360,
        boxSizing: 'border-box',
        fontSize: 28,
        fontWeight: 700,
        color: '#141A24',
        background: CREAM,
        borderRadius: 24,
        padding: '16px 24px',
        textAlign: 'center',
        ...mo(on, 'pop', 6),
      }}
    >
      主人，該寫作業了！
    </Abs>
  </>
);

const Ep08: Page = () => (
  <Episode
    n={8}
    color={GREEN}
    title="網頁？桌寵！"
    sub="誰說 JavaScript 只能寫網頁？用 Electron 讓程式跳出瀏覽器、活在桌面上。"
    ava={ryan}
    who="崔恩奇"
    nick="Ryan"
    mascot={mPet}
  >
    {(on) => <DesktopPet on={on} />}
  </Episode>
);

// ---------- EP09 visual: LeetCode ----------
const Submission = ({ p, s, c, on, i }: { p: string; s: string; c: string; on: boolean; i: number }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: `2px solid ${EDGE}`, paddingTop: 12, ...mo(on, 'rise', i) }}>
    <p style={{ margin: 0, fontFamily: MONO, fontSize: 28, color: '#DCE3EE' }}>Problem {p}</p>
    <p style={{ margin: 0, fontFamily: MONO, fontSize: 28, fontWeight: 700, color: c }}>{s}</p>
  </div>
);

const Pizza = () => (
  <svg width="140" height="140" viewBox="0 0 100 100">
    <path d="M50 92 L12 18 Q50 0 88 18 Z" fill={YELLOW} />
    <path d="M12 18 Q50 0 88 18 L84 26 Q50 9 16 26 Z" fill="#E0A23A" />
    <circle cx="44" cy="36" r="7" fill={RED} />
    <circle cx="60" cy="50" r="6" fill={RED} />
    <circle cx="48" cy="66" r="5" fill={RED} />
  </svg>
);

const LeetCode = ({ on }: { on: boolean }) => (
  <>
    <Abs style={{ left: 0, top: 0, width: 760 }}>
      <Card style={{ padding: '28px 36px', gap: 14 }}>
        <p style={{ margin: 0, fontFamily: MONO, fontSize: 24, fontWeight: 700, color: MUTED }}>LIVE SUBMISSIONS</p>
        <Submission p="A" s="Accepted" c={GREEN} on={on} i={3} />
        <Submission p="B" s="Wrong Answer" c={RED} on={on} i={4} />
        <Submission p="B" s="Accepted" c={GREEN} on={on} i={5} />
        <Submission p="C" s="Time Limit Exceeded" c={YELLOW} on={on} i={6} />
        <Submission p="C" s="Accepted" c={GREEN} on={on} i={7} />
      </Card>
    </Abs>
    <Abs style={{ left: 820, top: 0, width: 376, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <p style={{ margin: 0, fontFamily: NUM, fontSize: 180, fontWeight: 700, lineHeight: 1, color: YELLOW, ...mo(on, 'spin', 6) }}>3</p>
      <p style={{ margin: 0, fontSize: 44, fontWeight: 700, ...mo(on, 'rise', 7) }}>屆</p>
      <div style={{ marginTop: 12, ...mo(on, 'spin', 9) }}>
        <Pizza />
      </div>
      <p style={{ margin: 0, fontSize: 32, color: SOFT, textAlign: 'center', lineHeight: 1.5, ...mo(on, 'rise', 10) }}>
        期末嘴饞？
        <br />
        邊解題邊吃披薩
      </p>
    </Abs>
  </>
);

const Ep09: Page = () => (
  <Episode
    n={9}
    color={BLUE}
    title="LeetCode 大賽 第三屆"
    sub="想成為臺科的競程大師？精選題目，期末一起練手感。"
    ava={momo}
    who="全體幹部"
    nick="GDG 全體幹部出題"
  >
    {(on) => <LeetCode on={on} />}
  </Episode>
);

// ======================================================================
// Finale
// ======================================================================
const Finale: Page = () => {
  const on = useIsActivePage();
  return (
    <Stage footer={false} bg={<Backdrop c1={YELLOW} c2={BLUE} x1={960} y1={540} x2={1700} y2={100} o1={0.3} o2={0.25} />}>
      <Confetti />
      <div style={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
        <Eyebrow color={YELLOW} style={mo(on, 'rise', 0)}>9 / 9 EPISODES CLEARED</Eyebrow>
        <h1
          style={{
            margin: '32px 0 0',
            fontFamily: 'var(--osd-font-display)',
            fontSize: 180,
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: '-0.02em',
            ...mo(on, 'pop', 1),
          }}
        >
          SEASON 115-1
          <br />
          <span style={{ color: YELLOW }}>COMPLETE</span>
        </h1>
        <p style={{ margin: '40px 0 0', fontSize: 44, fontWeight: 700, color: '#DCE3EE', ...mo(on, 'rise', 3) }}>謝謝每一位來上課的你。</p>
        <div style={{ marginTop: 56, ...mo(on, 'fade', 5) }}>
          <GdgBar width={320} />
        </div>
      </div>
      <Mascot src={mGeneral} on={on} right={110} top={640} height={340} delay={6} />
    </Stage>
  );
};

// ======================================================================
// Feedback QR page
// ======================================================================
const QuestionRow = ({ q, color, on, i }: { q: string; color: string; on: boolean; i: number }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, ...mo(on, 'slidel', i) }}>
    <div style={{ width: 14, height: 14, borderRadius: 7, background: color, flex: 'none' }} />
    <p style={{ margin: 0, fontSize: 36, fontWeight: 700, color: '#DCE3EE' }}>{q}</p>
  </div>
);

const FeedbackQR: Page = () => {
  const on = useIsActivePage();
  const qr = FORM_URL
    ? `https://api.qrserver.com/v1/create-qr-code/?size=600x600&margin=0&ecc=H&color=0B0E14&bgcolor=F3F1EA&data=${encodeURIComponent(FORM_URL)}`
    : '';
  return (
    <Stage bg={<Backdrop c1={GREEN} c2={BLUE} x1={1500} y1={300} x2={200} y2={1000} o1={0.35} o2={0.22} />}>
      <div style={{ display: 'flex', height: '100%', alignItems: 'center', gap: 120 }}>
        <div style={{ flex: 1 }}>
          <Eyebrow color={GREEN} style={mo(on, 'rise', 0)}>FEEDBACK · 抽獎資格</Eyebrow>
          <h2 style={{ margin: '24px 0 0', fontSize: 120, fontWeight: 900, lineHeight: 1.12, ...mo(on, 'rise', 1) }}>
            期末大
            <br />
            回饋表單
          </h2>
          <p style={{ margin: '28px 0 0', fontSize: 40, color: SOFT, ...mo(on, 'rise', 2) }}>
            花 3 分鐘，填完就能參加等等的<span style={{ color: YELLOW, fontWeight: 700 }}>抽獎</span>！
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 56 }}>
            <QuestionRow q="這學期最喜歡的課程、講師、助教" color={BLUE} on={on} i={3} />
            <QuestionRow q="下學期最想學什麼？" color={RED} on={on} i={4} />
            <QuestionRow q="想對幹部們說的話" color={YELLOW} on={on} i={5} />
          </div>
          {FORM_URL && (
            <p style={{ margin: '48px 0 0', fontFamily: MONO, fontSize: 34, color: SOFT, ...mo(on, 'rise', 6) }}>
              掃不到？直接開 <span style={{ color: GREEN, fontWeight: 700 }}>{FORM_URL.replace(/^https?:\/\//, '')}</span>
            </p>
          )}
        </div>
        <div style={{ position: 'relative', width: 620, flex: 'none', ...mo(on, 'pop', 3) }}>
          <div
            style={{
              width: 620,
              height: 620,
              boxSizing: 'border-box',
              borderRadius: 40,
              background: CREAM,
              padding: 50,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: on ? 'sr-glow 2.4s ease-in-out infinite' : undefined,
            }}
          >
            {qr ? (
              <img src={qr} alt="回饋表單 QR code" style={{ width: 520, height: 520, display: 'block' }} />
            ) : (
              <p style={{ margin: 0, fontFamily: MONO, fontSize: 28, color: '#5E6A7E', textAlign: 'center', lineHeight: 1.6 }}>
                [ QR code ]
                <br />
                在檔案最上面填 FORM_URL
              </p>
            )}
          </div>
          <Mascot src={mGeneral} on={on} right={-110} top={500} height={260} delay={6} />
        </div>
      </div>
    </Stage>
  );
};

// ======================================================================
// Live results: favourites + word cloud + lottery (one page)
// ======================================================================
type Row = Record<string, string>;

const parseCSV = (text: string): Row[] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [rawHead, ...body] = rows;
  if (!rawHead) return [];
  // Same question title twice → the second becomes "title#2" so both columns survive.
  const seen = new Map<string, number>();
  const head = rawHead.map((h) => {
    const t = h.trim();
    const n = (seen.get(t) ?? 0) + 1;
    seen.set(t, n);
    return n > 1 ? `${t}#${n}` : t;
  });
  return body.filter((r) => r.some((v) => v.trim())).map((r) => Object.fromEntries(head.map((h, k) => [h.trim(), (r[k] ?? '').trim()])));
};

const DEMO_C = [
  '用 Docker 踏入開發世界',
  'Git 入門工作坊 x 專案組小聚',
  '釋放 AI 沉睡的 90% 力量 - AI 協作指南',
  'Cloudflare Pages 架設個人網頁',
  '集合！Vibe 出你的自走棋大隊',
  '關聯式資料庫入門',
  '逆向工程入門與快速 AI 生成網頁',
  '網頁？桌寵！',
];
const DEMO_L = ['柯梓菱（zyzy）｜用 Docker 踏入開發者的世界、集合！Vibe 出你的自走棋大隊', '吳玥儒（萊姆）｜釋放 AI 沉睡的 90% 力量 - AI 協作指南', '崔恩奇（Ryan）｜網頁？桌寵！'];
const DEMO_T = ['黃昱懷（小冰）', '曾家芃（Ruth）', '施冠宇（Fred）'];
const DEMO_PACE = ['剛剛好，節奏很舒服 👌', '稍微有點快，回家要多複習', '稍微有點慢，我可以再學更多', '剛剛好，節奏很舒服 👌', '太快了，我是誰我在哪 😵‍💫'];
const DEMO_MSG = ['謝謝你把 Docker 講得這麼好懂！', '自走棋那堂超好玩，下學期還想再來', '投影片好可愛', '', '辛苦了～', '助教超有耐心，一直幫我 debug'];
const DEMO: Row[] = Array.from({ length: 12 }, (_, k) => ({
  [COL.attended]: DEMO_C.filter((_, j) => (j * 7 + k) % (3 + (j % 3)) !== 0).join(', '),
  [COL.events]: ['LINE 企業參訪', '趨勢 企業參訪', 'Leetcode 大賽'].filter((_, j) => (j + k) % 2 === 0).join(', '),
  [COL.course]: [DEMO_C[(k * 3) % 8], DEMO_C[(k * 5 + 4) % 8]].join(', '),
  [COL.hard]: [DEMO_C[(k + 6) % 8], DEMO_C[k % 2 ? 2 : 6]].filter((v, j, a) => a.indexOf(v) === j).join(', '),
  [COL.score]: String([9, 10, 8, 9, 10, 7, 9, 8, 10, 9, 6, 9][k]),
  [COL.lecturer]: DEMO_L[k % 5 === 0 ? 1 : k % 3],
  [COL.lecturerMsg]: DEMO_MSG[k % 6],
  [COL.ta]: DEMO_T[k % 4 === 1 ? 0 : k % 3],
  [COL.taMsg]: DEMO_MSG[(k + 3) % 6],
  [COL.pace]: DEMO_PACE[k % 5],
  [COL.topic]: ['Kubernetes、後端', 'LLM 應用, MCP', '遊戲開發', 'CTF、資安', 'Flutter', 'AI Agent、MCP'][k % 6],
  [COL.company]: ['Google', 'LINE, 趨勢科技', 'Appier', 'Google、Dcard', '台積電', 'NVIDIA'][k % 6],
  [COL.wish]: ['希望社課可以有錄影', '想要更多實作時間！', '', '可以多辦企業參訪嗎', '零食可以多一點', '社團氣氛很好，繼續保持'][k % 6],
  [COL.name]: `demo${String(k + 1).padStart(2, '0')}member@gmail.com`,
}));

const pick = (row: Row, key: string) => {
  const h = Object.keys(row).find((k) => k.includes(key));
  return h ? row[h] : '';
};

const tally = (rows: Row[], key: string, split: RegExp) => {
  const m = new Map<string, number>();
  for (const r of rows)
    for (const v of pick(r, key).split(split)) {
      const t = v.trim();
      if (t) m.set(t, (m.get(t) ?? 0) + 1);
    }
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
};

/** Option text before "｜" is the person; after it, the course. */
const mainOf = (s: string) => s.split('｜')[0].trim();
const subOf = (s: string) => s.split('｜').slice(1).join('｜').trim();
/** "isina002300@gmail.com" → "isi•••00" — enough for the winner to recognise, not enough to spam. */
const maskEmail = (e: string) => {
  const u = e.split('@')[0];
  if (u.length <= 3) return `${u[0] ?? ''}•••`;
  return `${u.slice(0, 3)}•••${u.length > 6 ? u.slice(-2) : ''}`;
};
const SPLIT_LIST = /,\s+/;
const SPLIT_FREE = /[,，、;；\n/／]+/;
const JUNK = /^(無|沒有|沒|no|none|n\/?a|-+|\.+|ok|嗯|x+)$/i;
const isNote = (t: string) => t.trim().length >= 2 && !JUNK.test(t.trim());

const useResponses = (live: boolean) => {
  const [rows, setRows] = useState<Row[]>(RESULTS_CSV_URL ? [] : DEMO);
  const [status, setStatus] = useState<'demo' | 'live' | 'error'>(RESULTS_CSV_URL ? 'live' : 'demo');
  useEffect(() => {
    if (!RESULTS_CSV_URL || !live) return;
    let stop = false;
    const load = async () => {
      try {
        const res = await fetch(`${RESULTS_CSV_URL}${RESULTS_CSV_URL.includes('?') ? '&' : '?'}t=${Date.now()}`);
        if (!res.ok) throw new Error(String(res.status));
        const parsed = parseCSV(await res.text());
        if (!stop) {
          setRows(parsed);
          setStatus('live');
        }
      } catch {
        if (!stop) setStatus('error');
      }
    };
    load();
    const id = window.setInterval(load, POLL_MS);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [live]);
  return { rows, status };
};

// ---------- shared reveal machinery ----------
const PHOTO: Record<string, string> = {
  柯梓菱: zyzy,
  秦翊竣: jim,
  吳玥儒: lime,
  許張景安: andy,
  林天佑: lin,
  歐威霆: tianfeng,
  崔恩奇: ryan,
  施冠宇: fred,
  曾家芃: ruth,
  鄒聿銘: william,
  黃仕璿: shawn,
  張仕鼎: manpara,
  黃郁軒: amy,
  高慈攸: yuri,
  高守信: xinge,
  黃昱懷: bing,
};
/** Form options look like "zyzy - 柯梓菱": match on the key appearing anywhere in the option. */
const findArt = (map: Record<string, string>, option: string) =>
  map[option] ?? Object.entries(map).find(([k]) => option.includes(k))?.[1];
const COURSE_ART: Record<string, string> = {
  Docker: mDocker,
  '90%': mAi,
  Cloudflare: mWeb,
  自走棋: mGame,
  關聯式資料庫: mDb,
  逆向工程: mReverse,
  桌寵: mPet,
};
// Warm the cache so a winner's picture is ready the moment it is revealed.
if (typeof window !== 'undefined')
  for (const src of [...Object.values(PHOTO), ...Object.values(COURSE_ART), mGeneral]) new Image().src = src;

const LiveBadge = ({ status, count }: { status: 'demo' | 'live' | 'error'; count: number }) => {
  const b = status === 'live' ? { t: 'LIVE', c: RED } : status === 'error' ? { t: '連線失敗', c: YELLOW } : { t: 'DEMO 資料', c: MUTED };
  return (
    <div style={{ position: 'absolute', right: PAD, top: PAD, display: 'flex', alignItems: 'center', gap: 24 }}>
      <p style={{ margin: 0, fontSize: 26, color: SOFT }}>
        已收到 <b style={{ fontFamily: NUM, fontSize: 40, color: 'var(--osd-text)' }}>{count}</b> 份
      </p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontFamily: MONO, fontSize: 22, fontWeight: 700, color: b.c }}>
        <span style={{ width: 14, height: 14, borderRadius: 7, background: b.c, animation: status === 'live' ? 'sr-pulse 1.2s infinite' : undefined }} />
        {b.t}
      </div>
    </div>
  );
};

/**
 * Suspense timeline for an award page.
 * 'wait' → drumroll dots, 'reel' → names flick by and slow down, 'reveal' → winner lands.
 * Starts once data is in; non-live instances jump straight to 'reveal'.
 */
type Phase = 'wait' | 'reel' | 'reveal';
/** Minimum number of name changes in a reel, so a small pool still gets a proper roll. */
const MIN_FLICKS = 10;
const useSuspense = (on: boolean, candidates: string[], winner: string | undefined) => {
  const hasData = !!winner;
  const [phase, setPhase] = useState<Phase>(on ? 'wait' : 'reveal');
  const [flick, setFlick] = useState('');
  // Bumped on every flick so the fade replays even when the same name comes up again.
  const [flickId, setFlickId] = useState(0);
  const started = useRef(false);
  const pool = useRef<string[]>([]);
  pool.current = candidates;
  useEffect(() => {
    if (!on) {
      setPhase('reveal');
      started.current = false;
      return;
    }
    if (started.current || !hasData) return;
    started.current = true;
    setPhase('wait');
    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        setPhase('reel');
        let delay = 55;
        let t = 0;
        let k = 0;
        const tick = () => {
          const list = pool.current.length ? pool.current : ['?'];
          setFlick(list[k++ % list.length]);
          setFlickId((n) => n + 1);
          t += delay;
          delay *= 1.12;
          // At least MIN_FLICKS changes, even when only one or two names are in the pool.
          if (t < 1600 || k < MIN_FLICKS) timers.push(window.setTimeout(tick, delay));
          else setPhase('reveal');
        };
        tick();
      }, 700),
    );
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      started.current = false;
    };
  }, [on, hasData]);
  return { phase, flick, flickId };
};

const Dots = ({ color }: { color: string }) => (
  <span style={{ display: 'inline-flex', gap: 14 }}>
    {[0, 1, 2].map((k) => (
      <span key={k} style={{ width: 22, height: 22, borderRadius: 11, background: color, animation: `sr-pulse 0.9s ease-in-out ${k * 0.18}s infinite` }} />
    ))}
  </span>
);

const Crown = ({ color }: { color: string }) => (
  <svg width="92" height="64" viewBox="0 0 92 64">
    <path d="M6 56 L2 12 L26 32 L46 4 L66 32 L90 12 L86 56 Z" fill={color} stroke="#0B0E14" strokeWidth="3" strokeLinejoin="round" />
    <circle cx="46" cy="38" r="6" fill="#0B0E14" />
  </svg>
);


const AwardPage = ({
  eyebrow,
  title,
  colKey,
  color,
  art,
}: {
  eyebrow: string;
  title: string;
  colKey: string;
  color: string;
  art?: (name: string) => string | undefined;
}) => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const data = tally(rows, colKey, SPLIT_LIST);
  const [winner, votes] = data[0] ?? [undefined, 0];
  const { phase, flick, flickId } = useSuspense(
    on,
    data.map(([l]) => l),
    winner,
  );
  const revealed = phase === 'reveal';
  const pic = winner ? art?.(winner) : undefined;
  return (
    <Stage footer={false} bg={<Backdrop c1={color} c2={EDGE2} x1={760} y1={560} x2={1800} y2={100} o1={revealed ? 0.42 : 0.12} o2={0.2} />}>
      {revealed && on && <Confetti />}
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={color} style={mo(on, 'rise', 0)}>
        {eyebrow}
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>{title}</h2>
      <div style={{ display: 'flex', gap: 40, marginTop: 48 }}>
        {/* winner stage */}
        <div
          style={{
            position: 'relative',
            width: 1664,
            height: 640,
            boxSizing: 'border-box',
            borderRadius: 36,
            background: CARD,
            border: `3px solid ${revealed ? color : EDGE2}`,
            boxShadow: revealed ? `0 0 90px 6px ${color}55` : 'none',
            transition: 'border-color 400ms, box-shadow 600ms',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            overflow: 'hidden',
            ...mo(on, 'pop', 2),
          }}
        >
          {phase === 'wait' && (
            <>
              <p style={{ margin: 0, fontFamily: NUM, fontSize: 220, fontWeight: 700, lineHeight: 1, color, animation: 'sr-pulse 1.1s ease-in-out infinite' }}>?</p>
              <Dots color={color} />
            </>
          )}
          {phase === 'reel' && (
            <>
              <p style={{ margin: 0, fontFamily: MONO, fontSize: 26, letterSpacing: 6, color: MUTED }}>AND THE WINNER IS</p>
              <p
                key={flickId}
                style={{
                  margin: 0,
                  padding: '0 60px',
                  fontSize: 72,
                  fontWeight: 900,
                  textAlign: 'center',
                  lineHeight: 1.25,
                  color: SOFT,
                  filter: 'blur(1.5px)',
                  animation: 'sr-fade 120ms ease-out both',
                }}
              >
                {mainOf(flick)}
              </p>
            </>
          )}
          {revealed && winner && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 56, padding: '0 64px' }}>
              {pic && (
                <img
                  src={pic}
                  alt={winner}
                  style={{
                    height: 380,
                    maxWidth: 380,
                    objectFit: 'contain',
                    borderRadius: 32,
                    flex: 'none',
                    ...(on ? { animation: `sr-spin 700ms ${EASE} both` } : {}),
                  }}
                />
              )}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: pic ? 'flex-start' : 'center', gap: 18 }}>
                <div style={on ? { animation: `sr-pop 600ms ${EASE} 450ms both` } : {}}>
                  <Crown color={color} />
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: mainOf(winner).length > 9 ? 80 : pic ? 104 : 128,
                    maxWidth: pic ? 1000 : 1400,
                    fontWeight: 900,
                    lineHeight: 1.2,
                    textAlign: pic ? 'left' : 'center',
                    ...(on ? { animation: `sr-pop 700ms ${EASE} 500ms both` } : {}),
                  }}
                >
                  {mainOf(winner)}
                </p>
                {subOf(winner) && (
                  <p style={{ margin: 0, fontSize: 34, color: SOFT, maxWidth: 1000, ...(on ? { animation: `sr-rise 600ms ${EASE} 650ms both` } : {}) }}>
                    {subOf(winner)}
                  </p>
                )}
                <p style={{ margin: 0, fontSize: 36, color: SOFT, ...(on ? { animation: `sr-rise 600ms ${EASE} 750ms both` } : {}) }}>
                  <b style={{ fontFamily: NUM, fontSize: 64, color }}>
                    <CountUp value={votes} animate={on} delay={750} />
                  </b>{' '}
                  票
                </p>
              </div>
            </div>
          )}
          {revealed && !winner && <p style={{ margin: 0, fontSize: 40, color: MUTED }}>等第一份回應⋯</p>}
        </div>
      </div>
    </Stage>
  );
};

const AwardCourse: Page = () => (
  <AwardPage eyebrow="RESULTS 04 · 你們選出的" title="最受歡迎的課程" colKey={COL.course} color={BLUE} art={(n) => findArt(COURSE_ART, n) ?? mGeneral} />
);
const AwardLecturer: Page = () => (
  <AwardPage eyebrow="RESULTS 05 · 你們選出的" title="最受歡迎的講師" colKey={COL.lecturer} color={RED} art={(n) => findArt(PHOTO, n)} />
);
const AwardTA: Page = () => (
  <AwardPage eyebrow="RESULTS 06 · 你們選出的" title="最受歡迎的助教" colKey={COL.ta} color={GREEN} art={(n) => findArt(PHOTO, n)} />
);

// ---------- satisfaction gauge ----------
/** Needle that waits, then sweeps to the target with a small overshoot. */
const useSweep = (on: boolean, target: number, ready: boolean) => {
  const [v, setV] = useState(on ? 0 : target);
  const [done, setDone] = useState(!on);
  const goal = useRef(target);
  goal.current = target;
  useEffect(() => {
    if (!on) {
      setV(goal.current);
      setDone(true);
      return;
    }
    setV(0);
    setDone(false);
    if (!ready) return;
    let raf = 0;
    let start = 0;
    const timer = window.setTimeout(() => {
      const tick = (t: number) => {
        if (!start) start = t;
        const p = Math.min(1, (t - start) / 2600);
        const c = 1.3;
        const e = 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
        setV(goal.current * e);
        if (p < 1) raf = requestAnimationFrame(tick);
        else setDone(true);
      };
      raf = requestAnimationFrame(tick);
    }, 1400);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
    };
  }, [on, ready]);
  useEffect(() => {
    if (done) setV(target);
  }, [done, target]);
  return { v, done };
};

const scoreHue = (x: number) => `hsl(${Math.round(4 + x * 136)}, 78%, 60%)`;
const Gauge = ({ v, width }: { v: number; width: number }) => {
  const cx = 450;
  const cy = 450;
  const R = 350;
  const pt = (deg: number, r = R) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const val = Math.max(0, Math.min(SCORE_MAX, v));
  const seg = 180 / SCORE_MAX;
  return (
    <svg viewBox="0 0 900 500" width={width} height={(width * 500) / 900} style={{ display: 'block', overflow: 'visible' }}>
      {Array.from({ length: SCORE_MAX }, (_, i) => {
        const [x0, y0] = pt(180 - i * seg - 0.8);
        const [x1, y1] = pt(180 - (i + 1) * seg + 0.8);
        const lit = i + 0.5 < val;
        return (
          <path
            key={i}
            d={`M ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1}`}
            fill="none"
            stroke={scoreHue(i / (SCORE_MAX - 1))}
            strokeWidth={66}
            opacity={lit ? 1 : 0.16}
            style={{ transition: 'opacity 200ms', filter: lit ? `drop-shadow(0 0 14px ${scoreHue(i / (SCORE_MAX - 1))})` : undefined }}
          />
        );
      })}
      {Array.from({ length: SCORE_MAX + 1 }, (_, i) => {
        const [x, y] = pt(180 - i * seg, R - 72);
        return (
          <text key={i} x={x} y={y + 9} textAnchor="middle" fontFamily={NUM} fontSize={26} fontWeight={700} fill={MUTED}>
            {i}
          </text>
        );
      })}
      <g transform={`rotate(${-90 + (val / SCORE_MAX) * 180} ${cx} ${cy})`}>
        <polygon points={`${cx - 16},${cy} ${cx},${cy - R + 70} ${cx + 16},${cy}`} fill={CREAM} />
      </g>
      <circle cx={cx} cy={cy} r={34} fill={CARD} stroke={CREAM} strokeWidth={8} />
    </svg>
  );
};

const verdict = (avg: number) =>
  avg >= 9 ? '超級滿意！' : avg >= 8 ? '很滿意！' : avg >= 7 ? '滿意' : avg >= 5 ? '還可以' : '我們會更努力';

const ScorePage: Page = () => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const scores = rows.map((r) => parseFloat(pick(r, COL.score))).filter((n) => !Number.isNaN(n));
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const { v, done } = useSweep(on, avg, scores.length > 0);
  const hist = Array.from({ length: SCORE_MAX }, (_, i) => scores.filter((x) => Math.round(x) === SCORE_MAX - i).length);
  const hmax = Math.max(1, ...hist);
  const shownVal = Math.max(0, Math.min(SCORE_MAX, v));
  return (
    <Stage footer={false} bg={<Backdrop c1={done ? scoreHue(avg / SCORE_MAX) : BLUE} c2={EDGE2} x1={620} y1={700} x2={1700} y2={120} o1={done ? 0.36 : 0.16} o2={0.18} />}>
      {done && on && avg >= 8 && <Confetti />}
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={GREEN} style={mo(on, 'rise', 0)}>
        RESULTS 01 · 整體滿意度
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>這學期的 GDG，你給幾分？</h2>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 96, marginTop: 40 }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 860, ...mo(on, 'pop', 2) }}>
          <Gauge v={v} width={860} />
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 8 }}>
            {scores.length ? (
              <>
                <span style={{ fontFamily: NUM, fontSize: 150, fontWeight: 700, lineHeight: 1, color: done ? scoreHue(avg / SCORE_MAX) : 'var(--osd-text)' }}>
                  {shownVal.toFixed(1)}
                </span>
                <span style={{ fontFamily: NUM, fontSize: 48, color: MUTED }}>/ {SCORE_MAX}</span>
              </>
            ) : (
              <span style={{ fontSize: 40, color: MUTED }}>等第一份回應⋯</span>
            )}
          </div>
          <p style={{ margin: '8px 0 0', height: 56, fontSize: 44, fontWeight: 900, color: CREAM, ...(done && on && scores.length ? { animation: `sr-pop 600ms ${EASE} both` } : { opacity: done && scores.length ? 1 : 0 }) }}>
            {scores.length ? verdict(avg) : ''}
          </p>
        </div>
        <div style={{ flex: 1, paddingBottom: 24 }}>
          <p style={{ margin: '0 0 20px', fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: MUTED, ...mo(on, 'rise', 3) }}>分數分布</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {hist.map((n, i) => {
              const sc = SCORE_MAX - i;
              const c = scoreHue((sc - 1) / (SCORE_MAX - 1));
              return (
                <div key={sc} style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                  <span style={{ width: 44, textAlign: 'right', fontFamily: NUM, fontSize: 28, fontWeight: 700, color: SOFT }}>{sc}</span>
                  <div style={{ flex: 1, height: 34, borderRadius: 10, background: EDGE, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${(n / hmax) * 100}%`,
                        height: '100%',
                        borderRadius: 10,
                        background: c,
                        transformOrigin: 'left',
                        ...(on ? { animation: `sr-grow 900ms ${EASE} ${500 + i * 90}ms both` } : {}),
                      }}
                    />
                  </div>
                  <span style={{ width: 56, fontFamily: NUM, fontSize: 28, fontWeight: 700, color: n ? c : MUTED }}>{n}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Stage>
  );
};

// ---------- teaching pace ----------
const PACE_ZONES = ['太快', '有點快', '剛剛好', '有點慢', '太慢'];
const paceRank = (s: string) =>
  /太快|跟不上|很快/.test(s) ? 0 : /有點快|稍快|偏快|稍微.*快/.test(s) ? 1 : /太慢|很慢/.test(s) ? 4 : /有點慢|稍慢|偏慢|稍微.*慢/.test(s) ? 3 : 2;
const PACE_COLOR = [RED, YELLOW, GREEN, YELLOW, BLUE];

const PacePage: Page = () => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const opts = tally(rows, COL.pace, /\n/);
  const zone = PACE_ZONES.map(() => 0);
  for (const [t, n] of opts) zone[paceRank(t)] += n;
  const total = zone.reduce((a, b) => a + b, 0);
  const mean = total ? zone.reduce((a, n, k) => a + n * k, 0) / total : 2;
  const [pos, setPos] = useState(on ? 2 : mean);
  useEffect(() => {
    if (!on) {
      setPos(mean);
      return;
    }
    setPos(2);
    const id = window.setTimeout(() => setPos(mean), 1500);
    return () => window.clearTimeout(id);
  }, [on, mean]);
  const W = 1600;
  const zw = W / 5;
  return (
    <Stage footer={false} bg={<Backdrop c1={GREEN} c2={BLUE} x1={960} y1={640} x2={1800} y2={80} o1={0.22} o2={0.16} />}>
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={GREEN} style={mo(on, 'rise', 0)}>
        RESULTS 02 · 教學節奏
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>這學期的步調，大家覺得⋯</h2>
      <div style={{ position: 'relative', width: W, marginTop: 110, marginLeft: 32 }}>
        {/* counts per zone */}
        <div style={{ display: 'flex' }}>
          {zone.map((n, k) => (
            <div key={k} style={{ width: zw, textAlign: 'center', ...mo(on, 'rise', 2 + k) }}>
              <p style={{ margin: 0, fontFamily: NUM, fontSize: 72, fontWeight: 700, lineHeight: 1, color: n ? PACE_COLOR[k] : EDGE2 }}>
                <CountUp value={n} animate={on} delay={600 + k * 100} />
              </p>
              <p style={{ margin: '8px 0 0', fontSize: 26, color: MUTED }}>{total ? Math.round((n / total) * 100) : 0}%</p>
            </div>
          ))}
        </div>
        {/* the bar */}
        <div
          style={{
            position: 'relative',
            marginTop: 70,
            height: 40,
            borderRadius: 20,
            background: `linear-gradient(90deg, ${RED}, ${YELLOW} 25%, ${GREEN} 50%, ${YELLOW} 75%, ${BLUE})`,
            transformOrigin: 'center',
            ...(on ? { animation: `sr-grow 900ms ${EASE} 300ms both` } : {}),
          }}
        >
          {/* marker */}
          <div
            style={{
              position: 'absolute',
              left: ((pos + 0.5) / 5) * W,
              top: -64,
              transform: 'translateX(-50%)',
              transition: `left 1800ms ${EASE}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <span style={{ fontFamily: MONO, fontSize: 22, fontWeight: 700, color: CREAM, whiteSpace: 'nowrap' }}>大家的感覺</span>
            <span style={{ width: 0, height: 0, borderLeft: '18px solid transparent', borderRight: '18px solid transparent', borderTop: `22px solid ${CREAM}`, marginTop: 4 }} />
            <span style={{ width: 8, height: 64, background: CREAM, borderRadius: 4, boxShadow: `0 0 24px ${CREAM}` }} />
          </div>
        </div>
        <div style={{ display: 'flex', marginTop: 28 }}>
          {PACE_ZONES.map((z, k) => (
            <p key={z} style={{ width: zw, margin: 0, textAlign: 'center', fontSize: 34, fontWeight: 900, color: k === Math.round(pos) ? 'var(--osd-text)' : SOFT }}>
              {z}
            </p>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 100, maxWidth: 1664 }}>
        {opts.slice(0, 6).map(([t, n], k) => (
          <Chip key={t} style={{ fontSize: 26, borderColor: `${PACE_COLOR[paceRank(t)]}66`, ...mo(on, 'rise', 7 + k) }}>
            {t}
            <b style={{ marginLeft: 14, fontFamily: NUM, color: PACE_COLOR[paceRank(t)] }}>{n}</b>
          </Chip>
        ))}
      </div>
    </Stage>
  );
};

// ---------- course stats ----------
const BarList = ({ data, color, on, base = 0, max = 8 }: { data: [string, number][]; color: string; on: boolean; base?: number; max?: number }) => {
  const list = data.slice(0, max);
  const top = list[0]?.[1] ?? 1;
  if (!list.length) return <p style={{ margin: 0, fontSize: 30, color: MUTED }}>還沒有資料⋯</p>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {list.map(([t, n], k) => (
        <div key={t} style={mo(on, 'rise', base + k)}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16 }}>
            <span style={{ fontSize: 27, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{t}</span>
            <span style={{ fontFamily: NUM, fontSize: 32, fontWeight: 700, color, flex: 'none' }}>{n}</span>
          </div>
          <div style={{ marginTop: 6, height: 12, borderRadius: 6, background: EDGE, overflow: 'hidden' }}>
            <div
              style={{
                width: `${(n / top) * 100}%`,
                height: '100%',
                borderRadius: 6,
                background: color,
                transformOrigin: 'left',
                ...(on ? { animation: `sr-grow 900ms ${EASE} ${500 + k * 110}ms both` } : {}),
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

const StatsPage: Page = () => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const attended = tally(rows, COL.attended, SPLIT_LIST);
  const hard = tally(rows, COL.hard, SPLIT_LIST);
  const events = tally(rows, COL.events, SPLIT_LIST);
  const head = (t: string, c: string, i: number) => (
    <p style={{ margin: '0 0 22px', fontFamily: MONO, fontSize: 26, fontWeight: 700, letterSpacing: 3, color: c, ...mo(on, 'rise', i) }}>{t}</p>
  );
  return (
    <Stage footer={false} bg={<Backdrop c1={BLUE} c2={RED} x1={500} y1={700} x2={1700} y2={300} o1={0.2} o2={0.14} />}>
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={BLUE} style={mo(on, 'rise', 0)}>
        RESULTS 03 · 社課數據
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>誰最多人來？哪堂最燒腦？</h2>
      <div style={{ display: 'flex', gap: 96, marginTop: 44 }}>
        <div style={{ width: 900 }}>
          {head('出席人氣榜', BLUE, 2)}
          <BarList data={attended} color={BLUE} on={on} base={3} max={9} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {head('最燒腦 TOP 4', RED, 2)}
          <BarList data={hard} color={RED} on={on} base={5} max={4} />
          <div style={{ marginTop: 40 }}>{head('也有來這些活動', YELLOW, 8)}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            {events.slice(0, 6).map(([t, n], k) => (
              <Chip key={t} style={{ fontSize: 24, borderColor: `${YELLOW}55`, ...mo(on, 'rise', 9 + k) }}>
                {t}
                <b style={{ marginLeft: 12, fontFamily: NUM, color: YELLOW }}>{n}</b>
              </Chip>
            ))}
          </div>
        </div>
      </div>
    </Stage>
  );
};

// ---------- notes walls ----------
type Note = { to?: string; tag?: string; color: string; text: string };
const NotesWall = ({ notes, on, empty }: { notes: Note[]; on: boolean; empty: string }) => {
  const per = 6;
  const pages = Math.max(1, Math.ceil(notes.length / per));
  const [pg, setPg] = useState(0);
  useEffect(() => {
    if (!on) setPg(0);
    if (!on || pages < 2) return;
    const id = window.setInterval(() => setPg((p) => (p + 1) % pages), 9000);
    return () => window.clearInterval(id);
  }, [on, pages]);
  const cur = pg % pages;
  const shown = notes.slice(cur * per, cur * per + per);
  if (!notes.length) return <p style={{ margin: '40px 0 0', fontSize: 36, color: MUTED }}>{empty}</p>;
  return (
    <>
      <div key={cur} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, marginTop: 44 }}>
        {shown.map((n, k) => (
          <div
            key={k}
            style={{
              height: 280,
              boxSizing: 'border-box',
              borderRadius: 28,
              background: CARD,
              border: `2px solid ${n.color}55`,
              padding: '28px 34px',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
              transform: `rotate(${[-1.2, 0.8, -0.4, 1, -0.8, 0.5][k]}deg)`,
              ...(on ? { animation: `sr-pop 600ms ${EASE} ${300 + k * 160}ms both` } : {}),
            }}
          >
            {(n.to || n.tag) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: MONO, fontSize: 22, fontWeight: 700, color: n.color }}>
                {n.tag && <span style={{ padding: '2px 12px', borderRadius: 8, background: `${n.color}22` }}>{n.tag}</span>}
                {n.to && <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>→ {n.to}</span>}
              </div>
            )}
            <p
              style={{
                margin: 0,
                fontSize: n.text.length > 40 ? 28 : 34,
                fontWeight: 700,
                lineHeight: 1.5,
                display: '-webkit-box',
                WebkitLineClamp: n.to || n.tag ? 4 : 5,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {n.text}
            </p>
          </div>
        ))}
      </div>
      {pages > 1 && (
        <p style={{ margin: '28px 0 0', fontFamily: MONO, fontSize: 22, color: MUTED, textAlign: 'right' }}>
          {cur + 1} / {pages}
        </p>
      )}
    </>
  );
};

const ShoutoutWall: Page = () => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const notes: Note[] = [];
  for (const r of [...rows].reverse()) {
    const lm = pick(r, COL.lecturerMsg);
    if (isNote(lm)) notes.push({ tag: '講師', to: mainOf(pick(r, COL.lecturer)), color: RED, text: lm });
    const tm = pick(r, COL.taMsg);
    if (isNote(tm)) notes.push({ tag: '助教', to: mainOf(pick(r, COL.ta)), color: GREEN, text: tm });
  }
  return (
    <Stage footer={false} bg={<Backdrop c1={RED} c2={GREEN} x1={300} y1={900} x2={1700} y2={200} o1={0.2} o2={0.18} />}>
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={RED} style={mo(on, 'rise', 0)}>
        RESULTS 07 · 留言牆
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>想對講師和助教說的話</h2>
      <NotesWall notes={notes} on={on} empty="還沒有人留言⋯" />
    </Stage>
  );
};

const WishWall: Page = () => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const notes: Note[] = [...rows]
    .reverse()
    .map((r) => pick(r, COL.wish))
    .filter(isNote)
    .map((t, k) => ({ text: t, color: [YELLOW, BLUE, GREEN, RED][k % 4] }));
  return (
    <Stage footer={false} bg={<Backdrop c1={YELLOW} c2={RED} x1={1600} y1={900} x2={200} y2={100} o1={0.22} o2={0.14} />}>
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={YELLOW} style={mo(on, 'rise', 0)}>
        RESULTS 10 · 給社團的話
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>建議與許願，我們都收到了</h2>
      <NotesWall notes={notes} on={on} empty="還沒有人留言⋯" />
    </Stage>
  );
};

// ---------- word cloud page ----------
/** Spiral-packed word cloud. On the live page words land smallest-first; the biggest lands last and glows. */
const WordCloud = ({ data, width, height, on, empty = '還沒有人許願⋯' }: { data: [string, number][]; width: number; height: number; on: boolean; empty?: string }) => {
  const words = data.slice(0, 36);
  const max = words[0]?.[1] ?? 1;
  const placed: { x: number; y: number; w: number; h: number; t: string; s: number; c: string; k: number }[] = [];
  const palette = [YELLOW, BLUE, RED, GREEN, CREAM];
  words.forEach(([t, n], k) => {
    const s = Math.round(32 + (n / max) * 88);
    const w = [...t].reduce((a, ch) => a + (ch.charCodeAt(0) > 255 ? s * 1.02 : s * 0.7), 0) + 28;
    const h = s * 1.3;
    for (let a = 0; a < 900; a++) {
      const ang = a * 0.3;
      const rad = 5 * ang;
      const x = width / 2 + rad * Math.cos(ang) * 1.7 - w / 2;
      const y = height / 2 + rad * Math.sin(ang) * 0.85 - h / 2;
      if (x < 0 || y < 0 || x + w > width || y + h > height) continue;
      if (placed.some((p) => x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y)) continue;
      placed.push({ x, y, w, h, t, s, c: palette[k % palette.length], k });
      break;
    }
  });
  if (!words.length) return <p style={{ margin: 0, fontSize: 36, color: MUTED }}>{empty}</p>;
  const N = placed.length;
  return (
    <div style={{ position: 'relative', width, height }}>
      {placed.map((p) => {
        const top = p.k === 0;
        const delay = 1400 + (N - 1 - p.k) * 140 + (top ? 900 : 0);
        return (
          <span
            key={p.t}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              fontSize: p.s,
              lineHeight: 1.3,
              fontWeight: p.s > 70 ? 900 : 700,
              color: p.c,
              whiteSpace: 'nowrap',
              textShadow: top ? `0 0 40px ${p.c}99` : undefined,
              ...(on ? { animation: `${top ? 'sr-spin 1100ms' : 'sr-pop 600ms'} ${EASE} ${delay}ms both` } : {}),
            }}
          >
            {p.t}
          </span>
        );
      })}
    </div>
  );
};

const CloudPage = ({ eyebrow, title, colKey, c1, c2, empty }: { eyebrow: string; title: string; colKey: string; c1: string; c2: string; empty: string }) => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const words = tally(rows, colKey, SPLIT_FREE);
  return (
    <Stage footer={false} bg={<Backdrop c1={c1} c2={c2} x1={960} y1={600} x2={1800} y2={80} o1={0.26} o2={0.18} />}>
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={c1} style={mo(on, 'rise', 0)}>
        {eyebrow}
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>
        {title}
        <span style={{ display: 'inline-block', marginLeft: 16, verticalAlign: 'middle' }}>
          <Dots color={c1} />
        </span>
      </h2>
      <div style={{ marginTop: 24 }}>
        <WordCloud data={words} width={1664} height={680} on={on} empty={empty} />
      </div>
    </Stage>
  );
};
const WishCloud: Page = () => (
  <CloudPage eyebrow="RESULTS 08 · 許願池" title="下學期，大家想聽" colKey={COL.topic} c1={YELLOW} c2={BLUE} empty="還沒有人許願⋯" />
);
const CompanyCloud: Page = () => (
  <CloudPage eyebrow="RESULTS 09 · 企業參訪 & 講師" title="想去哪裡、想邀誰" colKey={COL.company} c1={BLUE} c2={GREEN} empty="還沒有人投稿⋯" />
);

// ---------- lottery page ----------
const NameDrift = ({ names, on }: { names: string[]; on: boolean }) => {
  const list = names.length ? names : ['GDG', 'NTUST'];
  const lanes = [0, 1, 2, 3, 4, 5];
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.06, pointerEvents: 'none' }}>
      {lanes.map((l) => {
        const row = Array.from({ length: 14 }, (_, k) => list[(k + l * 3) % list.length]).join('　·　');
        return (
          <div
            key={l}
            style={{
              position: 'absolute',
              top: 60 + l * 170,
              left: l % 2 ? -600 : 0,
              whiteSpace: 'nowrap',
              fontSize: 64,
              fontWeight: 900,
              ...(on ? { animation: `sr-drift ${28 + l * 4}s linear infinite ${l % 2 ? 'reverse' : 'normal'}` } : {}),
            }}
          >
            {row}　·　{row}
          </div>
        );
      })}
    </div>
  );
};

const LotteryPage: Page = () => {
  const on = useIsActivePage();
  const { rows, status } = useResponses(on);
  const names = [...new Set(rows.map((r) => pick(r, COL.name).toLowerCase()).filter(Boolean))];
  const [shown, setShown] = useState('');
  const [tick, setTick] = useState(0);
  const [rolling, setRolling] = useState(false);
  const [winners, setWinners] = useState<string[]>([]);
  const [burst, setBurst] = useState(0);
  const pool = names.filter((n) => !winners.includes(n));
  const draw = () => {
    if (rolling || !pool.length) return;
    setRolling(true);
    const winner = pool[Math.floor(Math.random() * pool.length)];
    let delay = 45;
    let elapsed = 0;
    let steps = 0;
    const step = () => {
      elapsed += delay;
      if (elapsed > 3800 && steps >= MIN_FLICKS) {
        console.info('[抽獎] 得獎者：', winner);
        setShown(winner);
        setWinners((w) => [...w, winner]);
        setRolling(false);
        setBurst((b) => b + 1);
        return;
      }
      setShown(pool[Math.floor(Math.random() * pool.length)]);
      setTick((n) => n + 1);
      steps++;
      delay *= 1.1;
      window.setTimeout(step, delay);
    };
    step();
  };
  const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();
  const justWon = !rolling && winners.length > 0 && shown === winners[winners.length - 1];
  return (
    <Stage footer={false} bg={<Backdrop c1={YELLOW} c2={RED} x1={960} y1={540} x2={1800} y2={1000} o1={justWon ? 0.45 : 0.22} o2={0.18} />}>
      <NameDrift names={names.map(maskEmail)} on={on} />
      {burst > 0 && <Confetti key={burst} />}
      <LiveBadge status={status} count={rows.length} />
      <Eyebrow color={YELLOW} style={mo(on, 'rise', 0)}>
        RESULTS 11 · 填回饋就有機會
      </Eyebrow>
      <h2 style={{ margin: '16px 0 0', fontSize: 72, fontWeight: 900, lineHeight: 1.15, ...mo(on, 'rise', 1) }}>幸運抽獎</h2>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 40, gap: 32 }}>
        <p style={{ margin: 0, fontSize: 32, color: SOFT, ...mo(on, 'rise', 2) }}>
          獎池共{' '}
          <b style={{ fontFamily: NUM, fontSize: 56, color: YELLOW }}>
            <CountUp value={pool.length} animate={on} delay={300} />
          </b>{' '}
          人
        </p>
        <div
          style={{
            width: 1200,
            height: 260,
            borderRadius: 40,
            background: '#0F141E',
            border: `4px solid ${rolling || justWon ? YELLOW : EDGE2}`,
            boxShadow: justWon ? `0 0 120px 10px ${YELLOW}55` : rolling ? `0 0 50px 2px ${YELLOW}33` : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            transition: 'box-shadow 500ms, border-color 300ms',
            ...mo(on, 'pop', 3),
          }}
        >
          {shown ? (
            <p
              key={justWon ? 'win' : tick}
              style={{
                margin: 0,
                fontSize: justWon ? 150 : 120,
                fontWeight: 900,
                color: justWon ? YELLOW : 'var(--osd-text)',
                whiteSpace: 'nowrap',
                filter: rolling ? 'blur(1.5px)' : undefined,
                animation: justWon ? `sr-pop 700ms ${EASE} both` : 'sr-fade 100ms ease-out both',
              }}
            >
              {maskEmail(shown)}
            </p>
          ) : (
            <p style={{ margin: 0, fontFamily: NUM, fontSize: 160, fontWeight: 700, color: YELLOW, animation: 'sr-pulse 1.1s ease-in-out infinite' }}>?</p>
          )}
        </div>
        <button
          onClick={(e) => {
            stop(e);
            draw();
          }}
          onPointerDown={stop}
          onKeyDown={stop}
          disabled={rolling || !pool.length}
          style={{
            fontFamily: 'var(--osd-font-body)',
            fontSize: 40,
            fontWeight: 900,
            color: '#0B0E14',
            background: rolling || !pool.length ? '#5E6A7E' : YELLOW,
            border: 'none',
            borderRadius: 999,
            padding: '18px 88px',
            cursor: 'pointer',
            ...mo(on, 'rise', 4),
          }}
        >
          {rolling ? '抽獎中⋯' : winners.length ? '再抽一位！' : '抽一位！'}
        </button>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', justifyContent: 'center', minHeight: 56 }}>
          {winners.map((w, k) => (
            <Chip key={w} style={{ fontSize: 28, color: YELLOW, borderColor: `${YELLOW}66` }}>
              🎉 第 {k + 1} 位：{maskEmail(w)}
            </Chip>
          ))}
        </div>
      </div>
      <Mascot src={mGeneral} on={on} right={40} top={660} height={240} delay={6} />
    </Stage>
  );
};


// ======================================================================
// Certificates (結業證書 + 全勤獎)
// ======================================================================
const Seal = ({ on }: { on: boolean }) => (
  <div
    style={{
      position: 'absolute',
      right: -36,
      bottom: -44,
      width: 170,
      height: 170,
      transform: 'rotate(-12deg)',
      ...(on ? { animation: 'sr-stamp 520ms cubic-bezier(0.3,1.4,0.5,1) 1700ms both' } : {}),
    }}
  >
    <svg width="170" height="170" viewBox="0 0 170 170">
      <circle cx="85" cy="85" r="78" fill="none" stroke={RED} strokeWidth="6" />
      <circle cx="85" cy="85" r="64" fill="none" stroke={RED} strokeWidth="2" strokeDasharray="4 6" />
      <text x="85" y="78" textAnchor="middle" fontSize="26" fontWeight="900" fill={RED} fontFamily="Noto Sans TC, sans-serif">GDG</text>
      <text x="85" y="108" textAnchor="middle" fontSize="20" fontWeight="700" fill={RED} fontFamily="Noto Sans TC, sans-serif">NTUST</text>
    </svg>
  </div>
);

const Certificate = ({ on }: { on: boolean }) => (
  <div
    style={{
      position: 'relative',
      width: 820,
      height: 580,
      boxSizing: 'border-box',
      background: CREAM,
      borderRadius: 20,
      padding: 18,
      transform: 'rotate(-3deg)',
      boxShadow: '0 40px 90px rgba(0,0,0,0.55)',
      ...(on ? { animation: `sr-slider 900ms ${EASE} 300ms both` } : {}),
    }}
  >
    <div
      style={{
        position: 'relative',
        height: '100%',
        boxSizing: 'border-box',
        border: '3px solid #C9B98A',
        borderRadius: 12,
        padding: '48px 56px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        color: '#141A24',
      }}
    >
      <div style={{ display: 'flex', gap: 8, width: 200 }}>
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: BLUE }} />
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: RED }} />
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: YELLOW }} />
        <div style={{ flex: 1, height: 6, borderRadius: 3, background: GREEN }} />
      </div>
      <p style={{ margin: '28px 0 0', fontFamily: MONO, fontSize: 22, letterSpacing: 6, color: '#7A8496' }}>CERTIFICATE OF COMPLETION</p>
      <p style={{ margin: '12px 0 0', fontSize: 64, fontWeight: 900, letterSpacing: 8 }}>結業證書</p>
      <div style={{ marginTop: 36, width: 440, borderBottom: '3px solid #141A24', textAlign: 'center', paddingBottom: 8 }}>
        <span style={{ fontSize: 44, fontWeight: 900, color: '#2F6BD8' }}>你的名字</span>
      </div>
      <p style={{ margin: '28px 0 0', fontSize: 26, lineHeight: 1.7, color: '#3F4A5C', textAlign: 'center' }}>
        完成 GDG on Campus NTUST 115-1 學期社課，
        <br />
        特頒此證，以茲鼓勵。
      </p>
      <p style={{ margin: 'auto 0 0', alignSelf: 'flex-start', fontFamily: MONO, fontSize: 20, color: '#7A8496' }}>SEASON 115-1 · 9 EPISODES</p>
      <Seal on={on} />
    </div>
  </div>
);

const AwardTag = ({ color, t, d, on, i }: { color: string; t: string; d: string; on: boolean; i: number }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 24, ...mo(on, 'slidel', i) }}>
    <div style={{ width: 14, height: 64, borderRadius: 7, background: color, flex: 'none' }} />
    <div>
      <p style={{ margin: 0, fontSize: 40, fontWeight: 900 }}>{t}</p>
      <p style={{ margin: '4px 0 0', fontSize: 28, color: SOFT }}>{d}</p>
    </div>
  </div>
);

const Certificates: Page = () => {
  const on = useIsActivePage();
  const [stamped, setStamped] = useState(!on);
  useEffect(() => {
    if (!on) {
      setStamped(true);
      return;
    }
    setStamped(false);
    const id = window.setTimeout(() => setStamped(true), 1900);
    return () => window.clearTimeout(id);
  }, [on]);
  return (
    <Stage bg={<Backdrop c1={YELLOW} c2={BLUE} x1={1400} y1={540} x2={160} y2={1000} o1={0.34} o2={0.2} />}>
      {on && stamped && <Confetti />}
      <div style={{ height: '100%', display: 'flex', alignItems: 'center', gap: 80 }}>
        <div style={{ flex: 1 }}>
          <Eyebrow color={YELLOW} style={mo(on, 'rise', 0)}>
            CERTIFICATES · 頒獎時間
          </Eyebrow>
          <h2 style={{ margin: '24px 0 0', fontSize: 120, fontWeight: 900, lineHeight: 1.12, ...mo(on, 'rise', 1) }}>
            發證書囉
          </h2>
          <p style={{ margin: '24px 0 0', fontSize: 36, color: SOFT, lineHeight: 1.5, ...mo(on, 'rise', 2) }}>
            邊填表單，邊等唸到你的名字
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 32, marginTop: 56 }}>
            <AwardTag color={YELLOW} t="結業證書" d="這學期一起走完社課的你" on={on} i={3} />
            <AwardTag color={GREEN} t="全勤獎" d="一堂都沒缺席的超人" on={on} i={4} />
          </div>
          <p style={{ margin: '48px 0 0', fontSize: 26, color: MUTED, ...mo(on, 'fade', 6) }}>今天沒領到的，下學期社員大會也可以領。</p>
        </div>
        <Certificate on={on} />
      </div>
    </Stage>
  );
};

// ======================================================================
// Recruitment opener: 你不需要是大神
// ======================================================================
const ExpBar = ({ on }: { on: boolean }) => {
  const W = 1500;
  const seg = W / 10;
  return (
    <div style={{ position: 'relative', width: W, height: 210 }}>
      {/* track */}
      <div style={{ position: 'absolute', left: 0, top: 70, width: W, height: 36, borderRadius: 18, background: '#1A2130' }} />
      {/* 0–4: the people you can help */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 70,
          width: seg * 4,
          height: 36,
          borderRadius: 18,
          background: `linear-gradient(90deg, ${GREEN}, ${BLUE})`,
          transformOrigin: 'left center',
          ...(on ? { animation: `sr-grow 1200ms ${EASE} 1500ms both` } : {}),
        }}
      />
      {/* ticks */}
      {Array.from({ length: 11 }, (_, k) => (
        <p
          key={k}
          style={{
            position: 'absolute',
            left: k * seg - 20,
            top: 122,
            width: 40,
            margin: 0,
            textAlign: 'center',
            fontFamily: NUM,
            fontSize: 30,
            fontWeight: 700,
            color: k === 5 ? YELLOW : k < 5 ? '#DCE3EE' : MUTED,
          }}
        >
          {k}
        </p>
      ))}
      {/* "you" marker at 5 */}
      <div
        style={{
          position: 'absolute',
          left: seg * 5 - 60,
          top: 0,
          width: 120,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          ...(on ? { animation: `sr-slidel 900ms ${EASE} 800ms both` } : {}),
        }}
      >
        <p style={{ margin: 0, fontSize: 30, fontWeight: 900, color: YELLOW }}>你</p>
        <div style={{ width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `18px solid ${YELLOW}` }} />
        <div style={{ width: 44, height: 44, borderRadius: 22, background: YELLOW, marginTop: 0, boxShadow: `0 0 40px ${YELLOW}`, position: 'relative', top: -6 }} />
      </div>
      {/* caption under 0–4 */}
      <p
        style={{
          position: 'absolute',
          left: 0,
          top: 170,
          width: seg * 4,
          margin: 0,
          textAlign: 'center',
          fontSize: 30,
          fontWeight: 700,
          color: GREEN,
          ...(on ? { animation: `sr-rise 700ms ${EASE} 2400ms both` } : {}),
        }}
      >
        ← 這些人，都需要你
      </p>
    </div>
  );
};

const RecruitOpener: Page = () => {
  const on = useIsActivePage();
  return (
    <Stage footer={false} bg={<Backdrop c1={GREEN} c2={YELLOW} x1={300} y1={200} x2={1700} y2={1000} o1={0.3} o2={0.2} />}>
      <Eyebrow color={GREEN} style={mo(on, 'rise', 0)}>
        NEXT · 儲備幹部招募
      </Eyebrow>
      <h2 style={{ margin: '28px 0 0', fontSize: 132, fontWeight: 900, lineHeight: 1.12, ...mo(on, 'rise', 1) }}>
        你不需要是
        <span style={{ color: YELLOW }}>「大神」</span>
        <br />
        才能幫上別人。
      </h2>
      <p style={{ margin: '36px 0 0', fontSize: 38, color: SOFT, lineHeight: 1.55, maxWidth: 1300, ...mo(on, 'rise', 2) }}>
        經驗值滿分 10 分，你有 5 分，對 0～4 分的人就已經很有幫助。
      </p>
      <div style={{ marginTop: 64, ...mo(on, 'fade', 3) }}>
        <ExpBar on={on} />
      </div>
      <p style={{ position: 'absolute', left: PAD, bottom: 72, margin: 0, fontFamily: MONO, fontSize: 24, color: '#5E6A7E', ...mo(on, 'fade', 6) }}>
        —— 在 DevFest 聽到、一直記得的一句話
      </p>
      <Mascot src={mAi} on={on} right={90} top={60} height={320} delay={4} />
    </Stage>
  );
};

// ======================================================================
// deck
// ======================================================================
const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
export const transition: SlideTransition = {
  duration: 260,
  exit: { duration: 260, easing: 'cubic-bezier(0.4, 0, 1, 1)', keyframes: [{ opacity: 1 }, { opacity: 1 }] },
  enter: {
    duration: 260,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

// Season grid ⇄ EP01: the zyzy avatar glides from its tile into the EP01 card.
const morphTransition: SlideTransition = {
  duration: 280,
  exit: { duration: 308, easing: 'cubic-bezier(0.4, 0, 1, 1)', keyframes: [{ opacity: 1 }, { opacity: 1 }] },
  enter: { duration: 308, easing: EASE_OUT, keyframes: [{ opacity: 0 }, { opacity: 1 }] },
  morph: { duration: 868, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' },
};
Ep01.transition = morphTransition;
SeasonGrid.transition = morphTransition;

export const notes: (string | undefined)[] = [
  '開場：等打字機打完 SEASON 115-1 再開口。「這學期，我們一起做了這些事。」',
  '數字頁：先講 9 堂社課，再帶出參與人次與時數（記得補上數字）。',
  '季選單：一眼帶過九集，下一頁從 EP01 開始，頭像會直接飛進去。',
  'EP01 Docker：終端機會自己打字，講「逃離 GUI」的梗。',
  'EP02 Git：成果是小組卡片牆 gdg-ntust.org/1a-card-wall。',
  'EP03 AI 協作：等進度條跑到 100% 再講「帶得走的提升」。',
  'EP04 Cloudflare：從 GitHub 到自己的網域，一條龍。',
  'EP05 自走棋：未來做 AI 的主人，不被取代。',
  'EP06 資料庫：學生、選課、課程三張表，PK 和 FK 的關係。',
  'EP07 逆向工程：跟選課機器人同一套技術。',
  'EP08 桌寵：Electron 讓程式活在桌面上。',
  'EP09 LeetCode：第三屆，邊解題邊吃披薩。',
  '收尾：Season Complete，接下一段期末大回饋表單。',
  '回饋表單：留 3 分鐘讓大家掃 QR 填寫，提醒填完才能參加抽獎。',
  '發證書：大家邊填表單、邊唸名字上台領結業證書和全勤獎；提醒沒領到的下學期社員大會可以領。',
  '滿意度：指針會先停一下再掃到平均分，右邊是 1–10 分的分布。平均 8 分以上會撒彩帶。',
  '教學節奏：指標會從「剛剛好」滑到大家的平均感受，下面是每個選項的人數，可以順便說下學期會怎麼調整。',
  '社課數據：左邊出席人氣榜，右邊「最跟不上」的課，可以說下學期會補教材或錄影。',
  '最受歡迎課程：進場先等「?」閃一下、名字開始輪轉，停下來就是冠軍。',
  '最受歡迎講師：同樣賣關子，冠軍會出現照片和他教的課。',
  '最受歡迎助教。',
  '留言牆：大家寫給講師和助教的話，超過 6 則會每 9 秒自動換一批。可以請被點名的人起來揮手。',
  '想聽的主題：字會一個一個掉下來，最大的那個最後出現。念幾個大家想學的。',
  '企業參訪與講師：大家想去的公司、想邀的講師。可以順便預告下學期的企業參訪。',
  '給社團的建議與許願：挑幾則回應，讓大家知道有被聽到。',
  '抽獎：用滑鼠點「抽一位！」（不要按空白鍵，會翻頁），可以連抽好幾位。Email 會打碼，完整的得獎 Email 可以按 F12 在 Console 看到。',
  '儲備幹部開場：「你不需要是大神才行」，經驗值 5 分就能幫 0～4 分的人，帶到幹部招募。',
];

export default [Opening, Numbers, SeasonGrid, Ep01, Ep02, Ep03, Ep04, Ep05, Ep06, Ep07, Ep08, Ep09, Finale, FeedbackQR, Certificates, ScorePage, PacePage, StatsPage, AwardCourse, AwardLecturer, AwardTA, ShoutoutWall, WishCloud, CompanyCloud, WishWall, LotteryPage, RecruitOpener] satisfies Page[];

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CourseNavbar } from '@/components/CourseNavbar';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { BrandFitSection } from '@/components/home/BrandFitSection';
import { SEOHead } from '@/components/SEOHead';

/* ─── constants ─────────────────────────── */
const RED  = '#CC0033';
const LOGO = '/images/w-logo-side.png';

/* Three-stage journey carousel. Keep the existing course route slugs intact. */
const JOURNEY_STAGES = [
  {
    id: 'start',
    image: '/live1.png',
    imageAlt: 'ไลฟ์ให้เป็น — ผู้สอนเตรียมระบบและอุปกรณ์สำหรับการไลฟ์',
    step: '01 / 03',
    title: 'START',
    description: 'รู้จักอาชีพ เตรียมระบบ เข้าใจพื้นฐานและความรับผิดชอบ',
    courses: [
      { name: 'THE MAGNET', subtitle: 'READY FOR LIVE', slug: 'magnet' },
      { name: 'THE FOUNDATION', subtitle: 'LIVE EXPLORER', slug: 'foundation' },
    ],
  },
  {
    id: 'convert',
    image: '/live2.png',
    imageAlt: 'ไลฟ์ให้ขายได้ — โฮสต์สื่อสารและนำเสนอสินค้าให้ผู้บริโภค',
    step: '02 / 03',
    title: 'CONVERT',
    description: 'เข้าใจคน สื่อสารเป็น สร้างความเชื่อใจและพาการตัดสินใจซื้อ',
    courses: [
      { name: 'SIGNAL', subtitle: 'THE CONVERSION HOST · ONLINE', slug: 'signal' },
      { name: 'STAGE', subtitle: 'THE SIGNATURE LAB · ONSITE 1 DAY', slug: 'stage' },
    ],
  },
  {
    id: 'scale',
    image: '/live3.png',
    imageAlt: 'ไลฟ์ให้วัดผลและทำซ้ำได้ — ทีมงานวิเคราะห์ข้อมูลและวางระบบ',
    step: '03 / 03',
    title: 'SCALE',
    description: 'ใช้ข้อมูล วางระบบ บริหารต้นทุนและสร้างประสิทธิภาพในระยะยาว',
    courses: [
      { name: 'THE BRAND ARCHITECT', subtitle: 'ONSITE 2 DAYS', slug: 'brand-host-architect', availability: 'COMING SOON' },
    ],
    journeyLinks: [
      { name: 'THE FOUNDATION', subtitle: 'LIVE EXPLORER', slug: 'foundation' },
      { name: 'SIGNAL', subtitle: 'THE CONVERSION HOST · ONLINE', slug: 'signal' },
      { name: 'STAGE', subtitle: 'THE SIGNATURE LAB · ONSITE 1 DAY', slug: 'stage' },
    ],
  },
] as const;

/* ════════════════════════════════════════════
   PARALLAX HOOK
   Offset คำนวณจากตำแหน่ง section ใน viewport
   (ไม่ใช่ raw scrollY) → เริ่มต้นถูกทันที mount
════════════════════════════════════════════ */
function useParallax(speed = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const section = el.parentElement as HTMLElement | null;
    let ticking = false;
    const update = () => {
      ticking = false;
      const target = section ?? el;
      const rect = target.getBoundingClientRect();
      const offset = (rect.top + rect.height / 2 - window.innerHeight / 2) * speed;
      el.style.transform = `translate3d(0,${offset}px,0)`;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [speed]);
  return ref;
}

/* ════════════════════════════════════════════
   AOS HOOK
   เพิ่ม .aos-in เมื่อ element เข้า viewport, ถอดออกเมื่อออกจาก viewport
   → reveal เล่นใหม่ทุกครั้งที่เลื่อนกลับมาเจอ element (ไม่ใช่ครั้งเดียวจบ)
   ใส่ data-aos-once="true" บน element ที่ต้องการให้ค้างค่าหลังเล่นครั้งแรก
   ส่ง data-aos-delay → --aos-delay CSS var
════════════════════════════════════════════ */
function useAOS() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-aos]'));
    els.forEach(el => {
      const delay = el.getAttribute('data-aos-delay');
      if (delay) el.style.setProperty('--aos-delay', `${delay}ms`);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            el.classList.add('aos-in');
          } else if (el.getAttribute('data-aos-once') !== 'true') {
            el.classList.remove('aos-in');
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
}

/* ─── WHY data ──────────────────────────── */
/* ════════════════════════════════════════════
   SCENE REVEAL
   Viewport-triggered artwork reveal, independent of parallax.
════════════════════════════════════════════ */
function useSceneReveal() {
  useEffect(() => {
    const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
    if (!scenes.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const scene = entry.target as HTMLElement;
        if (entry.isIntersecting) scene.classList.add('is-visible');
        else if (scene.getAttribute('data-scene-once') !== 'true') scene.classList.remove('is-visible');
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    scenes.forEach((scene) => observer.observe(scene));
    return () => observer.disconnect();
  }, []);
}


const WHY = [
  { them: 'สูตรสำเร็จที่หาดูในโลกออนไลน์',         us: 'มีโครงสร้างเบื้องหลังของแต่ละคอร์สโดยใช้ PPACT Framework 5 มิติ เป็นแกนหลักและมี Framework เฉพาะของCreatr365 เท่านั้น' },
  { them: 'เทคนิคที่เอามาปรับใช้กับตัวเองไม่ได้ แข่งลดราคาสินค้าและลดค่าตอบแทนของตัวเองเพื่อให้ได้งาน',          us: 'ผู้เรียนต้องเข้าใจพื้นฐานสำคัญเป็นแกนหลักของทุกอย่าง ไปจนถึงบทเรียนของการอ่านค่าตัวเลข รวมถึงการนำตัวเลขนั้นๆไปวิเคราะห์ เพื่อวางแผนในอนาคต พร้อมตัวช่วย AI Tools' },
  { them: 'สอนตามทฤษฎีที่มีแต่คำศัพท์เทคนิค,ไม่วิเคราะห์ตัวเลข',    us: 'เครื่องมือ,เทมเพลตรวมถึงชุดคำศัพท์ที่ต้องรู้ในอาชีพนี้ คู่มือใช้เลือกใช้คำอธิบายแบบที่คนปกติเข้าใจได้ง่ายๆ' },
  { them: 'เน้นเฉพาะคนที่อยากรวย แต่ไม่มีคำแนะนำในโครงสร้างของการเติบโตแบบ Team-Work ที่ทำให้ทั้งทีมหรือองค์กรก้าวไปด้วยกัน',        us: 'เรียนรู้ตั้งแต่ประวัติความเป็นมา ระบบนิเวศน์ของ Live Streamer เพื่อเห็นความสำคัญและการสร้างมาตรฐานให้ตัวเองเพื่อตอบโจทย์ในอาชีพนี้ได้อย่างถาวร' },
  { them: 'เรียนจบไม่รู้จะทำอะไรต่อ',                  us: 'ภาพรวมและความสำคัญของระบบ, เพิ่มคุณค่าในอาชีพ/พัฒนาตัวเองอย่างต่อเนื่อง “Be a Creator Not a Comsumer” เพื่อมีมาตรฐานของตัวเอง,ทีม,องค์กร เทียบเท่าระดับสากลและพร้อมก้าวเข้าสู่การเป็น host ในระดับ global ได้' },
];


const MOTION_CSS = `
  /* Real black base + scene reveal. */
  .c365-scene {
    position: relative;
    background: #000;
    overflow: hidden;
  }
  .c365-scene-bg-reveal {
    position: absolute;
    inset: 0;
    opacity: 0;
    transform: scale(1.025);
    transform-origin: 50% 50%;
    transition: opacity 1.35s cubic-bezier(.22,1,.36,1), transform 1.6s cubic-bezier(.22,1,.36,1);
    will-change: opacity, transform;
    width: 100%;
    height: 100%;
  }
  [data-scene].is-visible .c365-scene-bg-reveal {
    opacity: 1;
    transform: scale(1);
  }

  /* Existing content/AOS is preserved; only its entrance timing changes by scene. */
  [data-scene].is-visible [data-aos] {
    transition-delay: calc(var(--aos-delay, 0ms) + var(--scene-content-delay, 0ms));
  }

  .c365-motion-bg {
    animation: c365BgFloat 18s ease-in-out infinite alternate;
    transform-origin: 50% 50%;
    will-change: transform;
  }
  .c365-motion-bg-slow {
    animation: c365BgFloatSlow 24s ease-in-out infinite alternate;
    transform-origin: 50% 50%;
    will-change: transform;
  }
  .c365-motion-float { animation: c365Float 8s ease-in-out infinite alternate; will-change: translate; }
  .c365-motion-float-slow { animation: c365FloatSlow 12s ease-in-out infinite alternate; will-change: translate; }
  .c365-motion-drift { animation: c365Drift 10s ease-in-out infinite alternate; will-change: translate; }
  .c365-motion-pulse { animation: c365Pulse 4.5s ease-in-out infinite; will-change: opacity, scale; }
  .c365-motion-card { animation: c365Card 9s ease-in-out infinite alternate; will-change: translate; }

  /* Three-artwork Live Commerce journey carousel. The selected image is the only
     full-size, crisp card; the other two remain visible as quieter side cards. */
  .c365-journey-carousel-section {
    position:relative; min-height:100svh; display:flex; align-items:center;
    box-sizing:border-box; overflow:hidden; isolation:isolate;
    padding:clamp(38px,5.2vw,72px) clamp(18px,5.5vw,78px);
    color:#f7f5f4; background:#080808;
  }
  .c365-journey-carousel-ambient {
    position:absolute; inset:0; z-index:-1; pointer-events:none;
    background:radial-gradient(ellipse at 29% 52%,rgba(204,0,51,.17),transparent 43%),
      radial-gradient(ellipse at 92% 8%,rgba(255,255,255,.055),transparent 34%),
      linear-gradient(115deg,rgba(255,255,255,.018),transparent 56%);
  }
  .c365-journey-carousel-shell { width:min(1440px,100%); margin:0 auto; }
  .c365-journey-topline {
    display:flex; align-items:center; justify-content:space-between; gap:18px;
    margin:0 0 clamp(26px,4.2vw,54px);
  }
  .c365-journey-brand {
    display:flex; align-items:center; gap:13px; color:#fff;
    font-size:clamp(18px,2vw,27px); font-weight:500; letter-spacing:.16em;
  }
  .c365-journey-brand-mark {
    display:inline-flex; align-items:center; justify-content:center;
    width:27px; height:27px; border:2px solid #CC0033; border-radius:50%;
    color:#CC0033; font-size:12px; font-weight:900; letter-spacing:0;
  }
  .c365-journey-topline-note {
    margin:0; color:rgba(255,255,255,.4); font-size:9px;
    font-weight:800; letter-spacing:.22em; text-align:right;
  }
  .c365-journey-layout {
    display:grid; grid-template-columns:minmax(0,1.42fr) minmax(285px,.78fr);
    align-items:center; gap:clamp(24px,4.8vw,70px);
  }
  .c365-journey-visual { min-width:0; }
  .c365-journey-gallery {
    position:relative; width:100%; aspect-ratio:2.08 / 1; min-height:270px;
    overflow:hidden; perspective:1300px; isolation:isolate;
  }
  .c365-journey-artwork {
    position:absolute; top:50%; left:50%; display:block; width:76%; max-width:790px;
    aspect-ratio:16 / 9; padding:0; overflow:hidden; box-sizing:border-box;
    border:1px solid rgba(255,255,255,.16); border-radius:clamp(13px,2vw,24px);
    background:#151515; box-shadow:0 22px 65px rgba(0,0,0,.42);
    cursor:pointer; transform-origin:center center;
    transition:transform 1050ms cubic-bezier(.2,.78,.2,1), opacity 850ms ease,
      filter 850ms ease, box-shadow 850ms ease, border-color 850ms ease;
    -webkit-tap-highlight-color:transparent;
  }
  .c365-journey-artwork img {
    display:block; width:100%; height:100%; object-fit:cover; object-position:center;
    user-select:none; -webkit-user-drag:none;
  }
  .c365-journey-artwork.is-active {
    z-index:3; opacity:1; filter:none;
    transform:translate(-50%,-50%) scale(1) rotateY(0deg);
    border-color:rgba(255,255,255,.62);
    box-shadow:0 27px 78px rgba(0,0,0,.56),0 0 38px rgba(204,0,51,.13);
    cursor:default;
  }
  .c365-journey-artwork.is-prev {
    z-index:1; opacity:.66; filter:blur(1.2px) brightness(.63) saturate(.78);
    transform:translate(calc(-50% - 73%),-50%) scale(.77) rotateY(17deg);
    border-color:rgba(255,255,255,.22);
  }
  .c365-journey-artwork.is-next {
    z-index:1; opacity:.66; filter:blur(1.2px) brightness(.63) saturate(.78);
    transform:translate(calc(-50% + 73%),-50%) scale(.77) rotateY(-17deg);
    border-color:rgba(255,255,255,.22);
  }
  .c365-journey-artwork.is-prev:hover,.c365-journey-artwork.is-next:hover {
    opacity:.84; filter:blur(.45px) brightness(.82) saturate(.9);
  }
  .c365-journey-artwork:focus-visible,.c365-journey-control:focus-visible,
  .c365-journey-dot:focus-visible,.c365-journey-course:focus-visible,
  .c365-journey-index-link:focus-visible {
    outline:2px solid #E94B6A; outline-offset:4px;
  }
  .c365-journey-controls {
    display:flex; align-items:center; justify-content:center; gap:18px;
    margin-top:clamp(16px,2vw,24px);
  }
  .c365-journey-control {
    display:inline-flex; align-items:center; justify-content:center;
    width:36px; height:36px; border:1px solid rgba(255,255,255,.2);
    border-radius:50%; color:rgba(255,255,255,.78); background:rgba(255,255,255,.035);
    cursor:pointer; transition:background .2s ease,border-color .2s ease,color .2s ease;
  }
  .c365-journey-control:hover { color:#fff; border-color:#CC0033; background:rgba(204,0,51,.14); }
  .c365-journey-dots { display:flex; align-items:center; gap:9px; }
  .c365-journey-dot {
    width:7px; height:7px; padding:0; border:0; border-radius:50%;
    background:rgba(255,255,255,.28); cursor:pointer;
    transition:width .35s ease,background .35s ease,border-radius .35s ease;
  }
  .c365-journey-dot[aria-pressed="true"] { width:25px; border-radius:8px; background:#CC0033; }
  .c365-journey-count {
    min-width:44px; color:rgba(255,255,255,.48); font-size:10px;
    font-weight:800; letter-spacing:.16em; font-variant-numeric:tabular-nums;
  }
  .c365-journey-details { min-width:0; }
  .c365-journey-copy { animation:c365JourneyCopyIn 650ms cubic-bezier(.2,.75,.2,1) both; }
  .c365-journey-kicker {
    margin:0; color:rgba(255,255,255,.5); font-size:9px;
    font-weight:900; letter-spacing:.25em; text-transform:uppercase;
  }
  .c365-journey-kicker span { margin-left:8px; color:#CC0033; }
  .c365-journey-title {
    margin:12px 0 0; color:#fff; font-size:clamp(28px,3.1vw,43px);
    line-height:1.02; font-weight:900; letter-spacing:-.045em; text-transform:uppercase;
  }
  .c365-journey-title span { color:#CC0033; }
  .c365-journey-description {
    max-width:430px; margin:13px 0 0; color:rgba(255,255,255,.78);
    font-size:clamp(14px,1.2vw,17px); line-height:1.85; font-weight:500;
  }
  .c365-journey-course-list {
    display:grid; gap:13px; margin-top:clamp(24px,3vw,38px);
  }
  .c365-journey-course {
    display:grid; grid-template-columns:3px minmax(0,1fr); gap:13px;
    align-items:stretch; padding:4px 0 5px; color:#fff; text-decoration:none;
    transition:transform .25s ease;
  }
  .c365-journey-course:hover { transform:translateX(4px); }
  .c365-journey-course-rule { display:block; width:2px; background:#CC0033; }
  .c365-journey-course-name {
    margin:0; color:#fff; font-size:clamp(15px,1.35vw,19px);
    line-height:1.25; font-weight:850; letter-spacing:.035em;
  }
  .c365-journey-course-subtitle {
    margin:4px 0 0; color:rgba(255,255,255,.6); font-size:10px;
    line-height:1.5; font-weight:600; letter-spacing:.1em;
  }
  .c365-journey-course-cta {
    display:inline-flex; align-items:center; gap:6px; margin-top:7px;
    color:rgba(255,255,255,.7); font-size:11px; text-decoration:underline;
    text-decoration-color:rgba(255,255,255,.3); text-underline-offset:4px;
  }
  .c365-journey-index {
    display:flex; flex-wrap:wrap; gap:13px 20px;
    margin-top:clamp(21px,2.7vw,34px); padding-top:17px;
    border-top:1px solid rgba(255,255,255,.13);
  }
  .c365-journey-index-link { display:grid; gap:3px; color:rgba(255,255,255,.8); text-decoration:none; }
  .c365-journey-index-link strong { font-size:9px; letter-spacing:.14em; }
  .c365-journey-index-link span { color:rgba(255,255,255,.42); font-size:8px; letter-spacing:.08em; }
  .c365-journey-index-link:hover strong { color:#fff; }
  @keyframes c365JourneyCopyIn {
    from { opacity:0; transform:translate3d(0,12px,0); }
    to { opacity:1; transform:translate3d(0,0,0); }
  }
  @media (max-width:1050px) {
    .c365-journey-layout { grid-template-columns:minmax(0,1.2fr) minmax(260px,.8fr); gap:28px; }
    .c365-journey-gallery { aspect-ratio:1.8 / 1; }
    .c365-journey-artwork { width:82%; }
  }
  @media (max-width:820px) {
    .c365-journey-carousel-section { min-height:auto; padding-top:46px; padding-bottom:52px; }
    .c365-journey-topline { margin-bottom:28px; }
    .c365-journey-layout { grid-template-columns:minmax(0,1fr); gap:clamp(25px,5vw,38px); }
    .c365-journey-gallery { width:min(100%,850px); margin:0 auto; aspect-ratio:2 / 1; min-height:225px; }
    .c365-journey-artwork { width:78%; }
    .c365-journey-details { width:min(100%,760px); margin:0 auto; }
    .c365-journey-description { max-width:620px; }
    .c365-journey-course-list { grid-template-columns:repeat(2,minmax(0,1fr)); gap:16px; }
    .c365-journey-index { justify-content:flex-start; }
  }
  @media (max-width:520px) {
    .c365-journey-carousel-section { padding:34px 16px 42px; }
    .c365-journey-topline { align-items:flex-start; margin-bottom:21px; }
    .c365-journey-brand { gap:9px; font-size:16px; letter-spacing:.12em; }
    .c365-journey-brand-mark { width:23px; height:23px; font-size:10px; }
    .c365-journey-topline-note { max-width:120px; font-size:7px; line-height:1.6; }
    .c365-journey-gallery { aspect-ratio:1.65 / 1; min-height:195px; }
    .c365-journey-artwork { width:83%; border-radius:12px; }
    .c365-journey-artwork.is-prev { transform:translate(calc(-50% - 74%),-50%) scale(.76) rotateY(17deg); }
    .c365-journey-artwork.is-next { transform:translate(calc(-50% + 74%),-50%) scale(.76) rotateY(-17deg); }
    .c365-journey-controls { gap:13px; margin-top:13px; }
    .c365-journey-control { width:32px; height:32px; }
    .c365-journey-title { margin-top:9px; font-size:29px; }
    .c365-journey-description { margin-top:10px; font-size:14px; line-height:1.7; }
    .c365-journey-course-list { grid-template-columns:minmax(0,1fr); gap:11px; margin-top:20px; }
    .c365-journey-course-name { font-size:16px; }
    .c365-journey-index { gap:12px 18px; margin-top:20px; padding-top:14px; }
  }
  @media (prefers-reduced-motion:reduce) {
    .c365-journey-artwork,.c365-journey-control,.c365-journey-dot,.c365-journey-course,
    .c365-journey-copy { transition:none !important; animation:none !important; }
  }

  /* Motion vocabulary: different cadence per scene, not one formula for all 13. */
  [data-scene="1"] { --scene-content-delay: 360ms; }
  [data-scene="2"] { --scene-content-delay: 0ms; }
  [data-scene="4"] { --scene-content-delay: 420ms; }
  [data-scene="5"] { --scene-content-delay: 880ms; }
  [data-scene="6"] { --scene-content-delay: 420ms; }
  [data-scene="10"] { --scene-content-delay: 0ms; }
  [data-scene="11"] { --scene-content-delay: 520ms; }

  [data-scene="1"] .c365-scene-bg-reveal,
  [data-scene="11"] .c365-scene-bg-reveal { transition-duration: 1.65s, 1.8s; }
  [data-scene="2"] .c365-scene-bg-reveal { transition-duration: 1.25s, 1.35s; }
  [data-scene="4"] .c365-scene-bg-reveal { transition-duration: 1.45s, 1.65s; }
  [data-scene="5"] .c365-scene-bg-reveal { transition-delay: 200ms; transition-duration: 1.3s, 1.55s; }
  [data-scene="6"] .c365-scene-bg-reveal { transition-duration: 1.15s, 1.35s; }
  [data-scene="10"] .c365-scene-bg-reveal { transition-duration: 2.1s, 2.2s; }

  @keyframes c365BgFloat { from { transform: scale(1); } to { transform: scale(1.025) translate3d(-0.35%, -0.25%, 0); } }
  @keyframes c365BgFloatSlow { from { transform: scale(1); } to { transform: scale(1.018) translate3d(0.25%, -0.2%, 0); } }
  @keyframes c365Float { from { translate: 0 0; } to { translate: 0 -7px; } }
  @keyframes c365FloatSlow { from { translate: 0 0; } to { translate: 0 -4px; } }
  @keyframes c365Drift { from { translate: 0 0; } to { translate: 5px -3px; } }
  @keyframes c365Pulse { 0%,100% { opacity: .84; scale: 1; } 50% { opacity: 1; scale: 1.015; } }
  @keyframes c365Card { from { translate: 0 0; } to { translate: 0 -5px; } }

  @media (prefers-reduced-motion: reduce) {
    .c365-scene-bg-reveal, .c365-motion-bg, .c365-motion-bg-slow, .c365-motion-float, .c365-motion-float-slow, .c365-motion-drift, .c365-motion-pulse, .c365-motion-card {
      animation: none !important; transition: none !important; will-change: auto; opacity: 1 !important; transform: none !important;
    }
  }
`;



/* ════════════════════════════════════════════
   HOME
════════════════════════════════════════════ */
export default function Home() {
  useAOS();
  useSceneReveal();

  // Home is a black-background page throughout — match the shared CourseNavbar
  // to it the same way every other dark page does (Contact, Articles, ...),
  // instead of leaving it on the default light theme's white bar.
  useEffect(() => {
    document.documentElement.classList.add('dark');
    return () => document.documentElement.classList.remove('dark');
  }, []);

  const problemBgRef = useParallax(0.13);
  const journeyBgRef = useParallax(0.13);

  // เพิ่ม parallax ให้ BG ที่เคยนิ่งสนิท (ยกเว้น §2 และ §10 ตามสเปก — ปล่อยให้นิ่งเพื่อให้อ่านง่าย)
  const familyBgRef  = useParallax(0.08);   // §6  Team-work1.jpg

  const journeyCarouselRef = useRef<HTMLElement>(null);
  const [activeJourneyIndex, setActiveJourneyIndex] = useState(0);
  const [isJourneyPaused, setIsJourneyPaused] = useState(false);
  const [isJourneyInView, setIsJourneyInView] = useState(false);
  const activeJourneyStage = JOURNEY_STAGES[activeJourneyIndex];

  // Rotate only while this section is visible. Respect reduced-motion settings,
  // and pause while a visitor is interacting with the carousel.
  useEffect(() => {
    const section = journeyCarouselRef.current;
    if (!section) return;
    if (typeof IntersectionObserver === 'undefined') {
      setIsJourneyInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setIsJourneyInView(entry.isIntersecting),
      { threshold: 0.12 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!isJourneyInView || isJourneyPaused || reduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveJourneyIndex((current) => (current + 1) % JOURNEY_STAGES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isJourneyInView, isJourneyPaused, activeJourneyIndex]);

  return (
    <main className="home-scroll" style={{ background: '#0a0a0a', overflowX: 'hidden', fontSize: '18px' }}>
      <style>{MOTION_CSS}</style>
      {/* Heading-hover thickness/position touch-ups for THIS page's own
          headings — added as a separate block, MOTION_CSS above is
          untouched. .c365-h-thick only bumps the shared ::after bar from
          2px to 3px for headings confirmed (by measuring rendered width
          against the underline width) to already be positioned correctly.
          .c365-h-nodefault turns the default hover/underline off for a
          heading that needs a different treatment instead (paired with a
          .heading-hover span placed precisely on the line that needs it) —
          used once below, on the "YOUR JOURNEY / STARTS HERE." heading,
          whose two lines differ enough in width (708px vs 659px) that the
          shared rule overshot the second line by ~49px on hover. Neither
          rule edits src/index.css's shared selector, so no other heading
          on this site is affected. */}
      <style>{`
        .c365-h-thick::after { height: 3px !important; }
        .c365-h-nodefault::after { content: none !important; }
        .c365-h-nodefault:hover { color: inherit !important; }
      `}</style>
      <SEOHead
        title="Creatr365 — A Creative House for the Future of Live Commerce"
        description="ประเทศไทยครองอันดับ 1 ของโลกด้านการซื้อสินค้าออนไลน์รายสัปดาห์ (66.6%) — Creatr365 พัฒนาโฮสต์ไลฟ์คอมเมิร์ซมืออาชีพด้วยหลักจิตวิทยา ข้อมูล และการสื่อสาร Be a Creator, Not a Consumer."
        url="https://c365.ideas365.space/"
      />
<CourseNavbar />
      {/* ══════════════════════════════════════
          §1  HERO — extracted to its own component
          (src/components/home/HeroSection.tsx). Fully self-contained:
          its own motion loop, its own <style> for its own class names.
          Nothing else in this file reads or writes anything inside it.
      ══════════════════════════════════════ */}
      <HeroSection />

      {/* ══════════════════════════════════════
          §2  STATS / MARKET DATA
          BG: graph-section2.png เต็มหน้า 100vh
          ไม่มีอะไรทับ ไม่ filter ไม่ overlay เลย
          รูปมีข้อมูลครบในตัวเอง
      ══════════════════════════════════════ */}
      <section className="c365-scene" data-scene="2" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div className="c365-scene-bg-reveal">
<img
          className="c365-motion-bg-slow" src="/images/graph-section2.png"
          alt="Live-Streaming E-Commerce Market Data"
          style={{ width: '100%', height: '100vh', objectFit: 'contain', display: 'block' }}
        />
</div>
      </section>

      {/* ══════════════════════════════════════
          §3  อยากร่วมงานกับแบรนด์ใหญ่?
          BG: สีพื้น #1a1a1a ไม่มีรูป BG
          แถวบน: brand1.png (4 กรอบ) slide-in from left
          แถวล่าง: brand2.png (3 กรอบ) slide-in from right
      ══════════════════════════════════════ */}
      {/* §3 — extracted to its own component (src/components/home/BrandFitSection.tsx).
          Same heading/subtitle/CTAs as before; the 2 banner images are replaced
          with the 7-card grid. Fully self-contained, own <style>, own class names. */}
      <BrandFitSection />

      {/* ═════════════════════════════════════
          §4  เป็นเหมือนกันไหม ?
      ═════════════════════════════════════ */}
      <section className="c365-scene" data-scene="4" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        {/* BG */}
        <div className="c365-scene-bg-reveal">
<img
          className="c365-motion-bg-slow" src="/images/ringlight-back1.png"
          alt=""
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'left center'
          }}
        />
</div>

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: '1320px',
            margin: '0 auto',
            padding: 'clamp(60px,8vw,100px) clamp(20px,4vw,48px)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            alignItems: 'center',
            minHeight: '100vh',
            gap: '40px'
          }}
        >
          {/* LEFT — empty, background shows through */}
          <div />

          {/* RIGHT — TEXT */}
          <div style={{ maxWidth: '560px', marginLeft: 'auto' }}>
            <h2
              data-aos="fade-up"
              className="c365-motion-drift c365-h-thick"
              style={{
                fontSize: 'clamp(2.4rem,5vw,4rem)',
                fontWeight: 900,
                color: '#fff',
                marginBottom: '40px',
                lineHeight: 1.05
              }}
            >
              เป็นเหมือนกันไหม ?
            </h2>

            {[
              'ไลฟ์แล้วไม่มีคนดู? ไม่มีคนแชร์?',
              'ทำยังไงให้คนอยู่ต่อ? ปิดการขายยังไง?',
              'ต้องใช้สคริปต์หรือเทคนิคอะไรดี?',
              'จะพูดอย่างไรเพื่อให้เกิดรายรับในไลฟ์?'
            ].map((q, i) => (
              <div
                key={i}
                data-aos="fade-up"
                data-aos-delay={String(i * 80 + 100)}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '14px',
                  marginBottom: '18px'
                }}
              >
                <div
                  className="float-y"
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    background: RED,
                    marginTop: '10px',
                    flexShrink: 0
                  }}
                />
                <p
                  style={{
                    fontSize: 'clamp(15px,2vw,19px)',
                    fontWeight: 500,
                    color: '#fff',
                    lineHeight: 1.55
                  }}
                >
                  {q}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═════════════════════════════════════
          §5  เพราะเราเจอปัญหามาก่อน
      ═════════════════════════════════════ */}
      <section className="c365-scene" data-scene="5" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        {/* BG Parallax */}
        <div
          ref={problemBgRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            willChange: 'transform'
          }}
        >
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/problem-up.png"
            alt=""
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'center'
            }}
          />
</div>
        </div>

        <div
          style={{
            position: 'relative',
            zIndex: 1,
            maxWidth: '1320px',
            margin: '0 auto',
            padding: 'clamp(60px,8vw,100px) clamp(20px,4vw,48px)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            minHeight: '100vh',
            alignItems: 'center',
            gap: '40px'
          }}
        >
          {/* LEFT */}
          <div data-aos="fade-up">
            <h2
              className="c365-motion-drift c365-h-thick"
              style={{
                fontSize: 'clamp(1.8rem,3.8vw,3rem)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.2,
                marginBottom: '20px'
              }}
            >
              ทุกคอร์สการเรียนรู้
              <br />
              <span style={{ color: RED }}>สร้างจากประสบการณ์จริง</span>
            </h2>

            <div style={{ borderLeft: `2px solid ${RED}55`, paddingLeft: '18px' }}>
              <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.85 }}>
                ด้วยพื้นฐานความเข้าใจในปัญหา
              </p>
              <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.85 }}>
                และถอดทุกประสบการณ์จริงจากอาชีพ Live Commerce
              </p>
              <p style={{ color: 'rgba(255,255,255,0.75)', lineHeight: 1.85 }}>
                มาสร้างเป็นเนื้อหาการเรียนรู้ที่ครบในทุกมิติ
              </p>
            </div>
          </div>

          {/* RIGHT — bottom aligned text, เลื่อนเข้าจากขวาให้สวนทางกับฝั่งซ้าย */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              alignItems: 'flex-end',
              height: '100%',
              paddingBottom: '24vh',
              textAlign: 'right'
            }}
          >
            <h2
              data-aos="fade-left"
              className="c365-motion-float-slow c365-h-thick"
              data-aos-delay="150"
              style={{
                fontSize: 'clamp(1.8rem,3.8vw,3rem)',
                fontWeight: 900,
                color: '#fff',
                lineHeight: 1.2
              }}
            >
              <span style={{ whiteSpace: 'nowrap' }}>เพราะเราเคยเจอปัญหามาก่อน</span>
            </h2>
          </div>
        </div>

        {/* บรรทัดสุดท้าย — ยึดขอบล่างสุดของ BG, ขนาดใหญ่ขึ้น */}
        <p
          data-aos="fade-up"
          data-aos-delay="300"
          style={{
            position: 'absolute',
            bottom: 'clamp(28px,4.5vw,56px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1,
            width: '100%',
            maxWidth: '880px',
            padding: '0 24px',
            fontSize: 'clamp(15px,1.8vw,20px)',
            lineHeight: 1.8,
            color: 'rgba(255,255,255,0.55)',
            textAlign: 'center'
          }}
        >
          หากคุณต้องการ{' '}
          <strong style={{ color: '#fff', fontWeight: 700 }}>เรียนแค่ทฤษฎีการไลฟ์</strong>{' '}
          หรือ<strong style={{ color: '#fff', fontWeight: 700 }}>การสอนแบบจับมือทํา</strong>{' '}
          <strong style={{ color: '#fff', fontWeight: 800 }}> ที่นี่…ไม่ใช่ของคุณ</strong>
        </p>
      </section>
       
      {/* ═════════════════════════════════════
          §6  THE NEXT STEP
          Audience qualification + four existing framed learning formats.
      ═════════════════════════════════════ */}
      <section className="c365-scene c365-s6-section" data-scene="6" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div ref={familyBgRef} className="c365-s6-background" aria-hidden="true">
          <div className="c365-scene-bg-reveal">
            <img
              className="c365-motion-bg-slow"
              src="/images/Team-work1.jpg"
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'left center' }}
            />
          </div>
        </div>
        <div className="c365-s6-overlay" aria-hidden="true" />

        <div className="c365-s6-shell">
          <header className="c365-s6-intro" data-aos="fade-up">
            <p className="c365-s6-kicker"><span>06</span> / THE NEXT STEP</p>
            <h2 className="c365-s6-main-title">
              คุณไม่จำเป็นต้องเสียเงินเพื่อแลกกับการได้รู้แค่ว่า “จะต้อง..เปิดไลฟ์อย่างไร”
            </h2>
            <p className="c365-s6-intro-copy">
              หากคุณอาจต้องการแค่ไลฟ์ขายสินค้าของตัวเองเป็นครั้งคราว/ไม่ได้ต้องการทำอาชีพไลฟ์ขายของเป็นอาชีพจริงจัง เพราะความรู้บางอย่าง...ก็มีให้เรียนฟรีเยอะแยะ ในโลกออนไลน์
            </p>
          </header>

          <div className="c365-family-row" aria-label="Creatr365 learning formats">
            {[
              '/images/pro-course-online.png',
              '/images/pro-workshop-liveclass.png',
              '/images/pro-AI-tech.png',
              '/images/pro-community.png'
            ].map((src, i) => (
              <div
                key={src}
                className="c365-family-card"
                data-aos="zoom-in"
                data-aos-delay={String(i * 100 + 80)}
                style={{ ['--card-index' as any]: i }}
              >
                <span className="c365-family-card-index">0{i + 1}</span>
                <div className="c365-family-card-inner">
                  <img src={src} alt="" loading="lazy" decoding="async" />
                </div>
                <span className="c365-family-card-edge" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div className="c365-s6-intentions">
            <div className="c365-s6-question-heading" data-aos="fade-up">
              <p className="c365-s6-kicker">IF YOU SEE YOURSELF HERE</p>
              <h3>ถ้าคุณกำลังมีความคิดว่า...........</h3>
            </div>

            <div className="c365-s6-question-grid">
              {[
                'ฉันอยากเป็นแม่ค้าขายของในไลฟ์ เป็น Live Host',
                'ฉันอยากให้แบรนด์ดังๆจ้างฉันไปไลฟ์เยอะๆ',
                'ฉันอยากมีรายได้จากการไลฟ์ขายของอย่างจริงจัง',
                'ฉันอยากทำให้ไลฟ์สร้างผลลัพธ์ได้อย่างสม่ำเสมอมันต้องทำยังไง',
                'ฉันอยากรู้ว่าพวกตัวเลขหลังจบไลฟ์ มันบอกไหมว่าทำไมไลฟ์รอบนี้มันขายไม่ดี/ไม่ได้เลย',
                'ฉันอยากเติบโตจาก Host ในวันนี้ก่อน แล้วค่อยพัฒนาไปเป็นคนวางแผนหรือบริหารระบบ Live Commerce',
                'แล้วมันต้องทำยังไง ?  ใช้วิธีไหนที่จะทำให้คนดูเค้าไว้วาางใจมากพอที่มาะซื้อของในไลฟ์กับฉัน'
              ].map((q, i) => (
                <div className="c365-s6-question" key={i} data-aos="fade-up" data-aos-delay={String(55 * i)}>
                  <span className="c365-s6-question-number">{String(i + 1).padStart(2, '0')}</span>
                  <p>{q}</p>
                </div>
              ))}
            </div>

            <p className="c365-s6-closing" data-aos="fade-up">
              นี่คือจุดที่การลงทุนกับความรู้และเข้ามาเป็นLive Host กับครอบครัว-Creatr365
            </p>
          </div>

          <div className="c365-s6-marquee" aria-label="Free learning resources">
            <div className="c365-s6-marquee-track">
              {Array(4).fill(['Free Template', 'Free Ebook', 'Free Guide', 'Free Form', 'Free Checklist']).flat().map((item, i) => (
                <span key={`${item}-${i}`}><i />{item}</span>
              ))}
            </div>
          </div>
        </div>

        <style>{`
          .c365-s6-section { background:#080808; color:#fff; isolation:isolate; }
          .c365-s6-background { position:absolute; inset:-3% 0; z-index:-2; opacity:.15; pointer-events:none; }
          .c365-s6-background img { filter:grayscale(1) contrast(1.08); }
          .c365-s6-overlay { position:absolute; inset:0; z-index:-1; pointer-events:none; background:linear-gradient(110deg,rgba(5,5,5,.96),rgba(5,5,5,.9) 52%,rgba(5,5,5,.96)); }
          .c365-s6-shell { position:relative; z-index:1; width:min(1320px,100%); margin:0 auto; padding:clamp(54px,6vw,76px) clamp(20px,4vw,52px) 30px; box-sizing:border-box; }
          .c365-s6-intro { max-width:1060px; margin:0 auto; }
          .c365-s6-kicker { margin:0; color:rgba(255,255,255,.48); font-size:9px; font-weight:900; letter-spacing:.3em; text-transform:uppercase; }
          .c365-s6-kicker span { color:#CC0033; }
          .c365-s6-main-title { margin:14px 0 0; max-width:1000px; color:#fff; font-size:clamp(22px,2.3vw,32px); line-height:1.38; font-weight:850; letter-spacing:-.025em; }
          .c365-s6-intro-copy { max-width:1000px; margin:12px 0 0; color:rgba(255,255,255,.7); font-size:clamp(13px,1.12vw,15px); line-height:1.8; }
          .c365-family-row { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:clamp(10px,1.25vw,16px); margin:clamp(24px,3vw,38px) 0 clamp(34px,4vw,52px); perspective:1200px; }
          .c365-family-card { position:relative; min-width:0; aspect-ratio:1.42 / 1; padding:9px; border:1px solid rgba(255,255,255,.2); border-radius:9px; overflow:hidden; background:linear-gradient(145deg,rgba(255,255,255,.09),rgba(255,255,255,.025)); box-shadow:0 12px 30px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.08); transform-style:preserve-3d; transition:transform .55s cubic-bezier(.16,1,.3,1),border-color .4s ease,box-shadow .4s ease; }
          .c365-family-card:hover { z-index:3; transform:perspective(1000px) rotateX(2deg) rotateY(-3deg) translate3d(0,-6px,10px); border-color:rgba(204,0,51,.75); box-shadow:0 20px 40px rgba(0,0,0,.42),0 0 0 1px rgba(204,0,51,.1); }
          .c365-family-card-index { position:absolute; z-index:2; top:12px; left:14px; color:rgba(255,255,255,.5); font-size:8px; font-weight:900; letter-spacing:.18em; transform:translateZ(18px); }
          .c365-family-card-inner { position:relative; width:100%; height:100%; display:flex; align-items:center; justify-content:center; overflow:hidden; border-radius:5px; background:rgba(0,0,0,.12); transform:translateZ(12px); }
          .c365-family-card-inner img { display:block; width:100%; height:100%; object-fit:contain; object-position:center; }
          .c365-family-card-edge { position:absolute; left:9px; right:9px; bottom:7px; height:2px; background:linear-gradient(90deg,transparent,#CC0033 50%,transparent); opacity:.7; }
          [data-scene="6"].is-visible .c365-family-card { animation:c365FamilyCardIn .75s cubic-bezier(.16,1,.3,1) both; animation-delay:calc(var(--card-index,0) * 100ms); }
          .c365-s6-intentions { border-top:1px solid rgba(255,255,255,.16); padding-top:clamp(22px,2.6vw,32px); }
          .c365-s6-question-heading { margin-bottom:12px; }
          .c365-s6-question-heading h3 { margin:8px 0 0; color:#fff; font-size:clamp(19px,2vw,26px); line-height:1.3; font-weight:800; letter-spacing:-.02em; }
          .c365-s6-question-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:clamp(22px,3.6vw,48px); }
          .c365-s6-question { display:grid; grid-template-columns:24px minmax(0,1fr); gap:10px; align-items:start; padding:13px 0; border-bottom:1px solid rgba(255,255,255,.1); }
          .c365-s6-question-number { padding-top:3px; color:#CC0033; font-size:9px; font-weight:900; letter-spacing:.12em; }
          .c365-s6-question p { margin:0; color:rgba(255,255,255,.82); font-size:clamp(13px,1.08vw,15px); line-height:1.7; }
          .c365-s6-closing { margin:clamp(22px,2.8vw,34px) 0 0; padding:15px 0 15px 16px; border-left:2px solid #CC0033; color:#fff; font-size:clamp(15px,1.45vw,19px); line-height:1.55; font-weight:800; }
          .c365-s6-marquee { overflow:hidden; margin:24px calc(clamp(20px,4vw,52px) * -1) 0; padding:11px 0; border-top:1px solid rgba(255,255,255,.08); border-bottom:1px solid rgba(255,255,255,.08); background:rgba(0,0,0,.34); }
          .c365-s6-marquee-track { display:flex; width:max-content; gap:42px; white-space:nowrap; animation:marqueeRun 30s linear infinite; }
          .c365-s6-marquee-track span { display:inline-flex; align-items:center; gap:9px; color:rgba(255,255,255,.66); font-size:10px; font-weight:800; letter-spacing:.18em; text-transform:uppercase; }
          .c365-s6-marquee-track i { display:block; width:4px; height:4px; border-radius:50%; background:#CC0033; }
          @keyframes c365FamilyCardIn { from { opacity:0; transform:perspective(1000px) rotateY(-8deg) translate3d(0,14px,-12px); filter:blur(3px); } to { opacity:1; transform:perspective(1000px) rotateY(0) translate3d(0,0,0); filter:blur(0); } }
          @media (max-width:900px) { .c365-family-row { grid-template-columns:repeat(2,minmax(0,1fr)); gap:12px; } .c365-family-card { aspect-ratio:1.5 / 1; } }
          @media (max-width:640px) { .c365-s6-shell { padding:48px 18px 24px; } .c365-s6-main-title { font-size:clamp(20px,5.5vw,26px); } .c365-s6-intro-copy { font-size:13px; } .c365-s6-question-grid { grid-template-columns:minmax(0,1fr); } .c365-family-row { gap:9px; margin:22px 0 28px; } .c365-family-card { padding:6px; border-radius:7px; aspect-ratio:1.28 / 1; } .c365-family-card-index { top:8px; left:10px; } .c365-s6-closing { font-size:15px; } }
          @media (prefers-reduced-motion:reduce) { [data-scene="6"].is-visible .c365-family-card,.c365-s6-marquee-track { animation:none !important; } .c365-family-card { transition:none !important; } }
        `}</style>
      </section>

      {/* ═══════════════════════════════════════════════════════════════
          §7–9  THE REAL JOURNEY — three-image album-style carousel
          Images / copy / course links move together as one mapped stage.
      ═══════════════════════════════════════════════════════════════ */}
      <section
        ref={journeyCarouselRef}
        className="c365-scene c365-journey-carousel-section"
        data-scene="7"
        aria-label="The Real Journey — Live Commerce learning pathway"
      >
        <div className="c365-journey-carousel-ambient" aria-hidden="true" />
        <div className="c365-journey-carousel-shell">
          <header className="c365-journey-topline">
            <div className="c365-journey-brand">
              <span className="c365-journey-brand-mark" aria-hidden="true">▶</span>
              <span>THE REAL JOURNEY</span>
            </div>
            <p className="c365-journey-topline-note">A PROFESSIONAL LIVE COMMERCE PATHWAY</p>
          </header>

          <div
            className="c365-journey-layout"
            onMouseEnter={() => setIsJourneyPaused(true)}
            onMouseLeave={() => setIsJourneyPaused(false)}
            onFocusCapture={() => setIsJourneyPaused(true)}
            onBlurCapture={(event) => {
              const nextTarget = event.relatedTarget as Node | null;
              if (!event.currentTarget.contains(nextTarget)) setIsJourneyPaused(false);
            }}
          >
            <div className="c365-journey-visual">
              <div className="c365-journey-gallery" aria-label="เลือกภาพเส้นทางการเรียนรู้">
                {JOURNEY_STAGES.map((stage, index) => {
                  const relativePosition = (index - activeJourneyIndex + JOURNEY_STAGES.length) % JOURNEY_STAGES.length;
                  const positionClass = relativePosition === 0 ? 'is-active' : relativePosition === 1 ? 'is-next' : 'is-prev';
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      className={`c365-journey-artwork ${positionClass}`}
                      onClick={() => setActiveJourneyIndex(index)}
                      aria-label={`แสดงขั้นตอนที่ ${stage.step}: Live to ${stage.title.toLowerCase()}`}
                      aria-pressed={index === activeJourneyIndex}
                    >
                      <img src={stage.image} alt={stage.imageAlt} loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
                    </button>
                  );
                })}
              </div>

              <div className="c365-journey-controls" aria-label="ตัวควบคุมภาพเส้นทาง">
                <button
                  type="button"
                  className="c365-journey-control"
                  onClick={() => setActiveJourneyIndex((current) => (current + JOURNEY_STAGES.length - 1) % JOURNEY_STAGES.length)}
                  aria-label="ภาพก่อนหน้า"
                >
                  <ArrowRight size={15} style={{ transform: 'rotate(180deg)' }} aria-hidden="true" />
                </button>
                <div className="c365-journey-dots" role="group" aria-label="เลือกขั้นตอน">
                  {JOURNEY_STAGES.map((stage, index) => (
                    <button
                      key={stage.id}
                      type="button"
                      className="c365-journey-dot"
                      onClick={() => setActiveJourneyIndex(index)}
                      aria-label={`ไปยังขั้นตอน ${stage.step}`}
                      aria-pressed={index === activeJourneyIndex}
                    />
                  ))}
                </div>
                <span className="c365-journey-count">{activeJourneyStage.step}</span>
                <button
                  type="button"
                  className="c365-journey-control"
                  onClick={() => setActiveJourneyIndex((current) => (current + 1) % JOURNEY_STAGES.length)}
                  aria-label="ภาพถัดไป"
                >
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            <aside className="c365-journey-details">
              <div className="c365-journey-copy" key={activeJourneyStage.id}>
                <p className="c365-journey-kicker">THE REAL JOURNEY <span>{activeJourneyStage.step}</span></p>
                <h2 className="c365-journey-title">LIVE TO <span>{activeJourneyStage.title}</span></h2>
                <p className="c365-journey-description">{activeJourneyStage.description}</p>

                <div className="c365-journey-course-list">
                  {activeJourneyStage.courses.map((course) => (
                    <Link key={course.slug} to={`/course/${course.slug}`} className="c365-journey-course">
                      <span className="c365-journey-course-rule" aria-hidden="true" />
                      <span>
                        <span className="c365-journey-course-name">{course.name}</span>
                        <span className="c365-journey-course-subtitle">{course.subtitle}</span>
                        <span className="c365-journey-course-cta">
                          {'availability' in course ? '(coming soon)' : 'เพิ่มเติม'}
                          <ArrowRight size={12} aria-hidden="true" />
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>

                {'journeyLinks' in activeJourneyStage && (
                  <nav className="c365-journey-index" aria-label="หลักสูตรในเส้นทาง THE REAL JOURNEY">
                    {activeJourneyStage.journeyLinks.map((course) => (
                      <Link key={course.slug} to={`/course/${course.slug}`} className="c365-journey-index-link">
                        <strong>{course.name}</strong>
                        <span>{course.subtitle}</span>
                      </Link>
                    ))}
                  </nav>
                )}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          §10  OUR PHILOSOPHY
          User-provided copy only; English labels are visual navigation, not replacement copy.
      ══════════════════════════════════════ */}
      <section className="c365-scene c365-s10-section" data-scene="10">
        <div className="c365-s10-ambient" aria-hidden="true" />
        <div className="c365-s10-shell">
          <div className="c365-s10-editorial">
            <div className="c365-s10-photo-stage" data-aos="fade-left" data-aos-delay="120">
              <div className="c365-s10-photo-frame" aria-hidden="true" />
              <img
                src="/Warm-Professional.png"
                alt="ผู้สอน Creatr365"
                loading="lazy"
                decoding="async"
              />
            </div>

            <article className="c365-s10-copy-block" data-aos="fade-up">
              <p className="c365-s10-opening">
                เป็นเรื่องจริงค่ะ ที่ทุกวันนี้ใคร ๆ ก็สามารถเปิดไลฟ์ขายของได้
              </p>
              <p>
                สำหรับ CREATR365 การเปิดไลฟ์ได้เป็น กับการเป็น Live Commerce ที่มีคุณภาพและมีประสิทธิภาพนั้น เป็นคนละเรื่องกัน
              </p>
              <p>
                เจนไม่อยากให้ CREATR365 เป็นแค่พื้นที่ที่ช่วยให้คนไลฟ์ขายของได้เท่านั้น
              </p>
              <p>
                คนทำงานด้านนี้ไม่ได้มีหน้าที่เพียงพูดขายสินค้า แต่ต้องเข้าใจผู้บริโภค สื่อสารข้อมูลอย่างถูกต้อง มีจรรยาบรรณ รู้กฎของแพลตฟอร์ม ควบคุมสถานการณ์หน้ากล้อง อ่านผลลัพธ์ และทำงานร่วมกับแบรนด์ได้
              </p>
              <p>
                เราไม่ได้บอกว่าทุกคนต้องเรียน และไม่ได้บอกว่าคนที่ไม่ได้เรียนจะขายของไม่เป็น แต่เจนอยากให้คนทำอาชีพนี้รู้ถึงความรับผิดชอบของตัวเอง และภาคภูมิใจในวิชาชีพที่เลือกเดิน
              </p>
              <p className="c365-s10-emphasis">
                เพราะการทำให้ขายได้เป็นเรื่องหนึ่ง แต่การทำให้ดี ถูกต้อง และเติบโตได้อย่างยั่งยืน เป็นอีกเรื่องหนึ่งค่ะ และไม่จำเป็นต้องซื้อคอร์ส ทุกคนสามารถเข้ามาหาความรู้จากพื้นที่ตรงนี้กันได้ฟรี ๆ
              </p>
              <p>
                ส่วนหลักสูตรที่มีค่าใช้จ่าย อยากให้มองว่า คุณไม่ได้จ่ายเงินเพื่อซื้อความสามารถสำเร็จรูป แต่คุณกำลังลงทุนเพื่อพัฒนาความสามารถของตัวเอง
              </p>
              <p>
                ทุกคนมีสิทธิ์เริ่มต้นได้ โดยไม่จำเป็นต้องมีต้นทุนชีวิตเท่ากัน แต่ทุกคนควรมีพื้นที่และโอกาสในการพัฒนาตัวเองให้ดีกว่าเมื่อวาน
              </p>
              <p className="c365-s10-final-statement">
                เพื่อร่วมกันสร้างมาตรฐานให้กับอุตสาหกรรมของคนที่ประกอบอาชีพ Live Commerce นี้ ให้มีคุณภาพ พร้อมก้าวเข้าสู่การเป็นโฮสต์มืออาชีพในระดับ Global — มาเรียนรู้ไปด้วยกันนะคะ
              </p>
            </article>
          </div>
        </div>

        <style>{`
          .c365-s10-section { position:relative; min-height:100vh; overflow:hidden; isolation:isolate; background:#080808; color:#fff; padding:clamp(56px,6.5vw,82px) clamp(20px,6vw,84px) clamp(64px,7vw,90px); box-sizing:border-box; }
          .c365-s10-ambient { position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(ellipse at 18% 18%,rgba(204,0,51,.1),transparent 38%),linear-gradient(135deg,rgba(255,255,255,.015),transparent 52%); }
          .c365-s10-shell { position:relative; width:min(1240px,100%); margin:0 auto; }
          .c365-s10-editorial { display:grid; grid-template-columns:minmax(260px,.72fr) minmax(0,1.28fr); gap:clamp(32px,5vw,76px); align-items:start; }
          .c365-s10-photo-stage { position:sticky; top:clamp(40px,10vh,100px); width:100%; max-width:440px; justify-self:center; padding:10px; box-sizing:border-box; }
          .c365-s10-photo-frame { position:absolute; inset:0 0 0 10px; border:1px solid rgba(255,255,255,.22); transform:rotate(1.5deg); transition:transform .9s cubic-bezier(.16,1,.3,1); }
          [data-scene="10"].is-visible .c365-s10-photo-frame { transform:rotate(0); }
          .c365-s10-photo-stage img { position:relative; display:block; width:100%; height:auto; max-height:680px; object-fit:contain; object-position:center top; }
          .c365-s10-copy-block { min-width:0; }
          .c365-s10-copy-block p { margin:0 0 17px; color:rgba(255,255,255,.82); font-size:clamp(14px,1.08vw,16px); line-height:1.9; }
          .c365-s10-copy-block p:last-child { margin-bottom:0; }
          .c365-s10-copy-block .c365-s10-opening { color:#fff; font-size:clamp(19px,1.8vw,25px); font-weight:850; line-height:1.55; }
          .c365-s10-copy-block .c365-s10-emphasis { color:#fff; font-weight:750; padding-left:16px; border-left:2px solid #CC0033; }
          .c365-s10-final-statement { margin-top:24px !important; padding-top:20px; border-top:2px solid #CC0033; color:#fff !important; font-size:clamp(16px,1.35vw,20px) !important; line-height:1.75 !important; font-weight:800; }
          @media (max-width:900px) { .c365-s10-editorial { grid-template-columns:minmax(0,1fr); } .c365-s10-photo-stage { position:relative; top:auto; max-width:420px; justify-self:center; } .c365-s10-photo-stage img { max-height:560px; } }
          @media (max-width:640px) { .c365-s10-section { padding:48px 18px 62px; } .c365-s10-editorial { gap:28px; } .c365-s10-copy-block p { font-size:14px; line-height:1.85; margin-bottom:15px; } }
          @media (prefers-reduced-motion:reduce) { .c365-s10-photo-frame { transition:none !important; } }
        `}</style>
      </section>

      {/* ══════════════════════════════════════
          §11  JOURNEY / FINAL CHAPTER
          Cinematic chapter frame — image remains the hero,
          typography and CTA act as editorial overlays.
      ══════════════════════════════════════ */}
      <section
        className="c365-scene"
        data-scene="11"
        style={{
          position: 'relative',
          minHeight: '100vh',
          overflow: 'hidden',
          background: '#080808',
          isolation: 'isolate',
        }}
      >
        <div
          ref={journeyBgRef}
          style={{
            position: 'absolute',
            inset: '-4%',
            zIndex: 0,
            willChange: 'transform',
          }}
        >
          <div className="c365-scene-bg-reveal" style={{ position: 'absolute', inset: 0 }}>
            <img
              className="c365-motion-bg"
              src="/images/journey-stairs2.jpg"
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'center',
                display: 'block',
              }}
            />
          </div>
        </div>

        {/* Cinematic contrast layer — deliberately subtle, not a photo filter. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            background: 'linear-gradient(90deg, rgba(8,8,8,.76) 0%, rgba(8,8,8,.24) 44%, rgba(8,8,8,.08) 72%, rgba(8,8,8,.48) 100%), linear-gradient(0deg, rgba(8,8,8,.72) 0%, transparent 32%, rgba(8,8,8,.16) 100%)',
            pointerEvents: 'none',
          }}
        />

        {/* Editorial chapter marker */}
        <div
          data-aos="fade-in"
          style={{
            position: 'absolute',
            top: 'clamp(28px,4vw,58px)',
            left: 'clamp(20px,5vw,76px)',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: 'rgba(255,255,255,.54)',
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: '.32em',
            textTransform: 'uppercase',
          }}
        >
          <span style={{ color: RED }}>11</span>
          <span style={{ width: 42, height: 1, background: 'rgba(255,255,255,.3)' }} />
          <span>FINAL CHAPTER</span>
        </div>

        {/* Main title — treated like a film title, not a website headline. */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            minHeight: '100vh',
            boxSizing: 'border-box',
            padding: 'clamp(100px,13vh,150px) clamp(20px,6vw,90px) clamp(120px,14vh,170px)',
            display: 'flex',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ maxWidth: 760 }}>
            <p
              data-aos="fade-up"
              style={{
                margin: 0,
                color: 'rgba(255,255,255,.62)',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '.42em',
                textTransform: 'uppercase',
              }}
            >
              CONSUMER <span style={{ color: RED }}>→</span> CREATOR
            </p>

            <h2
              data-aos="fade-up"
              data-aos-delay="100"
              className="c365-h-nodefault"
              style={{
                margin: 'clamp(16px,2vw,28px) 0 0',
                color: '#fff',
                fontSize: 'clamp(3.3rem,8.5vw,8.6rem)',
                lineHeight: '.86',
                fontWeight: 900,
                letterSpacing: '-.055em',
                textTransform: 'uppercase',
              }}
            >
              YOUR
              <br />
              JOURNEY
              <br />
              <span style={{ color: RED }}>STARTS HERE.</span>
            </h2>

            <div
              data-aos="fade-up"
              data-aos-delay="220"
              style={{
                marginTop: 'clamp(26px,4vw,48px)',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                maxWidth: 440,
              }}
            >
              <span style={{ width: 3, alignSelf: 'stretch', minHeight: 54, background: RED }} />
              <p
                style={{
                  margin: 0,
                  color: 'rgba(255,255,255,.68)',
                  fontSize: 'clamp(12px,1.1vw,15px)',
                  lineHeight: 1.7,
                  letterSpacing: '.01em',
                }}
              >
                จากคนที่เคยเป็นผู้ชม
                <br />
                สู่คนที่สร้างคุณค่า อิทธิพล และอาชีพของตัวเอง
              </p>
            </div>
          </div>
        </div>

        {/* Small action strip — intentionally secondary to the title. */}
        <div
          data-aos="fade-up"
          data-aos-delay="320"
          style={{
            position: 'absolute',
            right: 'clamp(20px,6vw,80px)',
            bottom: 'clamp(30px,5vw,62px)',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
          }}
        >
          <span
            style={{
              color: 'rgba(255,255,255,.32)',
              fontSize: 9,
              fontWeight: 800,
              letterSpacing: '.28em',
              textTransform: 'uppercase',
            }}
          >
            NEXT / YOUR MOVE
          </span>
          <Link
            to="/courses"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '13px 20px',
              background: RED,
              color: '#fff',
              fontWeight: 800,
              fontSize: 11,
              letterSpacing: '.1em',
              textDecoration: 'none',
              textTransform: 'uppercase',
              borderRadius: 2,
            }}
          >
            เริ่มเส้นทางของคุณ <ArrowRight size={14} />
          </Link>
          <Link
            to="/auth"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '12px 18px',
              border: '1px solid rgba(255,255,255,.24)',
              color: 'rgba(255,255,255,.7)',
              fontWeight: 700,
              fontSize: 10,
              letterSpacing: '.1em',
              textDecoration: 'none',
              textTransform: 'uppercase',
              borderRadius: 2,
            }}
          >
            Free Account
          </Link>
        </div>
      </section>

      {/* ══════════════════════════════════════
          §12  WHY CREATR365 IS DIFFERENT
          Editorial comparison — same source data, new visual grammar.
          No table/card UI: each point reads like a magazine spread.
      ══════════════════════════════════════ */}
      <section
        className="c365-scene"
        data-scene="12"
        style={{
          position: 'relative',
          minHeight: '100vh',
          background: '#080808',
          color: '#fff',
          padding: 'clamp(76px,10vw,140px) clamp(20px,6vw,88px)',
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        {/* Quiet registration line — keeps the section visually connected to the cinematic system. */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 'clamp(26px,4vw,52px)',
            left: 'clamp(20px,6vw,88px)',
            right: 'clamp(20px,6vw,88px)',
            height: 1,
            background: 'rgba(255,255,255,.09)',
          }}
        />

        <div style={{ width: '100%', maxWidth: 1180, margin: '0 auto' }}>
          <div
            data-aos="fade-up"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1fr) minmax(180px,.42fr)',
              gap: 'clamp(28px,7vw,120px)',
              alignItems: 'end',
              marginBottom: 'clamp(54px,8vw,96px)',
            }}
          >
            <div>
              <p
                style={{
                  margin: 0,
                  color: RED,
                  fontSize: 10,
                  fontWeight: 900,
                  letterSpacing: '.42em',
                  textTransform: 'uppercase',
                }}
              >
                12 / THE DIFFERENCE
              </p>
              <h2
                className="c365-h-nodefault"
                style={{
                  margin: '18px 0 0',
                  fontSize: 'clamp(3rem,7vw,7rem)',
                  lineHeight: '.88',
                  fontWeight: 900,
                  letterSpacing: '-.055em',
                  textTransform: 'uppercase',
                }}
              >
                WHY
                <br />
                CREATR<span style={{ color: RED }}>365</span>?
              </h2>
            </div>

            <p
              style={{
                margin: 0,
                color: 'rgba(255,255,255,.46)',
                fontSize: 'clamp(11px,1vw,13px)',
                lineHeight: 1.8,
                letterSpacing: '.02em',
                maxWidth: 300,
              }}
            >
              ไม่ใช่แค่เรียนให้ทำได้
              <br />
              แต่เรียนให้เข้าใจว่า
              <br />
              <span style={{ color: '#fff' }}>ทำไมมันถึงได้ผล</span>
            </p>
          </div>

          <div style={{ borderTop: '1px solid rgba(255,255,255,.18)' }}>
            {WHY.map((row, i) => (
              <div
                key={i}
                data-aos="fade-up"
                data-aos-delay={String(100 + i * 90)}
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'clamp(42px,6vw,76px) minmax(0,1fr) minmax(0,1fr)',
                  borderBottom: '1px solid rgba(255,255,255,.1)',
                  minHeight: 'clamp(150px,18vh,205px)',
                }}
              >
                <div
                  style={{
                    padding: 'clamp(20px,2.4vw,34px) 0',
                    color: RED,
                    fontSize: 10,
                    fontWeight: 900,
                    letterSpacing: '.18em',
                  }}
                >
                  {String(i + 1).padStart(2, '0')}
                </div>

                <div
                  style={{
                    padding: 'clamp(20px,2.4vw,34px) clamp(16px,3vw,42px) clamp(20px,2.4vw,34px) 0',
                    borderRight: '1px solid rgba(255,255,255,.1)',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: 'rgba(255,255,255,.34)',
                      fontSize: 'clamp(15px,1.8vw,22px)',
                      lineHeight: 1.35,
                    }}
                  >
                    {row.them}
                  </p>
                </div>

                <div
                  style={{
                    padding: 'clamp(20px,2.4vw,34px) 0 clamp(20px,2.4vw,34px) clamp(16px,3vw,42px)',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      color: '#fff',
                      fontSize: 'clamp(15px,1.8vw,22px)',
                      lineHeight: 1.35,
                      fontWeight: 700,
                    }}
                  >
                    {row.us}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div
            data-aos="fade-up"
            data-aos-delay="360"
            style={{
              marginTop: 'clamp(38px,5vw,64px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <p
              style={{
                margin: 0,
                color: 'rgba(255,255,255,.28)',
                fontSize: 9,
                fontWeight: 800,
                letterSpacing: '.28em',
                textTransform: 'uppercase',
              }}
            >
              FRAMEWORK / PRACTICE / DATA / AI-READY
            </p>
            <Link
              to="/courses"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                color: '#fff',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '.12em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                borderBottom: `1px solid ${RED}`,
                paddingBottom: 7,
              }}
            >
              Explore the curriculum <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          §13  LAST FRAME
          End-credit feeling rather than a conventional CTA block.
          Existing core message is preserved; hierarchy is redesigned.
      ══════════════════════════════════════ */}
      <section
        className="c365-scene"
        data-scene="13"
        style={{
          position: 'relative',
          minHeight: '100vh',
          background: '#050505',
          color: '#fff',
          padding: 'clamp(90px,12vw,170px) clamp(20px,6vw,90px)',
          boxSizing: 'border-box',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {/* Fine red registration line */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: 'clamp(28px,4vw,54px)',
            left: 'clamp(20px,6vw,90px)',
            right: 'clamp(20px,6vw,90px)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
          }}
        >
          <span style={{ color: RED, fontSize: 9, fontWeight: 900, letterSpacing: '.32em' }}>13</span>
          <span style={{ height: 1, flex: 1, background: 'rgba(255,255,255,.1)' }} />
          <span style={{ color: 'rgba(255,255,255,.28)', fontSize: 9, fontWeight: 800, letterSpacing: '.28em' }}>LAST FRAME</span>
        </div>

        <div style={{ width: '100%', maxWidth: 1180, margin: '0 auto' }}>
          <div
            data-aos="fade-up"
            style={{
              display: 'grid',
              gridTemplateColumns: 'minmax(0,1.35fr) minmax(220px,.65fr)',
              gap: 'clamp(42px,9vw,150px)',
              alignItems: 'end',
            }}
          >
            <div>
              <p
                style={{
                  margin: 0,
                  color: RED,
                  fontSize: 10,
                  fontWeight: 900,
                  letterSpacing: '.4em',
                  textTransform: 'uppercase',
                }}
              >
                THE STATEMENT
              </p>

              <blockquote
                style={{
                  margin: 'clamp(28px,4vw,52px) 0 0',
                  padding: 0,
                  border: 0,
                }}
              >
                <p
                  style={{
                    margin: 0,
                    color: '#fff',
                    fontSize: 'clamp(2rem,4.8vw,5.2rem)',
                    lineHeight: '.98',
                    fontWeight: 900,
                    letterSpacing: '-.045em',
                  }}
                >
                  เพราะเป้าหมายสูงสุด
                  <br />
                  ไม่ใช่การ<span style={{ color: RED }}>ไลฟ์เก่ง.</span>
                </p>

                <p
                  style={{
                    margin: 'clamp(28px,4vw,48px) 0 0',
                    maxWidth: 680,
                    color: 'rgba(255,255,255,.55)',
                    fontSize: 'clamp(13px,1.25vw,17px)',
                    lineHeight: 1.9,
                  }}
                >
                  แต่คือการ
                  <span style={{ color: '#fff', textDecoration: 'underline', textUnderlineOffset: 5 }}>
                    สร้างมาตรฐานและคุณภาพ
                  </span>
                  <br />
                  เพื่อการเติบโตในอาชีพที่พร้อมเข้าสู่ตลาดในระดับ Global
                  <br />
                  ด้วยอาชีพที่ยั่งยืนและธุรกิจที่เติบโตได้อย่างมีศักยภาพ
                </p>
              </blockquote>
            </div>

            <div
              data-aos="fade-up"
              data-aos-delay="160"
              style={{
                borderTop: `2px solid ${RED}`,
                paddingTop: 22,
              }}
            >
              <p
                className="c365-h-nodefault"
                style={{
                  margin: 0,
                  fontSize: 'clamp(2rem,3.8vw,4rem)',
                  lineHeight: .9,
                  fontWeight: 900,
                  fontStyle: 'italic',
                  letterSpacing: '-.045em',
                }}
              >
                Be a creatr.
              </p>
              <p
                style={{
                  margin: '7px 0 0',
                  color: 'rgba(255,255,255,.42)',
                  fontSize: 'clamp(1rem,2vw,1.5rem)',
                  fontWeight: 700,
                  fontStyle: 'italic',
                }}
              >
                Not a consumer.
              </p>

              <p
                style={{
                  margin: '18px 0 0',
                  color: 'rgba(255,255,255,.28)',
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: '.28em',
                  lineHeight: 1.7,
                  textTransform: 'uppercase',
                }}
              >
                WELCOME TO CREATR365'S FAMILY
              </p>

              <div
                style={{
                  display: 'flex',
                  gap: 10,
                  flexWrap: 'wrap',
                  marginTop: 28,
                }}
              >
                <Link
                  to="/courses"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 9,
                    padding: '13px 19px',
                    background: RED,
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: 10,
                    letterSpacing: '.1em',
                    textDecoration: 'none',
                    textTransform: 'uppercase',
                    borderRadius: 2,
                  }}
                >
                  Begin now <ArrowRight size={13} />
                </Link>
                <Link
                  to="/auth"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '12px 17px',
                    border: '1px solid rgba(255,255,255,.2)',
                    color: 'rgba(255,255,255,.62)',
                    fontWeight: 700,
                    fontSize: 10,
                    letterSpacing: '.1em',
                    textDecoration: 'none',
                    textTransform: 'uppercase',
                    borderRadius: 2,
                  }}
                >
                  Free Account
                </Link>
              </div>
            </div>
          </div>

          {/* End-credit metadata */}
          <div
            data-aos="fade-up"
            data-aos-delay="300"
            style={{
              marginTop: 'clamp(90px,13vw,170px)',
              paddingTop: 18,
              borderTop: '1px solid rgba(255,255,255,.1)',
              display: 'flex',
              justifyContent: 'space-between',
              gap: 20,
              flexWrap: 'wrap',
            }}
          >
            <span style={{ color: 'rgba(255,255,255,.25)', fontSize: 9, fontWeight: 800, letterSpacing: '.24em', textTransform: 'uppercase' }}>
              CREATR365
            </span>
            <span style={{ color: 'rgba(255,255,255,.25)', fontSize: 9, fontWeight: 800, letterSpacing: '.24em', textTransform: 'uppercase' }}>
              LIVE COMMERCE / PSYCHOLOGY / COMMUNICATION / DATA / AI-READY
            </span>
            <span style={{ color: 'rgba(255,255,255,.25)', fontSize: 9, fontWeight: 800, letterSpacing: '.24em', textTransform: 'uppercase' }}>
              2026
            </span>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

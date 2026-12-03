import { useEffect, useRef } from 'react';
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

  /* Restrained title plates for the three-stage Live Commerce journey. */
  .c365-journey-heading {
    position:absolute; z-index:4; top:clamp(30px,4.5vh,54px); right:clamp(28px,5vw,72px);
    width:min(460px,calc(100% - 56px)); box-sizing:border-box; padding:13px 17px 14px 18px;
    background:rgba(6,6,6,.88); border-right:3px solid #CC0033; border-top:1px solid rgba(255,255,255,.1);
    border-bottom:1px solid rgba(255,255,255,.08); backdrop-filter:blur(9px); -webkit-backdrop-filter:blur(9px);
  }
  .c365-journey-kicker { margin:0; color:rgba(255,255,255,.48); font-size:8px; font-weight:900; letter-spacing:.26em; text-transform:uppercase; }
  .c365-journey-kicker span { margin-left:9px; color:#CC0033; }
  .c365-journey-title { margin:8px 0 0; color:#fff; font-size:clamp(23px,2.5vw,34px); line-height:1.04; font-weight:900; letter-spacing:-.035em; text-transform:uppercase; }
  .c365-journey-title span { color:#CC0033; }
  .c365-journey-description { margin:7px 0 0; color:rgba(255,255,255,.72); font-size:clamp(12px,1vw,14px); line-height:1.55; font-weight:600; }
  .c365-journey-rule { display:block; width:54px; height:2px; margin-top:10px; background:#CC0033; transform:scaleX(0); transform-origin:left center; transition:transform .7s cubic-bezier(.16,1,.3,1) .2s; }
  [data-scene="7"].is-visible .c365-journey-rule,[data-scene="8"].is-visible .c365-journey-rule,[data-scene="9"].is-visible .c365-journey-rule { transform:scaleX(1); }
  [data-scene="7"].is-visible .c365-journey-heading,[data-scene="8"].is-visible .c365-journey-heading,[data-scene="9"].is-visible .c365-journey-heading { animation:c365JourneyPanelIn .7s cubic-bezier(.16,1,.3,1) both; }
  @keyframes c365JourneyPanelIn { from { opacity:0; transform:translate3d(0,12px,0); } to { opacity:1; transform:translate3d(0,0,0); } }
  @media (max-width:820px) { .c365-journey-heading { top:clamp(24px,4vh,42px); right:24px; width:min(420px,calc(100% - 48px)); } }
  @media (max-width:480px) { .c365-journey-heading { top:20px; right:16px; width:calc(100% - 32px); padding:11px 13px; } .c365-journey-kicker { font-size:7px; letter-spacing:.18em; } .c365-journey-title { font-size:23px; } .c365-journey-description { font-size:12px; } }
  @media (prefers-reduced-motion:reduce) { .c365-journey-rule { transform:scaleX(1) !important; transition:none !important; } [data-scene="7"].is-visible .c365-journey-heading,[data-scene="8"].is-visible .c365-journey-heading,[data-scene="9"].is-visible .c365-journey-heading { animation:none !important; } }

  /* Motion vocabulary: different cadence per scene, not one formula for all 13. */
  [data-scene="1"] { --scene-content-delay: 360ms; }
  [data-scene="2"] { --scene-content-delay: 0ms; }
  [data-scene="4"] { --scene-content-delay: 420ms; }
  [data-scene="5"] { --scene-content-delay: 880ms; }
  [data-scene="6"] { --scene-content-delay: 420ms; }
  [data-scene="7"], [data-scene="8"] { --scene-content-delay: 420ms; }
  [data-scene="9"] { --scene-content-delay: 520ms; }
  [data-scene="10"] { --scene-content-delay: 0ms; }
  [data-scene="11"] { --scene-content-delay: 520ms; }

  [data-scene="1"] .c365-scene-bg-reveal,
  [data-scene="11"] .c365-scene-bg-reveal { transition-duration: 1.65s, 1.8s; }
  [data-scene="2"] .c365-scene-bg-reveal { transition-duration: 1.25s, 1.35s; }
  [data-scene="4"] .c365-scene-bg-reveal { transition-duration: 1.45s, 1.65s; }
  [data-scene="5"] .c365-scene-bg-reveal { transition-delay: 200ms; transition-duration: 1.3s, 1.55s; }
  [data-scene="6"] .c365-scene-bg-reveal { transition-duration: 1.15s, 1.35s; }
  [data-scene="7"] .c365-scene-bg-reveal,
  [data-scene="8"] .c365-scene-bg-reveal,
  [data-scene="9"] .c365-scene-bg-reveal { transition-duration: 1.2s, 1.45s; }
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
  const sec7BgRef     = useParallax(0.08);  // §7  i-can-live2.png
  const sec8BgRef     = useParallax(0.08);  // §8  i-can-sale2.png
  const sec9BgRef     = useParallax(0.08);  // §9  i-can-reply1.png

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
          A quiet, automatic album on the left; audience intentions on the right.
      ═════════════════════════════════════ */}
      <section className="c365-scene c365-s6-section" data-scene="6" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div className="c365-s6-ambient" aria-hidden="true" />
        <div className="c365-s6-shell">
          <div className="c365-s6-album-column" data-aos="fade-right">
            <div className="c365-s6-album-stage" aria-label="ภาพรูปแบบการเรียนรู้ของ Creatr365 แสดงสลับอัตโนมัติ">
              <div className="c365-s6-album-halo" aria-hidden="true" />
              {[
                '/images/pro-course-online.png',
                '/images/pro-workshop-liveclass.png',
                '/images/pro-AI-tech.png',
                '/images/pro-community.png'
              ].map((src, i) => (
                <div
                  key={src}
                  className={`c365-s6-album-slide${i === 0 ? ' is-first' : ''}`}
                  style={{ ['--album-delay' as any]: `${-i * 5.25}s` }}
                >
                  <img src={src} alt="" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
                </div>
              ))}
              <div className="c365-s6-album-index" aria-hidden="true">
                <span>CREATR365</span>
                <span>LEARNING / 04</span>
              </div>
            </div>
            <div className="c365-s6-album-progress" aria-hidden="true">
              <span /><span /><span /><span />
            </div>
          </div>

          <div className="c365-s6-copy-column">
            <header className="c365-s6-question-heading" data-aos="fade-up">
              <p className="c365-s6-kicker"><span>06</span> / THE NEXT STEP</p>
              <h2>หากคุณกำลังคิดว่า...</h2>
            </header>

            <div className="c365-s6-question-list">
              {[
                'ฉันอยากเป็นแม่ค้าขายของในไลฟ์ เป็น Live Host',
                'ฉันอยากให้แบรนด์ดังๆจ้างฉันไปไลฟ์เยอะๆ',
                'ฉันอยากมีรายได้จากการไลฟ์ขายของอย่างจริงจัง',
                'ฉันอยากทำให้ไลฟ์สร้างผลลัพธ์ได้อย่างสม่ำเสมอมันต้องทำยังไง',
                'ฉันอยากรู้ว่าพวกตัวเลขหลังจบไลฟ์ มันบอกไหมว่าทำไมไลฟ์รอบนี้มันขายไม่ดี/ไม่ได้เลย',
                'ฉันอยากเติบโตจาก Host ในวันนี้ก่อน แล้วค่อยพัฒนาไปเป็นคนวางแผนหรือบริหารระบบ Live Commerce',
                'แล้วมันต้องทำยังไง ?  ใช้วิธีไหนที่จะทำให้คนดูเค้าไว้วาางใจมากพอที่มาะซื้อของในไลฟ์กับฉัน'
              ].map((q, i) => (
                <div className="c365-s6-question" key={i} data-aos="fade-up" data-aos-delay={String(65 * i)}>
                  <span className="c365-s6-question-number">{String(i + 1).padStart(2, '0')}</span>
                  <p>{q}</p>
                  <span className="c365-s6-question-mark" aria-hidden="true">↗</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <style>{`
          .c365-s6-section { background:#080808; color:#fff; isolation:isolate; }
          .c365-s6-ambient { position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(ellipse at 18% 50%,rgba(204,0,51,.12),transparent 38%),linear-gradient(110deg,#090909,#050505 72%); }
          .c365-s6-shell { position:relative; width:min(1360px,100%); min-height:100vh; margin:0 auto; padding:clamp(56px,7vw,88px) clamp(22px,4.6vw,64px); box-sizing:border-box; display:grid; grid-template-columns:minmax(280px,.82fr) minmax(0,1.18fr); gap:clamp(34px,6vw,86px); align-items:center; }
          .c365-s6-album-column { width:100%; max-width:470px; justify-self:center; }
          .c365-s6-album-stage { position:relative; width:100%; aspect-ratio:1 / 1; display:grid; place-items:center; perspective:1200px; isolation:isolate; }
          .c365-s6-album-halo { position:absolute; inset:9%; border-radius:50%; background:radial-gradient(circle,rgba(204,0,51,.17),rgba(204,0,51,.035) 48%,transparent 72%); filter:blur(16px); }
          .c365-s6-album-slide { position:absolute; inset:3%; display:grid; place-items:center; opacity:0; transform:translate3d(34%,5%,0) rotateY(23deg) scale(.76); transform-origin:center; filter:blur(7px); animation:c365AlbumCycle 21s cubic-bezier(.2,.7,.25,1) infinite; animation-delay:var(--album-delay,0s); backface-visibility:hidden; }
          .c365-s6-album-slide img { display:block; width:100%; height:100%; object-fit:contain; object-position:center; filter:drop-shadow(0 24px 35px rgba(0,0,0,.5)); }
          .c365-s6-album-index { position:absolute; left:4%; right:4%; bottom:1%; display:flex; align-items:center; justify-content:space-between; color:rgba(255,255,255,.38); font-size:8px; font-weight:900; letter-spacing:.24em; }
          .c365-s6-album-index span:first-child { color:rgba(255,255,255,.62); }
          .c365-s6-album-progress { display:flex; gap:7px; justify-content:center; margin:12px auto 0; }
          .c365-s6-album-progress span { width:18px; height:2px; background:rgba(255,255,255,.16); transform-origin:left; animation:c365AlbumProgress 21s linear infinite; }
          .c365-s6-album-progress span:nth-child(2) { animation-delay:-5.25s; }
          .c365-s6-album-progress span:nth-child(3) { animation-delay:-10.5s; }
          .c365-s6-album-progress span:nth-child(4) { animation-delay:-15.75s; }
          .c365-s6-album-progress span:first-child { background:#CC0033; }
          .c365-s6-copy-column { min-width:0; }
          .c365-s6-kicker { margin:0; color:rgba(255,255,255,.42); font-size:9px; font-weight:900; letter-spacing:.28em; text-transform:uppercase; }
          .c365-s6-kicker span { color:#CC0033; }
          .c365-s6-question-heading h2 { margin:14px 0 clamp(18px,2vw,27px); color:#fff; font-size:clamp(25px,3.1vw,42px); line-height:1.16; font-weight:850; letter-spacing:-.035em; }
          .c365-s6-question-list { border-top:1px solid rgba(255,255,255,.16); }
          .c365-s6-question { display:grid; grid-template-columns:28px minmax(0,1fr) 14px; gap:12px; align-items:start; padding:clamp(10px,1.12vw,15px) 0; border-bottom:1px solid rgba(255,255,255,.105); }
          .c365-s6-question-number { padding-top:3px; color:#CC0033; font-size:9px; font-weight:900; letter-spacing:.12em; }
          .c365-s6-question p { margin:0; color:rgba(255,255,255,.84); font-size:clamp(12px,1.02vw,14px); line-height:1.62; font-weight:550; }
          .c365-s6-question-mark { color:rgba(204,0,51,.8); font-size:12px; line-height:1.6; }
          @keyframes c365AlbumCycle { 0% { opacity:0; transform:translate3d(34%,5%,0) rotateY(23deg) scale(.76); filter:blur(7px); } 3% { opacity:1; transform:translate3d(0,0,0) rotateY(0) scale(1); filter:blur(0); } 21% { opacity:1; transform:translate3d(0,0,0) rotateY(0) scale(1); filter:blur(0); } 24% { opacity:0; transform:translate3d(-34%,-4%,0) rotateY(-23deg) scale(.76); filter:blur(7px); } 25%,100% { opacity:0; transform:translate3d(-34%,-4%,0) rotateY(-23deg) scale(.76); filter:blur(7px); } }
          @keyframes c365AlbumProgress { 0%,24% { opacity:.25; transform:scaleX(.35); } 3%,21% { opacity:1; transform:scaleX(1); } 25%,100% { opacity:.25; transform:scaleX(.35); } }
          @media (max-width:900px) { .c365-s6-shell { grid-template-columns:minmax(240px,.76fr) minmax(0,1.24fr); gap:28px; padding-left:26px; padding-right:26px; } .c365-s6-question { padding:10px 0; } }
          @media (max-width:680px) { .c365-s6-shell { min-height:auto; grid-template-columns:minmax(0,1fr); gap:22px; padding:48px 20px 56px; } .c365-s6-album-column { max-width:340px; } .c365-s6-album-stage { max-height:330px; } .c365-s6-question-heading h2 { font-size:clamp(25px,7vw,34px); } .c365-s6-question { grid-template-columns:25px minmax(0,1fr) 12px; gap:9px; padding:12px 0; } .c365-s6-question p { font-size:13px; } }
          @media (prefers-reduced-motion:reduce) { .c365-s6-album-slide,.c365-s6-album-progress span { animation:none !important; } .c365-s6-album-slide.is-first { opacity:1; transform:none; filter:none; } }
        `}</style>
      </section>

      {/* ═════════════════════════════════════
          §7  ไลฟ์ให้เป็น
      ═════════════════════════════════════ */}
      <section className="c365-scene" data-scene="7" style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        <div ref={sec7BgRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/i-can-live2.png"
            alt="ไลฟ์ให้เป็น"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
</div>
        </div>
        <div className="c365-journey-heading" data-aos="fade-up" data-aos-delay="100">
          <p className="c365-journey-kicker">THE REAL PROFESSIONAL JOURNEY <span>01 / 03</span></p>
          <h2 className="c365-journey-title">LIVE TO <span>START</span></h2>
          <p className="c365-journey-description">รู้จักอาชีพ เตรียมระบบ เข้าใจพื้นฐานและความรับผิดชอบ</p>
          <span className="c365-journey-rule" aria-hidden="true" />
        </div>
<div
          style={{
            position: 'absolute',
            left: 'clamp(28px,5vw,72px)',
            bottom: 'clamp(56px,8vh,100px)',
            zIndex: 2,
            display: 'flex',
            gap: 'clamp(32px,4vw,56px)',
              right: 'clamp(20px,5vw,72px)',
            flexWrap: 'wrap',
          }}
        >
          {[
            { name: 'MAGNET — LIVE COMMERCE BLUEPRINT', sub: 'FREE',          slug: 'magnet' },
            { name: 'THE FOUNDATION',               sub: 'ONLINE', slug: 'foundation' }
          ].map((course, i) => (
            <Link
              key={course.name}
              to={`/course/${course.slug}`}
              className="c365-motion-card"
              data-aos="fade-up"
              data-aos-delay={String(i * 100)}
              style={{ display: 'flex', gap: '14px', alignItems: 'stretch', textDecoration: 'none', WebkitTapHighlightColor: 'transparent' }}
            >
              <div style={{ width: '4px', background: RED, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 'clamp(18px,1.8vw,24px)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.2 }}>
                  {course.name}
                </p>
                <p style={{ fontSize: 'clamp(13px,1.1vw,15px)', color: 'rgba(0,0,0,0.6)', marginTop: '4px' }}>
                  {course.sub}
                </p>
                <p style={{ fontSize: 'clamp(12px,1vw,14px)', color: 'rgba(0,0,0,0.7)', textDecoration: 'underline', textUnderlineOffset: '3px', marginTop: '8px' }}>
                  เพิ่มเติม
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═════════════════════════════════════
          §8  ไลฟ์ให้ขายได้
      ═════════════════════════════════════ */}
      <section className="c365-scene" data-scene="8" style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        <div ref={sec8BgRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/i-can-sale2.png"
            alt="ไลฟ์ให้ขายได้"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
</div>
        </div>
        <div className="c365-journey-heading" data-aos="fade-up" data-aos-delay="100">
          <p className="c365-journey-kicker">THE REAL PROFESSIONAL JOURNEY <span>02 / 03</span></p>
          <h2 className="c365-journey-title">LIVE TO <span>CONVERT</span></h2>
          <p className="c365-journey-description">ไลฟ์ให้ขายได้</p>
          <span className="c365-journey-rule" aria-hidden="true" />
        </div>
<div
          style={{
            position: 'absolute',
            left: 'clamp(28px,5vw,72px)',
            bottom: 'clamp(56px,8vh,100px)',
            zIndex: 2,
            display: 'flex',
            gap: 'clamp(32px,4vw,56px)',
              right: 'clamp(20px,5vw,72px)',
            flexWrap: 'wrap',
          }}
        >
          {[
            { name: 'SIGNAL', sub: 'THE CONVERSION HOST : ONLINE',               slug:  'signal' },
            { name: 'STAGE',  sub: 'COMMUNICATION MASTERY LAB : ONSITE 1 DAY', slug: 'stage' }
          ].map((course, i) => (
            <Link
              key={course.name}
              to={`/course/${course.slug}`}
              className="c365-motion-card"
              data-aos="fade-up"
              data-aos-delay={String(i * 100)}
              style={{ display: 'flex', gap: '14px', alignItems: 'stretch', textDecoration: 'none', WebkitTapHighlightColor: 'transparent' }}
            >
              <div style={{ width: '4px', background: RED, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: 'clamp(18px,1.8vw,24px)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.2 }}>
                  {course.name}
                </p>
                <p style={{ fontSize: 'clamp(13px,1.1vw,15px)', color: 'rgba(0,0,0,0.6)', marginTop: '4px' }}>
                  {course.sub}
                </p>
                <p style={{ fontSize: 'clamp(12px,1vw,14px)', color: 'rgba(0,0,0,0.7)', textDecoration: 'underline', textUnderlineOffset: '3px', marginTop: '8px' }}>
                  เพิ่มเติม
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═════════════════════════════════════
          §9  ไลฟ์ให้วัดผลและทำซ้ำได้
      ═════════════════════════════════════ */}
      <section className="c365-scene" data-scene="9" style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        <div ref={sec9BgRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/i-can-reply1.png"
            alt="ไลฟ์ให้วัดผลและทำซ้ำได้"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
</div>
        </div>

        <div className="c365-journey-heading" data-aos="fade-up" data-aos-delay="100">
          <p className="c365-journey-kicker">THE REAL PROFESSIONAL JOURNEY <span>03 / 03</span></p>
          <h2 className="c365-journey-title">LIVE TO <span>SCALE</span></h2>
          <p className="c365-journey-description">ไลฟ์ให้วัดผลและทำซ้ำได้</p>
          <span className="c365-journey-rule" aria-hidden="true" />
        </div>
        {/* ซ้ายล่าง — main course */}
        <div
          data-aos="fade-up"
          className="c365-motion-float"
          style={{
            position: 'absolute',
            left: 'clamp(28px,5vw,72px)',
            bottom: 'clamp(48px,6vh,90px)',
            zIndex: 2,
          }}
        >
          <div style={{
            display: 'inline-block',
            background: '#F67C8C',
            color: 'rgba(0,0,0,0.55)',
            fontSize: '10px',
            fontWeight: 800,
            letterSpacing: '0.04em',
            padding: '4px 10px 10px',
            transform: 'rotate(-6deg)',
            clipPath: 'polygon(0 0, 100% 0, 100% 68%, 50% 100%, 0 68%)',
            marginBottom: '12px',
            marginLeft: '-2px',
          }}>
            DON'T MISS!
          </div>
          <Link to="/course/brand-host-architect" style={{ display: 'flex', gap: '14px', alignItems: 'stretch', textDecoration: 'none' }}>
            <div style={{ width: '4px', background: RED, flexShrink: 0 }} />
            <div>
              <p style={{ fontSize: 'clamp(18px,1.8vw,24px)', fontWeight: 800, color: '#1a1a1a', lineHeight: 1.2 }}>
                The BRAND ARCHITECT
              </p>
              <p style={{ fontSize: 'clamp(13px,1.1vw,15px)', color: 'rgba(0,0,0,0.6)', marginTop: '4px' }}>
                ONSITE 2 DAYS
              </p>
              <p style={{ fontSize: 'clamp(12px,1vw,14px)', color: 'rgba(0,0,0,0.7)', textDecoration: 'underline', textUnderlineOffset: '3px', marginTop: '8px' }}>
                ดูรายละเอียด
              </p>
            </div>
          </Link>
        </div>
        {/* กลาง–ขวาล่าง — also list */}
        <div
          style={{
            position: 'absolute',
            bottom: 'clamp(28px,4vw,52px)',
            left: '50%',
            transform: 'translateX(-10%)',
            zIndex: 2,
            display: 'flex',
            gap: '36px',
            flexWrap: 'wrap',
            right: 'clamp(16px,4vw,60px)',
            alignItems: 'flex-end'
          }}
        >
          {[
            { name: 'THE FOUNDATION', sub: 'LIVE EXPLORER',                             slug: 'foundation' },
            { name: 'SIGNAL',         sub: 'THE CONVERSION HOST : ONLINE',               slug: 'signal' },
            { name: 'STAGE',          sub: 'THE COMMUNICATION MASTERY LAB : ONSITE 1 DAY', slug: 'stage'}
          ].map((course, i) => (
            <Link
              key={course.name}
              to={`/course/${course.slug}`}
              className="c365-motion-card"
              data-aos="fade-up"
              data-aos-delay={String(i * 80 + 120)}
              style={{ textDecoration: 'none' }}
            >
              <div style={{
                fontSize: 'clamp(11px,0.9vw,14px)',
                fontWeight: 600,
                color: '#1a1a1a',
                lineHeight: 1.2,
                letterSpacing: '0.04em'
              }}>
                {course.name}
              </div>
              <div style={{
                fontSize: '10px',
                letterSpacing: '0.16em',
                color: 'rgba(0,0,0,0.5)',
                textTransform: 'uppercase',
                marginTop: '3px',
                fontWeight: 400
              }}>
                {course.sub}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          §10  OUR PHILOSOPHY
          A new editorial grid, using the updated portrait artwork and supplied copy.
      ══════════════════════════════════════ */}
      <section className="c365-scene c365-s10-section" data-scene="10">
        <div className="c365-s10-ambient" aria-hidden="true" />
        <div className="c365-s10-shell">
          <div className="c365-s10-overline">
            <span>10 / OUR PHILOSOPHY</span>
            <span className="c365-s10-overline-rule" aria-hidden="true" />
          </div>

          <div className="c365-s10-hero-grid">
            <div className="c365-s10-opening-copy" data-aos="fade-up">
              <p className="c365-s10-opening">
                จริงค่ะ ใคร ๆ ก็สามารถเปิดไลฟ์ขายของได้ และเราไม่ได้คิดว่าทุกคนจำเป็นต้องเสียเงินเรียนเพื่อเริ่มต้นอาชีพนี้
              </p>
              <p className="c365-s10-contrast">
                แต่สิ่งที่เราอยากชวนมองคือ การเปิดไลฟ์เป็น กับการทำ Live Commerce อย่างมีประสิทธิภาพ เป็นคนละเรื่องกัน
              </p>
            </div>
            <div className="c365-s10-portrait-stage" data-aos="fade-left" data-aos-delay="100">
              <div className="c365-s10-portrait-glow" aria-hidden="true" />
              <img
                src="/section10-picture.png"
                alt="ผู้ก่อตั้ง Creatr365 กำลังสื่อสารผ่านไมโครโฟน"
                loading="lazy"
                decoding="async"
              />
              <span className="c365-s10-portrait-index" aria-hidden="true">CREATR365 / THE VOICE BEHIND THE WORK</span>
            </div>
          </div>

          <div className="c365-s10-work-statement" data-aos="fade-up">
            <span className="c365-s10-marker">01</span>
            <p>
              คนทำงานด้านนี้ไม่ได้มีหน้าที่เพียงพูดขายสินค้า แต่ต้องเข้าใจผู้บริโภค สื่อสารข้อมูลอย่างถูกต้อง มีจรรยาบรรณ รู้กฎของแพลตฟอร์ม ควบคุมสถานการณ์หน้ากล้อง อ่านผลลัพธ์ และทำงานร่วมกับแบรนด์ได้
            </p>
          </div>

          <div className="c365-s10-learning-grid" data-aos="fade-up">
            <div className="c365-s10-learning-column">
              <span className="c365-s10-marker">02</span>
              <p>
                เราเชื่อว่าความรู้พื้นฐาน โดยเฉพาะเรื่องกฎหมายและความรับผิดชอบ ควรเป็นสิ่งที่ทุกคนเข้าถึงได้ จึงมีเนื้อหาฟรีให้เรียนรู้โดยไม่จำเป็นต้องซื้อคอร์ส
              </p>
            </div>
            <div className="c365-s10-learning-column">
              <span className="c365-s10-marker">03</span>
              <p>
                ส่วนหลักสูตรที่มีค่าใช้จ่าย คือการลงทุนเพื่อพัฒนาทักษะให้ลึกขึ้น มีโครงสร้างการเรียนรู้ การฝึกฝน และการประเมินผลที่เป็นระบบมากขึ้น
              </p>
            </div>
          </div>

          <div className="c365-s10-belief-grid" data-aos="fade-up">
            <p className="c365-s10-not-required">
              เราไม่ได้บอกว่าทุกคนต้องเรียน และไม่ได้บอกว่าคนที่ไม่ได้เรียนจะขายของไม่เป็น
            </p>
            <p className="c365-s10-belief">
              เราเพียงเชื่อว่า หากต้องการทำสิ่งหนึ่งให้เป็นอาชีพ เราควรให้คุณค่ากับความรู้ ความรับผิดชอบ และการพัฒนาตัวเองในอาชีพนั้นด้วย
            </p>
          </div>

          <footer className="c365-s10-closing" data-aos="fade-up">
            <p>
              เพราะการทำให้ขายได้เป็นเรื่องหนึ่ง แต่การทำให้ดี ถูกต้อง และเติบโตได้อย่างยั่งยืน เป็นอีกเรื่องหนึ่งค่ะ
            </p>
            <a href="https://www.ideas365.space/about_live.html" target="_blank" rel="noreferrer">
              รู้จักคนเบื้องหลัง Creatr365 <span aria-hidden="true">↗</span>
            </a>
          </footer>
        </div>

        <style>{`
          .c365-s10-section { position:relative; min-height:100vh; overflow:hidden; isolation:isolate; background:#080808; color:#fff; padding:clamp(54px,6.5vw,84px) clamp(20px,5.8vw,82px) clamp(62px,7vw,92px); box-sizing:border-box; }
          .c365-s10-ambient { position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(ellipse at 78% 17%,rgba(204,0,51,.12),transparent 34%),linear-gradient(135deg,rgba(255,255,255,.018),transparent 56%); }
          .c365-s10-shell { position:relative; width:min(1240px,100%); margin:0 auto; }
          .c365-s10-overline { display:flex; align-items:center; gap:22px; color:rgba(255,255,255,.42); font-size:9px; font-weight:900; letter-spacing:.28em; text-transform:uppercase; }
          .c365-s10-overline-rule { display:block; width:clamp(45px,8vw,110px); height:1px; background:linear-gradient(90deg,#CC0033,rgba(204,0,51,0)); }
          .c365-s10-hero-grid { display:grid; grid-template-columns:minmax(0,1.12fr) minmax(280px,.88fr); gap:clamp(30px,5vw,68px); align-items:center; margin-top:clamp(22px,3.2vw,40px); }
          .c365-s10-opening-copy { min-width:0; padding:clamp(8px,1.5vw,18px) 0; }
          .c365-s10-opening { margin:0; max-width:720px; color:#fff; font-size:clamp(21px,2.25vw,30px); line-height:1.5; font-weight:780; letter-spacing:-.025em; }
          .c365-s10-contrast { margin:clamp(24px,3.2vw,40px) 0 0; max-width:690px; padding-left:18px; border-left:2px solid #CC0033; color:rgba(255,255,255,.78); font-size:clamp(16px,1.45vw,20px); line-height:1.72; font-weight:650; }
          .c365-s10-portrait-stage { position:relative; min-width:0; height:clamp(360px,42vw,540px); display:flex; align-items:flex-end; justify-content:center; }
          .c365-s10-portrait-glow { position:absolute; inset:12% 5% 0; background:radial-gradient(ellipse at 50% 65%,rgba(255,255,255,.12),rgba(204,0,51,.055) 42%,transparent 72%); filter:blur(20px); }
          .c365-s10-portrait-stage img { position:relative; z-index:1; display:block; width:100%; height:100%; object-fit:contain; object-position:center bottom; filter:drop-shadow(0 20px 26px rgba(0,0,0,.35)); }
          .c365-s10-portrait-index { position:absolute; z-index:2; right:0; bottom:7px; color:rgba(255,255,255,.35); font-size:7px; font-weight:900; letter-spacing:.2em; text-align:right; }
          .c365-s10-work-statement { display:grid; grid-template-columns:38px minmax(0,1fr); gap:16px; align-items:start; margin-top:clamp(20px,3vw,38px); padding:clamp(20px,2.8vw,34px) 0; border-top:1px solid rgba(255,255,255,.16); border-bottom:1px solid rgba(255,255,255,.16); }
          .c365-s10-marker { display:inline-block; padding-top:5px; color:#CC0033; font-size:9px; font-weight:900; letter-spacing:.12em; }
          .c365-s10-work-statement p { margin:0; max-width:1100px; color:rgba(255,255,255,.87); font-size:clamp(16px,1.45vw,20px); line-height:1.82; font-weight:600; }
          .c365-s10-learning-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:clamp(26px,4.2vw,58px); margin-top:clamp(12px,2.5vw,28px); }
          .c365-s10-learning-column { display:grid; grid-template-columns:30px minmax(0,1fr); gap:12px; align-items:start; padding:clamp(16px,2.1vw,25px) 0; }
          .c365-s10-learning-column + .c365-s10-learning-column { border-left:1px solid rgba(255,255,255,.12); padding-left:clamp(20px,3vw,42px); }
          .c365-s10-learning-column p { margin:0; color:rgba(255,255,255,.72); font-size:clamp(14px,1.18vw,16px); line-height:1.85; }
          .c365-s10-belief-grid { display:grid; grid-template-columns:minmax(0,.72fr) minmax(0,1.28fr); gap:clamp(24px,4vw,56px); align-items:center; margin-top:clamp(12px,2vw,24px); padding:clamp(22px,3vw,34px) 0; border-top:1px solid rgba(255,255,255,.12); }
          .c365-s10-not-required { margin:0; color:rgba(255,255,255,.54); font-size:clamp(14px,1.12vw,16px); line-height:1.8; }
          .c365-s10-belief { margin:0; padding-left:18px; border-left:2px solid #CC0033; color:#fff; font-size:clamp(17px,1.55vw,21px); line-height:1.75; font-weight:750; }
          .c365-s10-closing { display:flex; align-items:flex-end; justify-content:space-between; gap:25px; flex-wrap:wrap; margin-top:clamp(10px,2vw,20px); padding-top:clamp(20px,2.8vw,32px); border-top:2px solid #CC0033; }
          .c365-s10-closing p { max-width:900px; margin:0; color:#fff; font-size:clamp(19px,1.9vw,25px); line-height:1.55; font-weight:850; letter-spacing:-.02em; }
          .c365-s10-closing a { display:inline-flex; align-items:center; gap:8px; color:rgba(255,255,255,.55); font-size:11px; line-height:1.5; text-decoration:none; border-bottom:1px solid rgba(204,0,51,.65); padding:0 0 5px; transition:color .25s ease,border-color .25s ease; white-space:nowrap; }
          .c365-s10-closing a:hover { color:#fff; border-color:#CC0033; }
          .c365-s10-closing a span { color:#CC0033; }
          @media (max-width:820px) { .c365-s10-hero-grid { grid-template-columns:minmax(0,1fr) minmax(220px,.7fr); gap:22px; } .c365-s10-portrait-stage { height:390px; } .c365-s10-belief-grid { grid-template-columns:minmax(0,1fr); gap:16px; } }
          @media (max-width:640px) { .c365-s10-section { padding:48px 18px 60px; } .c365-s10-hero-grid { grid-template-columns:minmax(0,1fr); gap:12px; } .c365-s10-opening { font-size:22px; } .c365-s10-contrast { margin-top:22px; font-size:16px; } .c365-s10-portrait-stage { height:360px; max-width:420px; justify-self:center; width:100%; } .c365-s10-work-statement { grid-template-columns:25px minmax(0,1fr); gap:10px; } .c365-s10-learning-grid { grid-template-columns:minmax(0,1fr); gap:0; } .c365-s10-learning-column + .c365-s10-learning-column { border-left:0; border-top:1px solid rgba(255,255,255,.1); padding-left:0; } .c365-s10-closing { align-items:flex-start; flex-direction:column; } .c365-s10-closing p { font-size:20px; } }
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
          A compact laptop scene with five floating learning elements; no comparison table.
      ══════════════════════════════════════ */}
      <section className="c365-scene c365-difference-section" data-scene="12">
        <div className="c365-difference-ambient" aria-hidden="true" />
        <div className="c365-difference-shell">
          <header className="c365-difference-header" data-aos="fade-up">
            <p>12 / THE DIFFERENCE</p>
            <h2>WHY CREATR<span>365</span>?</h2>
          </header>

          <div className="c365-difference-stage">
            <div className="c365-difference-device" data-aos="zoom-in" data-aos-delay="100">
              <div className="c365-difference-screen-shell">
                <span className="c365-difference-camera" aria-hidden="true" />
                <div className="c365-difference-screen">
                  <div className="c365-difference-screen-copy">
                    <p>คุณไม่จำเป็นต้องเสียเงิน เพื่อซื้อความสามารถแบบสำเร็จรูป...จากเรา</p>
                    <p className="c365-difference-screen-small">— เพราะเราก็ไม่มีขาย</p>
                    <p className="c365-difference-screen-question">แต่ถ้าคุณต้องการ “ลงทุน” เพื่อพัฒนาความสามารถของตัวเอง ?</p>
                    <p className="c365-difference-screen-invite">“มาเรียนรู้ไปด้วยกันนะคะ”</p>
                  </div>
                </div>
              </div>
              <div className="c365-difference-laptop-base" aria-hidden="true">
                <span />
              </div>
            </div>

            {[
              { title: 'Structure', detail: 'เส้นทางความรู้ที่จัดลำดับถูกต้อง' },
              { title: 'Understanding', detail: 'เข้าใจว่าทำไมจึงต้องทำแบบนั้น' },
              { title: 'Practice', detail: 'มีโอกาสฝึกและนำไปใช้จริง' },
              { title: 'Feedback', detail: 'รู้ว่าตัวเองทำได้ดีตรงไหนและต้องปรับอะไร' },
              { title: 'Evidence', detail: 'มีผลงานหรือผลประเมินที่แสดงความสามารถได้' }
            ].map((item, i) => (
              <div
                className={`c365-difference-node c365-difference-node-${i + 1}`}
                key={item.title}
                data-aos="fade-up"
                data-aos-delay={String(160 + i * 90)}
                style={{ ['--node-delay' as any]: `${i * -1.1}s` }}
              >
                <span className="c365-difference-node-number">0{i + 1}</span>
                <strong>{item.title}</strong>
                <p>{item.detail}</p>
              </div>
            ))}
          </div>

          <div className="c365-difference-footer" data-aos="fade-up">
            <span>FRAMEWORK / PRACTICE / DATA / AI-READY</span>
            <Link to="/courses">Explore the curriculum <ArrowRight size={13} /></Link>
          </div>
        </div>

        <style>{`
          .c365-difference-section { position:relative; min-height:100vh; overflow:hidden; isolation:isolate; background:#080808; color:#fff; padding:clamp(58px,7vw,92px) clamp(20px,5vw,72px) clamp(42px,5vw,64px); box-sizing:border-box; }
          .c365-difference-ambient { position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(ellipse at 50% 48%,rgba(204,0,51,.11),transparent 43%),linear-gradient(145deg,rgba(255,255,255,.018),transparent 58%); }
          .c365-difference-shell { width:min(1180px,100%); margin:0 auto; }
          .c365-difference-header { position:relative; z-index:2; display:flex; align-items:baseline; justify-content:space-between; gap:24px; margin-bottom:clamp(12px,2vw,22px); }
          .c365-difference-header p { margin:0; color:rgba(255,255,255,.4); font-size:9px; font-weight:900; letter-spacing:.28em; text-transform:uppercase; }
          .c365-difference-header h2 { margin:0; color:#fff; font-size:clamp(22px,3vw,36px); line-height:1; font-weight:900; letter-spacing:-.04em; text-transform:uppercase; }
          .c365-difference-header h2 span { color:#CC0033; }
          .c365-difference-stage { position:relative; width:100%; min-height:clamp(500px,49vw,590px); display:flex; align-items:center; justify-content:center; perspective:1400px; }
          .c365-difference-device { position:relative; z-index:1; width:min(660px,62%); transform:translateY(6px) rotateX(1deg); filter:drop-shadow(0 28px 34px rgba(0,0,0,.48)); }
          .c365-difference-screen-shell { position:relative; padding:12px 12px 13px; border:1px solid rgba(255,255,255,.24); border-bottom:2px solid rgba(255,255,255,.12); border-radius:11px 11px 5px 5px; background:linear-gradient(145deg,#303030,#090909 25%,#161616); box-shadow:0 0 0 1px rgba(0,0,0,.9),inset 0 1px 0 rgba(255,255,255,.16); }
          .c365-difference-camera { position:absolute; z-index:3; top:4px; left:50%; width:3px; height:3px; border-radius:50%; background:#666; box-shadow:0 0 0 1px rgba(255,255,255,.08); }
          .c365-difference-screen { position:relative; aspect-ratio:16 / 9; overflow:hidden; display:flex; align-items:center; justify-content:center; padding:clamp(16px,3vw,38px); box-sizing:border-box; background:radial-gradient(ellipse at 50% 45%,rgba(204,0,51,.11),transparent 54%),linear-gradient(135deg,#060606,#111 55%,#080808); border:1px solid rgba(255,255,255,.08); }
          .c365-difference-screen::before { content:""; position:absolute; inset:0; pointer-events:none; background:linear-gradient(120deg,rgba(255,255,255,.055),transparent 32%,transparent 72%,rgba(255,255,255,.025)); }
          .c365-difference-screen-copy { position:relative; width:min(620px,100%); padding:clamp(15px,2.5vw,28px); border:1px solid rgba(204,0,51,.85); border-left:3px solid #CC0033; background:rgba(0,0,0,.32); box-shadow:0 0 30px rgba(204,0,51,.08); }
          .c365-difference-screen-copy p { margin:0; color:#fff; font-size:clamp(12px,1.35vw,17px); line-height:1.65; font-weight:650; }
          .c365-difference-screen-copy .c365-difference-screen-small { margin-top:4px; color:rgba(255,255,255,.56); font-size:clamp(10px,.95vw,12px); }
          .c365-difference-screen-copy .c365-difference-screen-question { margin-top:clamp(12px,2vw,22px); color:#fff; font-size:clamp(13px,1.55vw,19px); font-weight:800; }
          .c365-difference-screen-copy .c365-difference-screen-invite { margin-top:8px; color:#CC0033; font-size:clamp(12px,1.25vw,16px); font-weight:850; }
          .c365-difference-laptop-base { position:relative; width:110%; height:clamp(17px,2.5vw,27px); margin:0 -5%; border:1px solid rgba(255,255,255,.18); border-top:0; background:linear-gradient(180deg,#a5a5a5 0%,#373737 26%,#101010 70%,#050505 100%); clip-path:polygon(4.5% 0,95.5% 0,100% 100%,0 100%); }
          .c365-difference-laptop-base span { position:absolute; top:0; left:42%; width:16%; height:5px; border-radius:0 0 6px 6px; background:linear-gradient(180deg,#555,#181818); }
          .c365-difference-node { position:absolute; z-index:3; width:min(205px,21%); padding:12px 14px 13px; box-sizing:border-box; border-top:1px solid rgba(255,255,255,.23); border-left:2px solid #CC0033; background:rgba(7,7,7,.88); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); animation:c365DifferenceFloat 7.5s ease-in-out infinite alternate; animation-delay:var(--node-delay,0s); }
          .c365-difference-node-number { display:block; margin-bottom:5px; color:#CC0033; font-size:8px; font-weight:900; letter-spacing:.18em; }
          .c365-difference-node strong { display:block; color:#fff; font-size:clamp(10px,.95vw,12px); line-height:1.2; font-weight:900; letter-spacing:.04em; text-transform:uppercase; }
          .c365-difference-node p { margin:6px 0 0; color:rgba(255,255,255,.62); font-size:clamp(10px,.88vw,11px); line-height:1.55; }
          .c365-difference-node-1 { top:5%; left:2%; }
          .c365-difference-node-2 { top:5%; right:2%; }
          .c365-difference-node-3 { top:51%; left:0; }
          .c365-difference-node-4 { top:51%; right:0; }
          .c365-difference-node-5 { bottom:1%; left:50%; transform:translateX(-50%); animation-name:c365DifferenceFloatCenter; }
          @keyframes c365DifferenceFloat { from { translate:0 0; } to { translate:0 -8px; } }
          @keyframes c365DifferenceFloatCenter { from { translate:-50% 0; } to { translate:-50% -8px; } }
          .c365-difference-footer { display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap; margin-top:clamp(8px,1.5vw,18px); padding-top:17px; border-top:1px solid rgba(255,255,255,.1); }
          .c365-difference-footer > span { color:rgba(255,255,255,.3); font-size:8px; font-weight:850; letter-spacing:.24em; }
          .c365-difference-footer a { display:inline-flex; align-items:center; gap:8px; color:rgba(255,255,255,.75); font-size:10px; font-weight:800; letter-spacing:.1em; text-decoration:none; border-bottom:1px solid #CC0033; padding-bottom:6px; }
          .c365-difference-footer a:hover { color:#fff; }
          @media (max-width:760px) { .c365-difference-header { align-items:flex-start; flex-direction:column; gap:12px; } .c365-difference-stage { min-height:0; display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:11px; padding:12px 0 5px; } .c365-difference-device { grid-column:1 / -1; grid-row:1; width:94%; max-width:580px; justify-self:center; margin:12px 0 18px; } .c365-difference-node { position:relative; inset:auto !important; width:100%; min-height:83px; animation:none; transform:none !important; padding:11px 12px; } .c365-difference-node-5 { grid-column:1 / -1; width:calc(50% - 6px); justify-self:center; } .c365-difference-screen { padding:12px; } .c365-difference-screen-copy { padding:13px; } .c365-difference-screen-copy p { font-size:12px; } .c365-difference-screen-copy .c365-difference-screen-question { font-size:13px; } }
          @media (max-width:430px) { .c365-difference-node { min-height:98px; } .c365-difference-node strong { font-size:10px; } .c365-difference-node p { font-size:9px; } .c365-difference-screen-copy { padding:10px; } .c365-difference-screen-copy p { font-size:10px; } .c365-difference-screen-copy .c365-difference-screen-question { font-size:11px; } }
          @media (prefers-reduced-motion:reduce) { .c365-difference-node { animation:none !important; } }
        `}</style>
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

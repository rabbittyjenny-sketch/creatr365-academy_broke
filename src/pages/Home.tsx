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

  /* Sequential chapter typography for the three-stage professional journey. */
  .c365-journey-heading { position:absolute; z-index:3; top:clamp(34px,6vh,76px); left:clamp(28px,5vw,72px); max-width:min(720px,68vw); pointer-events:none; }
  .c365-journey-kicker { margin:0; color:rgba(255,255,255,.62); font-size:10px; font-weight:900; letter-spacing:.32em; text-transform:uppercase; }
  .c365-journey-kicker span { margin-left:12px; color:#CC0033; }
  .c365-journey-title { position:relative; display:inline-block; margin:13px 0 0; color:#fff; font-size:clamp(30px,4.3vw,62px); line-height:.98; font-weight:950; letter-spacing:-.045em; text-transform:uppercase; text-shadow:0 5px 24px rgba(0,0,0,.42); }
  .c365-journey-description { margin:13px 0 0; max-width:560px; color:rgba(255,255,255,.9); font-size:clamp(14px,1.4vw,19px); line-height:1.55; font-weight:750; text-shadow:0 3px 16px rgba(0,0,0,.6); }
  .c365-journey-rule { display:block; width:clamp(66px,8vw,112px); height:3px; margin-top:19px; background:#CC0033; transform:scaleX(0); transform-origin:left center; transition:transform .85s cubic-bezier(.16,1,.3,1) .32s; }
  [data-scene="7"].is-visible .c365-journey-rule,
  [data-scene="8"].is-visible .c365-journey-rule,
  [data-scene="9"].is-visible .c365-journey-rule { transform:scaleX(1); }
  [data-scene="7"].is-visible .c365-journey-title,
  [data-scene="8"].is-visible .c365-journey-title,
  [data-scene="9"].is-visible .c365-journey-title { animation:c365JourneyTitleIn .9s cubic-bezier(.16,1,.3,1) both; }
  @keyframes c365JourneyTitleIn { from { opacity:0; transform:translate3d(0,22px,0); filter:blur(7px); } to { opacity:1; transform:translate3d(0,0,0); filter:blur(0); } }
  @media (max-width:820px) { .c365-journey-heading { top:clamp(86px,13vh,130px); max-width:calc(100% - 48px); left:24px; } .c365-journey-title { font-size:clamp(28px,7vw,44px); } }
  @media (max-width:480px) { .c365-journey-heading { top:clamp(84px,12vh,112px); left:18px; max-width:calc(100% - 36px); } .c365-journey-kicker { font-size:8px; letter-spacing:.2em; } .c365-journey-description { max-width:90%; font-size:13px; } }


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
          §6  WHO IS READY TO GROW?
          Audience qualification + four framed learning formats.
          Section 4–5 remain exactly as in the supplied original file.
      ═════════════════════════════════════ */}
      <section className="c365-scene c365-s6-section" data-scene="6" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div ref={familyBgRef} className="c365-s6-background" aria-hidden="true">
          <div className="c365-scene-bg-reveal">
            <img
              className="c365-motion-bg-slow"
              src="/images/Team-work1.jpg"
              alt=""
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
            />
          </div>
        </div>
        <div className="c365-s6-overlay" aria-hidden="true" />

        <div className="c365-s6-shell">
          <header className="c365-s6-intro" data-aos="fade-up">
            <p className="c365-s6-kicker"><span>06</span> / THE NEXT STEP</p>
            <h2 className="c365-s6-main-title">
              คุณไม่จำเป็นต้องเสียเงินเพื่อแลกกับการได้รู้แค่ว่า
              <span className="c365-s6-title-accent">“จะต้อง..เปิดไลฟ์อย่างไร”</span>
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
                data-aos-delay={String(i * 110 + 100)}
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
                'แล้วมันต้องทำยังไง ? ใช้วิธีไหนที่จะทำให้คนดูเค้าไว้วาางใจมากพอที่มาะซื้อของในไลฟ์กับฉัน'
              ].map((q, i) => (
                <div className="c365-s6-question" key={i} data-aos="fade-up" data-aos-delay={String(70 * i)}>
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
          .c365-s6-section { background: #080808; color: #fff; isolation: isolate; }
          .c365-s6-background { position: absolute; inset: -3% 0; z-index: -2; opacity: .25; pointer-events: none; }
          .c365-s6-background img { filter: grayscale(1) contrast(1.12); }
          .c365-s6-overlay {
            position: absolute; inset: 0; z-index: -1; pointer-events: none;
            background: linear-gradient(110deg, rgba(5,5,5,.96) 0%, rgba(5,5,5,.88) 48%, rgba(5,5,5,.94) 100%),
              radial-gradient(ellipse at 78% 24%, rgba(204,0,51,.16), transparent 42%);
          }
          .c365-s6-shell { position: relative; z-index: 1; width: min(1320px,100%); margin: 0 auto; padding: clamp(58px,7vw,92px) clamp(20px,4vw,52px) 34px; box-sizing: border-box; }
          .c365-s6-intro { max-width: 1120px; margin: 0 auto; }
          .c365-s6-kicker { margin: 0; color: rgba(255,255,255,.48); font-size: 10px; font-weight: 900; letter-spacing: .34em; text-transform: uppercase; }
          .c365-s6-kicker span { color: #CC0033; }
          .c365-s6-main-title { margin: 17px 0 0; max-width: 1050px; color: #fff; font-size: clamp(25px,3.25vw,46px); line-height: 1.22; font-weight: 900; letter-spacing: -.035em; }
          .c365-s6-title-accent { display: inline; color: #CC0033; margin-left: .12em; }
          .c365-s6-intro-copy { max-width: 1080px; margin: 18px 0 0; color: rgba(255,255,255,.72); font-size: clamp(14px,1.3vw,17px); line-height: 1.9; }
          .c365-family-row { display: grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap: clamp(10px,1.4vw,18px); margin: clamp(30px,4vw,52px) 0 clamp(42px,5vw,64px); perspective: 1400px; }
          .c365-family-card { position: relative; min-width: 0; aspect-ratio: 1.18 / 1; padding: 10px; border: 1px solid rgba(255,255,255,.19); border-radius: 12px; overflow: hidden; background: linear-gradient(145deg,rgba(255,255,255,.105),rgba(255,255,255,.025) 58%,rgba(204,0,51,.07)); box-shadow: 0 18px 42px rgba(0,0,0,.32), inset 0 1px 0 rgba(255,255,255,.09); transform-style: preserve-3d; transition: transform .65s cubic-bezier(.16,1,.3,1), border-color .45s ease, box-shadow .45s ease; }
          .c365-family-card::before { content:''; position:absolute; inset:0; pointer-events:none; background: linear-gradient(135deg,rgba(255,255,255,.12),transparent 34%,transparent 70%,rgba(204,0,51,.12)); opacity:.6; }
          .c365-family-card:hover { z-index: 3; transform: perspective(1000px) rotateX(3deg) rotateY(-5deg) translate3d(0,-9px,18px); border-color: rgba(204,0,51,.75); box-shadow: 0 28px 54px rgba(0,0,0,.5), 0 0 0 1px rgba(204,0,51,.12); }
          .c365-family-card-index { position:absolute; z-index:2; top:13px; left:15px; color:rgba(255,255,255,.45); font-size:9px; font-weight:900; letter-spacing:.22em; transform:translateZ(30px); }
          .c365-family-card-inner { position:relative; width:100%; height:100%; display:flex; align-items:center; justify-content:center; border-radius:7px; overflow:hidden; background:rgba(0,0,0,.16); transform:translateZ(18px); }
          .c365-family-card-inner img { display:block; width:100%; height:100%; object-fit:contain; object-position:center; }
          .c365-family-card-edge { position:absolute; left:10px; right:10px; bottom:8px; height:2px; background:linear-gradient(90deg,transparent,#CC0033 48%,transparent); opacity:.65; transform:translateZ(25px); }
          [data-scene="6"].is-visible .c365-family-card { animation: c365FamilyCardIn .9s cubic-bezier(.16,1,.3,1) both; animation-delay:calc(var(--aos-delay,0ms) + var(--card-index,0) * 90ms); }
          .c365-s6-intentions { border-top:1px solid rgba(255,255,255,.17); padding-top:clamp(24px,3vw,38px); }
          .c365-s6-question-heading { margin-bottom:22px; }
          .c365-s6-question-heading h3 { margin:10px 0 0; color:#fff; font-size:clamp(22px,2.6vw,34px); line-height:1.2; font-weight:850; letter-spacing:-.025em; }
          .c365-s6-question-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:clamp(24px,4vw,56px); row-gap:0; }
          .c365-s6-question { display:grid; grid-template-columns:30px minmax(0,1fr); gap:12px; align-items:start; padding:17px 0; border-bottom:1px solid rgba(255,255,255,.1); }
          .c365-s6-question-number { color:#CC0033; font-size:10px; font-weight:900; letter-spacing:.12em; padding-top:4px; }
          .c365-s6-question p { margin:0; color:rgba(255,255,255,.86); font-size:clamp(14px,1.25vw,17px); line-height:1.72; }
          .c365-s6-closing { margin:clamp(26px,3.5vw,42px) 0 0; padding:20px 0 20px 20px; border-left:3px solid #CC0033; color:#fff; font-size:clamp(18px,2vw,26px); line-height:1.45; font-weight:850; }
          .c365-s6-marquee { overflow:hidden; margin:30px calc(clamp(20px,4vw,52px) * -1) 0; padding:13px 0; border-top:1px solid rgba(255,255,255,.09); border-bottom:1px solid rgba(255,255,255,.09); background:rgba(0,0,0,.42); }
          .c365-s6-marquee-track { display:flex; width:max-content; gap:48px; white-space:nowrap; animation:marqueeRun 28s linear infinite; }
          .c365-s6-marquee-track span { display:inline-flex; align-items:center; gap:10px; color:rgba(255,255,255,.74); font-size:11px; font-weight:800; letter-spacing:.2em; text-transform:uppercase; }
          .c365-s6-marquee-track i { display:block; width:5px; height:5px; border-radius:50%; background:#CC0033; }
          @keyframes c365FamilyCardIn { from { opacity:0; transform:perspective(1000px) rotateY(-12deg) translate3d(0,20px,-24px); filter:blur(5px); } to { opacity:1; transform:perspective(1000px) rotateY(0) translate3d(0,0,0); filter:blur(0); } }
          @media (max-width:900px) { .c365-family-row { grid-template-columns:repeat(2,minmax(0,1fr)); gap:14px; } .c365-family-card { aspect-ratio:1.35 / 1; } }
          @media (max-width:640px) { .c365-s6-shell { padding-top:54px; } .c365-s6-main-title { font-size:clamp(23px,6.2vw,32px); } .c365-s6-question-grid { grid-template-columns:minmax(0,1fr); } .c365-family-row { gap:10px; margin-top:26px; } .c365-family-card { padding:7px; border-radius:9px; aspect-ratio:1.12 / 1; } .c365-family-card-index { top:9px; left:11px; } .c365-s6-closing { font-size:18px; } }
          @media (prefers-reduced-motion:reduce) { [data-scene="6"].is-visible .c365-family-card, .c365-s6-marquee-track { animation:none !important; } .c365-family-card { transition:none !important; } }
        `}</style>
      </section>

      {/* ═════════════════════════════════════
          §7  ไลฟ์ให้เป็น
      ═════════════════════════════════════ */}
      <section className="c365-scene" data-scene="7" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div ref={sec7BgRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/i-can-live2.png"
            alt="ไลฟ์ให้เป็น"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
</div>
        </div>
        <div className="c365-journey-heading" data-aos="fade-up" data-aos-delay="120">
          <p className="c365-journey-kicker">THE REAL PROFESSIONAL JOURNEY <span>01 / 03</span></p>
          <h2 className="c365-journey-title">LIVE TO START</h2>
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
      <section className="c365-scene" data-scene="8" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div ref={sec8BgRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/i-can-sale2.png"
            alt="ไลฟ์ให้ขายได้"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
</div>
        </div>
        <div className="c365-journey-heading" data-aos="fade-up" data-aos-delay="120">
          <p className="c365-journey-kicker">THE REAL PROFESSIONAL JOURNEY <span>02 / 03</span></p>
          <h2 className="c365-journey-title">LIVE TO CONVERT</h2>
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
      <section className="c365-scene" data-scene="9" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden' }}>
        <div ref={sec9BgRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <div className="c365-scene-bg-reveal">
<img
            className="c365-motion-bg" src="/images/i-can-reply1.png"
            alt="ไลฟ์ให้วัดผลและทำซ้ำได้"
            style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
          />
</div>
        </div>
        <div className="c365-journey-heading" data-aos="fade-up" data-aos-delay="120">
          <p className="c365-journey-kicker">THE REAL PROFESSIONAL JOURNEY <span>03 / 03</span></p>
          <h2 className="c365-journey-title">LIVE TO SCALE</h2>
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
          §10  BRAND PHILOSOPHY / LIVE COMMERCE
          Uses only the copy supplied for this section by the user.
      ══════════════════════════════════════ */}
      <section className="c365-scene c365-s10-section" data-scene="10" style={{ position: 'relative', minHeight: '100vh', overflow: 'hidden', background: '#080808', color: '#fff', isolation: 'isolate' }}>
        <div className="c365-s10-ambient" aria-hidden="true" />
        <div className="c365-s10-shell">
          <header className="c365-s10-header" data-aos="fade-up">
            <p className="c365-s10-kicker"><span>10</span> / OUR PHILOSOPHY</p>
            <h2 className="c365-s10-display">MORE THAN JUST <span>GOING LIVE.</span></h2>
          </header>

          <div className="c365-s10-lead-grid">
            <div className="c365-s10-lead-copy">
              <p className="c365-s10-opening" data-aos="fade-up">
                จริงค่ะ ใคร ๆ ก็สามารถเปิดไลฟ์ขายของได้
              </p>
              <p data-aos="fade-up" data-aos-delay="70">
                และเราไม่ได้คิดว่า ทุกคนจำเป็นต้องเสียเงินเรียนเพื่อเริ่มต้นในอาชีพนี้
              </p>
              <p className="c365-s10-key-copy" data-aos="fade-up" data-aos-delay="140">
                แต่ ระหว่าง การเปิดไลฟ์ขายของเป็น กับ การทำ Live Commerce ได้อย่างมีประสิทธิภาพนั้น  จริงๆแล้วมัน“ เป็นคนละเรื่องกัน”เลย
              </p>
              <p data-aos="fade-up" data-aos-delay="210">
                คนทำงานด้านนี้ไม่ได้มีหน้าที่แค่ไลฟ์ แค่พูดขายสินค้าให้จบๆไป   เริ่มจาก...แค่รู้หน้าที่ของการเป็น โฮสต์ไลฟ์ขายของที่มีคุณภาพ การเข้าใจทั้งคนดูและเข้าใจข้อมูลหลังจบไลฟ์  สำคัญคือเรื่องของจรรยาบรรณ สิทธิ กฎหมายไปจนถึงกฎของแพลตฟอร์มต่างๆ เหล่านี้เป็นแค่ส่วนเล็กๆเท่านั้นเอง
              </p>
            </div>

            <div className="c365-s10-photo-stage" data-aos="fade-left" data-aos-delay="180">
              <div className="c365-s10-photo-frame" aria-hidden="true" />
              <div className="c365-s10-photo-reveal">
                <img
                  src="https://ik.imagekit.io/creatr365/Elegant%20Garden%20Lounge%20Portrait.png"
                  alt="Portrait used in the Creatr365 philosophy section"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <span className="c365-s10-photo-index">CREATR365</span>
            </div>
          </div>

          <div className="c365-s10-story-rows">
            <div className="c365-s10-story-row" data-aos="fade-up">
              <div className="c365-s10-story-label">
                <span>01</span>
                <h3>KNOWLEDGE FOR EVERYONE</h3>
              </div>
              <div className="c365-s10-story-copy">
                <p>Creatr365 มีเนื้อหาให้เรียนรู้โดยได้ไม่จำเป็นต้องซื้อคอร์ส ก็สามารถเข้าถึงความรู้เรื่องกฎหมาย จรรยาบรรณ ความรับผิดชอบได้และอื่นๆได้  ส่วนคนที่อยากทำอาชีพนี้ ก็ต้องรู้ว่าความรับผิดชอบ หรือ การพูดขายของในไลฟ์ที่นั้น มีผลต่อผู้บริโภคขนาดไหน</p>
              </div>
            </div>

            <div className="c365-s10-story-row" data-aos="fade-up">
              <div className="c365-s10-story-label">
                <span>02</span>
                <h3>ROOM TO GROW</h3>
              </div>
              <div className="c365-s10-story-copy">
                <p>เพราะเจนอยากให้คนที่เข้ามาตรงนี้  “มีโอกาส” แม้เขาอาจยังไม่พร้อมในหลักสูตรที่มีค่าใช้จ่าย</p>
                <p>ทุกคนมีสิทธิ์เริ่มต้นได้ โดยไม่จำเป็นต้องมีต้นทุนชีวิตเท่ากัน แต่ทุกคนควรมีโอกาสพัฒนาตัวเองให้ดีกว่าเมื่อวาน</p>
                <p>และวันหนึ่งเมื่อเขาสะดวก หรือ มีรายได้  พร้อมที่จะลงทุนในความรู้เพิ่มเติม เขาสามารถกลับมาเรียนต่อได้โดยไม่รู้สึกว่า ที่ผ่านมาไม่มีคุณค่า</p>
              </div>
            </div>

            <div className="c365-s10-story-row" data-aos="fade-up">
              <div className="c365-s10-story-label">
                <span>03</span>
                <h3>PROFESSIONAL DEVELOPMENT</h3>
              </div>
              <div className="c365-s10-story-copy">
                <p>ส่วนหลักสูตรที่มีค่าใช้จ่าย คือการลงทุนเพื่อพัฒนาทักษะให้ลึกขึ้น มีโครงสร้างการเรียนรู้ การฝึกฝน และการประเมินผลที่เป็นระบบมากขึ้น</p>
                <p>เราไม่ได้บอกว่าทุกคนต้องเรียน และไม่ได้บอกว่าคนที่ไม่ได้เรียนจะขายของไม่เป็น</p>
                <p>เราเพียงเชื่อว่า หากต้องการทำสิ่งหนึ่งให้เป็นอาชีพ เราควรให้คุณค่ากับความรู้ ความรับผิดชอบ และการพัฒนาตัวเองในอาชีพนั้นด้วย</p>
              </div>
            </div>
          </div>

          <p className="c365-s10-final-statement" data-aos="fade-up">
            เพราะการทำให้ขายได้เป็นเรื่องหนึ่ง แต่การทำให้ดี ถูกต้อง และเติบโตได้อย่างยั่งยืน เป็นอีกเรื่องหนึ่งค่ะ
          </p>
        </div>

        <style>{`
          .c365-s10-section { padding:clamp(62px,7vw,96px) clamp(20px,6vw,84px) clamp(70px,8vw,110px); box-sizing:border-box; }
          .c365-s10-ambient { position:absolute; inset:0; z-index:-1; pointer-events:none; background:radial-gradient(ellipse at 78% 18%,rgba(204,0,51,.15),transparent 38%),linear-gradient(135deg,rgba(255,255,255,.018),transparent 52%); }
          .c365-s10-shell { position:relative; width:min(1320px,100%); margin:0 auto; }
          .c365-s10-kicker { margin:0; color:rgba(255,255,255,.48); font-size:10px; font-weight:900; letter-spacing:.34em; text-transform:uppercase; }
          .c365-s10-kicker span { color:#CC0033; }
          .c365-s10-display { margin:18px 0 0; color:#fff; font-size:clamp(34px,6.1vw,76px); line-height:.94; font-weight:900; letter-spacing:-.055em; text-transform:uppercase; }
          .c365-s10-display span { color:#CC0033; display:inline-block; }
          .c365-s10-lead-grid { display:grid; grid-template-columns:minmax(0,1.12fr) minmax(280px,.72fr); align-items:center; gap:clamp(30px,5vw,76px); margin-top:clamp(32px,4.5vw,58px); }
          .c365-s10-lead-copy { min-width:0; }
          .c365-s10-lead-copy p { margin:0 0 17px; color:rgba(255,255,255,.76); font-size:clamp(14px,1.2vw,17px); line-height:1.9; }
          .c365-s10-lead-copy .c365-s10-opening { color:#fff; font-size:clamp(23px,2.5vw,34px); line-height:1.35; font-weight:900; }
          .c365-s10-lead-copy .c365-s10-key-copy { color:#fff; font-weight:750; border-left:2px solid #CC0033; padding-left:17px; }
          .c365-s10-photo-stage { position:relative; width:100%; max-width:480px; justify-self:end; isolation:isolate; }
          .c365-s10-photo-frame { position:absolute; inset:4% -4% -3% 7%; border:1px solid rgba(255,255,255,.27); transform:rotate(2.5deg) scale(.97); opacity:.4; transition:transform 1.1s cubic-bezier(.16,1,.3,1),opacity 1s ease; }
          [data-scene="10"].is-visible .c365-s10-photo-frame { transform:rotate(0) scale(1); opacity:.8; }
          .c365-s10-photo-reveal { position:relative; overflow:hidden; background:#171717; box-shadow:0 26px 65px rgba(0,0,0,.42); opacity:.25; transform:translate3d(20px,18px,0) scale(.97); clip-path:inset(8% 0 0 12%); transition:opacity .9s ease,transform 1.2s cubic-bezier(.16,1,.3,1),clip-path 1.2s cubic-bezier(.16,1,.3,1); }
          [data-scene="10"].is-visible .c365-s10-photo-reveal { opacity:1; transform:translate3d(0,0,0) scale(1); clip-path:inset(0); }
          .c365-s10-photo-reveal img { display:block; width:100%; height:min(64vw,690px); max-height:690px; object-fit:contain; object-position:center; }
          .c365-s10-photo-index { position:absolute; right:0; bottom:-28px; color:rgba(255,255,255,.3); font-size:9px; font-weight:900; letter-spacing:.34em; }
          .c365-s10-story-rows { margin-top:clamp(54px,7vw,90px); border-top:1px solid rgba(255,255,255,.18); }
          .c365-s10-story-row { display:grid; grid-template-columns:minmax(190px,.62fr) minmax(0,1.38fr); gap:clamp(28px,6vw,90px); padding:clamp(26px,3.6vw,46px) 0; border-bottom:1px solid rgba(255,255,255,.13); }
          .c365-s10-story-label span { display:block; color:#CC0033; font-size:10px; font-weight:900; letter-spacing:.2em; }
          .c365-s10-story-label h3 { margin:12px 0 0; color:#fff; font-size:clamp(17px,1.7vw,23px); line-height:1.2; font-weight:900; letter-spacing:.025em; }
          .c365-s10-story-copy { min-width:0; }
          .c365-s10-story-copy p { margin:0 0 15px; color:rgba(255,255,255,.76); font-size:clamp(14px,1.18vw,16px); line-height:1.9; }
          .c365-s10-story-copy p:last-child { margin-bottom:0; }
          .c365-s10-final-statement { margin:clamp(42px,5vw,64px) 0 0; padding:clamp(24px,3vw,38px) 0 0; border-top:2px solid #CC0033; color:#fff; font-size:clamp(21px,2.8vw,36px); font-weight:900; line-height:1.4; letter-spacing:-.025em; }
          @media (max-width:900px) { .c365-s10-lead-grid { grid-template-columns:minmax(0,1fr); } .c365-s10-photo-stage { max-width:520px; width:min(100%,520px); justify-self:center; } .c365-s10-photo-reveal img { height:min(86vw,580px); } }
          @media (max-width:640px) { .c365-s10-section { padding:54px 20px 70px; } .c365-s10-display { font-size:clamp(31px,9vw,48px); } .c365-s10-story-row { grid-template-columns:minmax(0,1fr); gap:15px; } .c365-s10-story-label h3 { margin-top:7px; } .c365-s10-final-statement { font-size:23px; } }
          @media (prefers-reduced-motion:reduce) { .c365-s10-photo-frame,.c365-s10-photo-reveal { transition:none !important; transform:none !important; clip-path:none !important; opacity:1 !important; } }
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

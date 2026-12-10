"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import Ephyra from "./Ephyra";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const NAV = [
  ["Home", "home"], ["About", "about"], ["Yoga", "yoga"], ["Massages", "massages"],
  ["Rituals", "rituals"], ["Online", "online"], ["Contact", "contact"],
] as const;
const WA = "https://wa.me/6287860841408";

/* ---------- pieces ---------- */
function Split({ text }: { text: string }) {
  return (
    <>
      {text.split("|").map((l, i) => (
        <span key={i} className="split-line">
          <span data-line className={l.startsWith("*") ? "olive" : undefined}>{l.replace(/\*/g, "")}</span>
        </span>
      ))}
    </>
  );
}

/** Venetian-blind reveal: slats in the section colour turn edge-on as the picture arrives. */
function Blinds({ n = 7 }: { n?: number }) {
  return <div className="blinds" aria-hidden="true">{Array.from({ length: n }, (_, i) => <span key={i} />)}</div>;
}

/** Slat flip: the picture is cut into strips that turn over one after another to show the next image. */
function FlipImage({ src, alt, axis = "y", n = 6, pos = "50% 50%", className = "", reveal = false, onClick }: {
  src: string; alt: string; axis?: "x" | "y"; n?: number; pos?: string; className?: string; reveal?: boolean; onClick?: () => void;
}) {
  const [st, setSt] = useState({ a: src, b: src, f: false, cur: src });
  if (st.cur !== src) setSt((s) => (s.f ? { a: src, b: s.b, f: false, cur: src } : { a: s.a, b: src, f: true, cur: src }));
  const v = axis === "y";
  return (
    <div className={`slats ${v ? "v" : "h"} ${st.f ? "is-flipped" : ""} ${className}`} onClick={onClick} role="img" aria-label={st.f ? alt : alt}>
      {Array.from({ length: n }, (_, i) => {
        const slat = v ? { left: `${(i * 100) / n}%`, width: `${100 / n + 0.2}%` } : { top: `${(i * 100) / n}%`, height: `${100 / n + 0.2}%` };
        const img = v ? { width: `${n * 100}%`, left: `${-i * 100}%`, height: "100%", top: 0 } : { height: `${n * 100}%`, top: `${-i * 100}%`, width: "100%", left: 0 };
        return (
          <div key={i} className="slat" style={slat}>
            <div className="slat-inner" style={{ transitionDelay: `${i * 75}ms` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="face"><img src={st.a} alt="" style={{ ...img, objectPosition: pos }} draggable={false} decoding="async" /></div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <div className="face back"><img src={st.b} alt="" style={{ ...img, objectPosition: pos }} draggable={false} decoding="async" /></div>
            </div>
          </div>
        );
      })}
      {reveal && <Blinds />}
    </div>
  );
}

/* ---------- data ---------- */
const POOL = [
  "/img/shala-class.webp", "/img/purification.webp", "/img/warrior.webp", "/img/garden-yoga.webp",
  "/img/ritual-circle.webp", "/img/yoga-goddess.webp", "/img/ayurveda-herbs.webp", "/img/aromatherapy.webp",
  "/img/shala-dancer.webp", "/img/greeva-vasti.webp", "/img/ritual-priest.webp", "/img/portrait.webp",
];
const MODS = ["Ayurveda", "Acupuncture", "Craniosacral", "Massage & Spa", "Cacao Ceremony", "Mat Pilates"];
const YOGA = [
  { t: "Yang to Yin Flow", d: "Energising movement melting into long-held postures for deep rest.", time: "1 hr", p: "IDR 1,000,000", img: "/img/shala-dancer.webp", pos: "50% 50%" },
  { t: "Yin Yoga", d: "Slow, held poses that release tension and restore the flow of energy.", time: "1 hr 30", p: "IDR 1,000,000", img: "/img/portrait.webp", pos: "50% 40%" },
  { t: "Kundalini Yoga", d: "Kriyas, breathwork and meditation for energy, calm and self-discovery.", time: "1 hr", p: "IDR 1,000,000", img: "/img/yoga-goddess.webp", pos: "50% 30%" },
];
const MASSAGE = [
  { t: "Balinese Massage", d: "Soft to medium pressure with long strokes and gentle stretches.", img: "/img/balinese-massage.webp" },
  { t: "Aromatherapy", d: "Essential oils woven into Balinese technique for body and mind.", img: "/img/aromatherapy.webp" },
  { t: "Deep Tissue", d: "Firm pressure that eases chronic pain and deep muscle tension.", img: "/img/deep-tissue.webp" },
];
const RITUALS = [
  { t: "Balinese Water Purification", s: "Immerse yourself in the heart of Balinese spirituality", time: "4 hr", p: "IDR 1.5M", img: "/img/purification.webp" },
  { t: "Authentic Balinese Purification", s: "Group ceremony for up to 30 guests", time: "3 hr", p: "IDR 5M", img: "/img/ritual-priest.webp" },
  { t: "Patra Pinda Sweda", s: "Warm herbal oil compress for joints and circulation", time: "1 hr", p: "IDR 1.2M", img: "/img/ayurveda-herbs.webp" },
  { t: "Ayurveda Workshop", s: "Daily regimen and Abhyanga self-massage", time: "1 hr", p: "IDR 2M", img: "/img/greeva-vasti.webp" },
];
const ONLINE = [
  { t: "Nervous System Rewire", d: "Vagus nerve activation, restorative yoga and a live sound bath.", p: "IDR 1,500,000" },
  { t: "Online Yang to Yin Flow", d: "Dynamic flow into deep, held release, from your own space.", p: "IDR 1,000,000" },
  { t: "Online Yin Yoga", d: "Long holds that soften tension and replenish energy.", p: "IDR 1,000,000" },
];

/* hero kinetic grid: one tile turns over every 2.4s to a picture not on screen; paused while off-screen */
function HeroTiles() {
  const ref = useRef<HTMLDivElement>(null);
  const [tiles, setTiles] = useState(POOL.slice(0, 5));
  const flipTile = (i: number) =>
    setTiles((t) => {
      const free = POOL.filter((p) => !t.includes(p));
      const next = free[Math.floor(Math.random() * free.length)];
      return t.map((s, k) => (k === i ? next : s));
    });
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const order = [2, 0, 4, 1, 3];
    let n = 0, id = 0 as unknown as ReturnType<typeof setInterval>, on = false;
    const start = () => { if (!on) { on = true; id = setInterval(() => flipTile(order[n++ % order.length]), 2400); } };
    const stop = () => { on = false; clearInterval(id); };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !document.hidden ? start() : stop()), { threshold: 0.35 });
    io.observe(ref.current!);
    return () => { stop(); io.disconnect(); };
  }, []);
  return (
    <div className="tiles" ref={ref}>
      {tiles.map((src, i) => (
        <FlipImage key={i} src={src} alt="Life at The Ayur Hub" axis={i % 2 ? "x" : "y"} n={i === 0 ? 5 : 4} reveal onClick={() => flipTile(i)} />
      ))}
    </div>
  );
}

/* ---------- site ---------- */
export default function Site() {
  const root = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [menu, setMenu] = useState(false);
  const [mas, setMas] = useState(0);
  const [rit, setRit] = useState(0);
  // pre-decode every picture while idle so scrolling never waits on an image decode
  useEffect(() => {
    const all = Array.from(new Set([...POOL, "/img/balinese-massage.webp", "/img/deep-tissue.webp", "/img/ritual-wide.webp"]));
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 400));
    let i = 0;
    const next = () => {
      if (i >= all.length) return;
      const im = new window.Image(); im.src = all[i++];
      im.decode().catch(() => {}).finally(() => ric(next));
    };
    const kick = () => ric(next);
    if (document.readyState === "complete") kick(); else window.addEventListener("load", kick, { once: true });
  }, []);

  // smooth scroll
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.12, smoothWheel: true, syncTouch: false });
    lenisRef.current = lenis;
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
      return () => { gsap.ticker.remove(tick); lenis.destroy(); };
    }
  }, []);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMenu(false);
    const el = document.getElementById(id);
    if (!el) return;
    const hh = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
    const top = Math.round(el.getBoundingClientRect().top + window.scrollY - hh);
    requestAnimationFrame(() => {
      if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.2 });
      else window.scrollTo({ top });
    });
    history.replaceState(null, "", `#${id}`);
  };

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".hero [data-line]", { yPercent: 110, duration: 1.4, stagger: 0.1 })
        .to(".hero .blinds > span", { rotationY: 90, transformPerspective: 700, duration: 1.1, stagger: 0.035, ease: "power3.inOut" }, 0.15)
        .from(".hero [data-fade]", { y: 22, opacity: 0, duration: 1, stagger: 0.08 }, 0.5)
        .from(".header-in > *", { y: -12, opacity: 0, duration: 1 }, 0.2);

      gsap.utils.toArray<HTMLElement>("section:not(.hero)").forEach((s) => {
        const st = { trigger: s, start: "top 72%", once: true };
        gsap.from(s.querySelectorAll("[data-line]"), { yPercent: 110, duration: 1.1, stagger: 0.08, ease: "expo.out", scrollTrigger: st });
        gsap.from(s.querySelectorAll("[data-fade]"), { y: 24, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", scrollTrigger: st });
        // venetian-blind reveal: slats turn edge-on to uncover each picture
        s.querySelectorAll<HTMLElement>(".blinds").forEach((b, k) => {
          gsap.to(b.children, {
            rotationY: 90, transformPerspective: 700, duration: 1, stagger: 0.05, delay: k * 0.12, ease: "power3.inOut",
            scrollTrigger: st, onComplete: () => { b.style.visibility = "hidden"; },
          });
        });
      });
    });
    // highlight the menu item of the section in view
    gsap.utils.toArray<HTMLElement>("main > section[id]").forEach((sec) => {
      ScrollTrigger.create({
        trigger: sec, start: "top 50%", end: "bottom 50%",
        onToggle: (self) => {
          if (!self.isActive) return;
          document.querySelectorAll(".header [data-nav]").forEach((n) => n.classList.toggle("active", n.getAttribute("data-nav") === sec.id));
        },
      });
    });
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => window.removeEventListener("load", refresh);
  }, { scope: root });

  const nextMas = (mas + 1) % MASSAGE.length;

  return (
    <div ref={root}>
      <header className="header">
        <div className="header-in">
          <a href="#home" className="brand" onClick={(e) => go(e, "home")} aria-label="The Ayur Hub home">
            <Image src="/img/logo.png" alt="The Ayur Hub" width={600} height={283} priority style={{ height: "var(--logo-h)", width: "auto" }} />
          </a>
          <nav aria-label="Main">
            {NAV.map(([l, id]) => <a key={id} href={`#${id}`} data-nav={id} className="navlink" onClick={(e) => go(e, id)}>{l}</a>)}
          </nav>
          <button className="burger" aria-label="Open menu" onClick={() => setMenu(true)}>
            <svg width="20" height="12" viewBox="0 0 20 12"><path d="M0 1h20M0 11h20" stroke="currentColor" strokeWidth="1.5" /></svg>
          </button>
        </div>
      </header>
      <main>
        {/* ---------------- HERO ---------------- */}
        <section id="home" className="frame hero">
          <Ephyra count={6} light />
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1 className="display"><Split text="Relax|Release|*Reload" /></h1>
              <p className="lede" data-fade>
                Ancient Ayurvedic and Balinese healing meets modern holistic practice. Treatments, yoga, rituals and retreats in Bali, and online.
              </p>
              <div className="mods" data-fade>{MODS.map((m) => <span key={m}>{m}</span>)}</div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }} data-fade>
                <a href="#yoga" className="btn solid" onClick={(e) => go(e, "yoga")}>Explore <span className="arr">→</span></a>
                <a href={WA} target="_blank" rel="noopener" className="btn">Book on WhatsApp</a>
              </div>
            </div>
            <HeroTiles />
          </div>
        </section>

        {/* ---------------- ABOUT ---------------- */}
        <section id="about" className="frame linen">
          <div className="wrap about-grid">
            <div className="ph">
              <Image src="/img/ritual-circle.webp" alt="Balinese ritual circle at The Ayur Hub" fill sizes="(max-width:1023px) 100vw, 32vw" style={{ objectPosition: "35% 50%" }} /><Blinds />
            </div>
            <div className="col">
              <h2 className="h2"><Split text="Wellbeing is|not one size|*fits all" /></h2>
              <p className="lede" data-fade>
                Sometimes movement, sometimes deep rest, sometimes a treatment, or simply time away from the noise. Come as you are.
              </p>
              <div className="list2" data-fade>
                {["Ayurveda", "Acupuncture", "Purification", "Craniosacral", "Massage & Spa", "Yoga & Pilates", "Cacao Ceremony", "Retreats"].map((m) => <span key={m}>{m}</span>)}
              </div>
              <div className="facts" data-fade>
                <div><b>Daily</b><span>10:00 – 20:00</span></div>
                <div><b>Bali</b><span>Studio &amp; home visits</span></div>
                <div><b>Online</b><span>Live classes</span></div>
              </div>
            </div>
            <div className="stack">
              <div className="ph"><Image src="/img/ayurveda-herbs.webp" alt="Ayurvedic herbs and spices" fill sizes="(max-width:1023px) 50vw, 22vw" /><Blinds /></div>
              <div className="ph"><Image src="/img/greeva-vasti.webp" alt="Greeva Vasti treatment" fill sizes="(max-width:1023px) 50vw, 22vw" /><Blinds /></div>
            </div>
          </div>
        </section>

        {/* ---------------- YOGA ---------------- */}
        <section id="yoga" className="frame dark">
          <div className="wrap yoga-grid">
            <div className="col">
              <h2 className="h2"><Split text="Daily|*Yoga" /></h2>
              <p className="lede" data-fade>Classes in our open-air shala, private sessions, groups of up to twenty, or live online.</p>
              <div className="chips" data-fade>{["Private 1:1", "Group 1:20", "Online"].map((c) => <span key={c} className="chip">{c}</span>)}</div>
              <div data-fade><a href={WA} target="_blank" rel="noopener" className="btn solid">Reserve a mat <span className="arr">→</span></a></div>
            </div>
            {YOGA.map((y) => (
              <a key={y.t} href="#contact" className="ph ycard" onClick={(e) => go(e, "contact")} aria-label={`Book ${y.t}`}>
                <Image src={y.img} alt={y.t} fill sizes="(max-width:1023px) 100vw, 22vw" style={{ objectPosition: y.pos }} />
                <div className="cap">
                  <h3>{y.t}</h3>
                  <p>{y.d}</p>
                  <div className="row"><span>{y.time}</span><span className="price">{y.p}</span></div>
                </div>
                <div className="ins" aria-hidden="true">{Array.from({ length: 6 }, (_, k) => <span key={k} style={{ transitionDelay: `${k * 55}ms` }} />)}</div>
                <div className="info" aria-hidden="true">
                  <h3>{y.t}</h3>
                  <span className="big">{y.p.replace("IDR ", "")}<em>IDR · {y.time}</em></span>
                  <span className="desc">{y.d}</span>
                  <span className="cta">Book this class →</span>
                </div>
                <Blinds />
              </a>
            ))}
          </div>
        </section>

        {/* ---------------- MASSAGES ---------------- */}
        <section id="massages" className="frame paper">
          <div className="wrap mas-grid">
            <div className="col">
              <h2 className="h2"><Split text="Massage|*& Spa" /></h2>
              <div className="tabs" data-fade>
                {MASSAGE.map((m, i) => (
                  <button key={m.t} className={`tab ${mas === i ? "on" : ""}`} onClick={() => setMas(i)} onMouseEnter={() => setMas(i)} aria-pressed={mas === i}>
                    <h3>{m.t}</h3><span className="n">60 min</span><p>{m.d}</p>
                  </button>
                ))}
              </div>
              <div data-fade><a href={WA} target="_blank" rel="noopener" className="btn">Book a massage <span className="arr">→</span></a></div>
            </div>
            <div className="mas-media">
              <div style={{ minHeight: 0, display: "grid" }}>
                <FlipImage src={MASSAGE[mas].img} alt={MASSAGE[mas].t} n={5} reveal />
              </div>
              <div className="side">
                <div style={{ minHeight: 0, display: "grid" }}>
                  <FlipImage src={MASSAGE[nextMas].img} alt={MASSAGE[nextMas].t} axis="x" n={5} reveal onClick={() => setMas(nextMas)} />
                </div>
                <div className="pricebox" data-fade><span>Every massage</span><b>IDR 450,000</b><span>60 minutes</span></div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- RITUALS ---------------- */}
        <section id="rituals" className="frame dark">
          <div className="wrap rit-grid">
            <div className="col">
              <h2 className="h2"><Split text="Rituals &|*Ayurveda" /></h2>
              <div data-fade>
                {RITUALS.map((r, i) => (
                  <div key={r.t} className={`rrow ${rit === i ? "on" : ""}`} onMouseEnter={() => setRit(i)} onClick={() => setRit(i)}>
                    <h3>{r.t}<small>{r.s}</small></h3>
                    <span className="d">{r.time}</span>
                    <span className="price">{r.p}</span>
                  </div>
                ))}
              </div>
              <div data-fade style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                <a href={WA} target="_blank" rel="noopener" className="btn solid">Book a ritual <span className="arr">→</span></a>
                {["Acupuncture", "Craniosacral", "Vagal Toning"].map((c) => <span key={c} className="chip">{c}</span>)}
              </div>
            </div>
            <div style={{ minHeight: 0, display: "grid" }}>
              <FlipImage src={RITUALS[rit].img} alt={RITUALS[rit].t} n={6} reveal />
            </div>
          </div>
        </section>

        {/* ---------------- ONLINE ---------------- */}
        <section id="online" className="frame sand">
          <div className="wrap on-grid">
            <div className="mosaic">
              <div className="ph"><Image src="/img/garden-yoga.webp" alt="Garden yoga class" fill sizes="(max-width:1023px) 50vw, 26vw" /><Blinds /></div>
              <div className="ph"><Image src="/img/ritual-wide.webp" alt="Healing circle" fill sizes="(max-width:1023px) 50vw, 20vw" style={{ objectPosition: "70% 50%" }} /><Blinds /></div>
              <div className="ph"><Image src="/img/warrior.webp" alt="Warrior pose" fill sizes="(max-width:1023px) 50vw, 20vw" /><Blinds /></div>
            </div>
            <div className="col">
              <h2 className="h2"><Split text="Practice|*from home" /></h2>
              <p className="lede" data-fade>Live classes and home-service treatments across Bali, whenever staying in feels right.</p>
              <div data-fade>
                {ONLINE.map((o) => (
                  <div key={o.t} className="oitem"><h3>{o.t}</h3><span className="price">{o.p}</span><p>{o.d}</p></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------------- CONTACT ---------------- */}
        <section id="contact" className="frame dark">
          <Ephyra count={6} tone="root" />
          <div className="wrap ct-grid">
            <div className="ph"><Image src="/img/shala-dancer.webp" alt="Yoga in the open-air shala" fill sizes="(max-width:1023px) 100vw, 28vw" style={{ objectPosition: "60% 50%" }} /><Blinds /></div>
            <div className="ct-main">
              <div className="ct-head">
                <h2 className="h2"><Split text="Come as|*you are" /></h2>
                <p className="lede" data-fade>Heal. Nourish. Evolve. Tell us what you need today and we will find what feels right for you.</p>
              </div>
              <div className="ct-body">
                <div className="ct-cards" data-fade>
                  <a href="mailto:theayurhub@gmail.com" className="ct-card"><span>Email</span><b>theayurhub@gmail.com</b><i>→</i></a>
                  <a href={WA} target="_blank" rel="noopener" className="ct-card"><span>WhatsApp</span><b>+62 878 6084 1408</b><i>→</i></a>
                  <div className="ct-card"><span>Open daily</span><b>10:00 – 20:00</b></div>
                  <div className="ct-card"><span>Where</span><b>Bali studio, home visits &amp; online</b></div>
                </div>
                <form
                  className="form" data-fade
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    const body = encodeURIComponent(`${f.get("msg")}\n\n${f.get("name")} · ${f.get("email")}`);
                    window.location.href = `mailto:theayurhub@gmail.com?subject=${encodeURIComponent("Enquiry from website")}&body=${body}`;
                  }}
                >
                  <div className="frow">
                    <input name="name" placeholder="Name" required aria-label="Name" />
                    <input name="email" type="email" placeholder="Email" required aria-label="Email" />
                  </div>
                  <textarea name="msg" placeholder="What would you like to book?" aria-label="Message" />
                  <button type="submit" className="btn solid">Send message <span className="arr">→</span></button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" onClick={(e) => go(e, "home")} aria-label="Back to top">
          <Image src="/img/logo.png" alt="The Ayur Hub" width={600} height={283} style={{ height: 58, width: "auto" }} />
        </a>
        <nav aria-label="Footer">
          {NAV.map(([l, id]) => <a key={id} href={`#${id}`} className="navlink" onClick={(e) => go(e, id)}>{l}</a>)}
        </nav>
        <small>© 2025 The Ayur Hub</small>
      </footer>

      {menu && (
        <div className="mnav" role="dialog" aria-modal="true">
          <button className="burger" style={{ position: "absolute", top: 20, right: 20, display: "grid" }} aria-label="Close menu" onClick={() => setMenu(false)}>✕</button>
          {NAV.map(([l, id]) => <a key={id} href={`#${id}`} className="navlink" onClick={(e) => go(e, id)}>{l}</a>)}
        </div>
      )}
    </div>
  );
}

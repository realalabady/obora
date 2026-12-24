import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Quote, ShieldCheck, Star, Store, Truck } from "lucide-react";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../store/useStore";
import { inCategory, byCategoryRank } from "../../utils/storefront";
import { HOME_TABS, HOME_TAB_LIMIT } from "../../config/site";
import type { HeroSlide, Review, WideBanner } from "../../data/landingContent";
import "./Home.css";

const SLIDE_MS = 5000;
const SLIDE_MOVE_MS = 520; // أطول بقليل من مدة الحركة في Home.css

const FEATURES = [
  { icon: Store, title: "تسوق آمن", note: "استمتع بتجربة آمنة وخصوصية تامة" },
  { icon: Truck, title: "خدمة العملاء", note: "تواصل معنا في أي وقت" },
  { icon: ShieldCheck, title: "شحن سريع", note: "استلم طلبك في وقت قياسي" },
];

/** سلايدر دائري: ثلاث نسخ من الشرائح، ويقفز بلا حركة إلى النسخة الوسطى عند الطرف. */
const Hero: React.FC<{ slides: HeroSlide[] }> = ({ slides }) => {
  const N = slides.length;
  const loop = [...slides, ...slides, ...slides];
  const last = loop.length - 1;
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(N);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const dragged = useRef(false);

  const go = useCallback((step: number) => {
    setAnimate(true);
    setIndex((i) => (reduce ? ((i + step) % N) + N : Math.min(Math.max(i + step, 0), last)));
  }, [reduce, N, last]);

  useEffect(() => {
    if (reduce || paused || N < 2) return;
    const id = window.setInterval(() => { if (!document.hidden) go(1); }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [go, paused, reduce, N]);

  // مؤقّت لا transitionend: المتصفح لا يطلق الحدث إن قوطعت الحركة أو أُخفيت الصفحة.
  useEffect(() => {
    if (index >= N && index < 2 * N) return;
    const id = window.setTimeout(() => {
      setAnimate(false);
      setIndex((index % N) + N);
    }, SLIDE_MOVE_MS);
    return () => window.clearTimeout(id);
  }, [index, N]);

  const onUp = (e: React.PointerEvent) => {
    if (startX.current === null) return;
    const dx = e.clientX - startX.current;
    startX.current = null;
    dragged.current = Math.abs(dx) > 40;
    if (dragged.current && N > 1) go(dx > 0 ? 1 : -1);
  };

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="العروض" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div
        className={`hero-track ${animate && !reduce ? "" : "is-still"}`}
        style={{ "--i": index } as React.CSSProperties}
        onPointerDown={(e) => { startX.current = e.clientX; dragged.current = false; }}
        onPointerUp={onUp}
        onPointerCancel={() => { startX.current = null; }}
      >
        {loop.map((s, i) => (
          <Link key={i} to={s.to} className={`hero-slide ${i === index ? "is-current" : ""}`} draggable={false} tabIndex={i === index ? 0 : -1} aria-hidden={i !== index} onClick={(e) => { if (dragged.current) e.preventDefault(); }}>
            <picture>
              <source media="(max-width: 767px)" srcSet={s.mobile || s.image} />
              <img src={s.image} alt={s.alt} draggable={false} fetchPriority={i === N ? "high" : "auto"} />
            </picture>
          </Link>
        ))}
      </div>
      {N > 1 && <div className="hero-ctrl">
        <button onClick={() => go(-1)} aria-label="السابق"><ChevronRight size={20} /></button>
        {slides.map((_, i) => (
          <button key={i} className={`hero-dot ${index % N === i ? "is-on" : ""}`} aria-label={`الشريحة ${i + 1}`} aria-current={index % N === i} onClick={() => { setAnimate(true); setIndex(N + i); }} />
        ))}
        <button onClick={() => go(1)} aria-label="التالي"><ChevronLeft size={20} /></button>
      </div>}
    </section>
  );
};

const Reviews: React.FC<{ reviews: Review[] }> = ({ reviews }) => {
  const count = reviews.length;
  const ref = useRef<HTMLDivElement>(null);
  const [range, setRange] = useState({ from: 1, to: 3 });
  const measure = useCallback(() => {
    const el = ref.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + 24;
    const from = Math.round(Math.abs(el.scrollLeft) / step) + 1;
    const per = Math.max(1, Math.round((el.clientWidth + 24) / step));
    setRange({ from, to: Math.min(from + per - 1, count) });
  }, [count]);
  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);
  const move = (dir: number) => {
    const card = ref.current?.firstElementChild as HTMLElement | null;
    if (card) ref.current!.scrollBy({ left: -dir * (card.offsetWidth + 24), behavior: "smooth" });
  };
  return (
    <section className="reviews">
      <div className="shell">
        <header>
          <h2>آراء العملاء</h2>
          <span>{range.from}–{range.to} من {count}</span>
          <button onClick={() => move(-1)} disabled={range.from === 1} aria-label="السابق"><ChevronRight size={18} /></button>
          <button onClick={() => move(1)} disabled={range.to >= count} aria-label="التالي"><ChevronLeft size={18} /></button>
        </header>
        <div className="reviews-row" ref={ref} onScroll={measure}>
          {reviews.map((t, i) => (
            <article key={i}>
              <div className="reviews-top"><Quote size={24} fill="currentColor" aria-hidden="true" /><span role="img" aria-label={`${t.rating} من 5`}>{[1, 2, 3, 4, 5].map((n) => <Star key={n} className={n > t.rating ? "is-off" : ""} size={17} fill="currentColor" strokeWidth={0} />)}</span></div>
              <p>{t.text}</p>
              <footer>{t.avatar ? <img src={t.avatar} alt="" width="40" height="40" loading="lazy" /> : <i aria-hidden="true">{t.name.trim().charAt(0)}</i>}<b>{t.name}</b></footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

/** قبل وصول الإعدادات يبقى مكان البانر محجوزاً، ثم يختفي إن أخفاه الأدمن. */
const Banner: React.FC<{ banner?: WideBanner }> = ({ banner }) => {
  if (banner?.hidden) return null;
  return (
    <section className="shell block">
      {banner ? <Link to={banner.to} className="wide-banner"><img src={banner.image} alt={banner.alt} loading="lazy" /></Link> : <div className="wide-banner" />}
    </section>
  );
};

const Home: React.FC = () => {
  const { products, landing } = useStore();
  const reduce = useReducedMotion();
  const [tab, setTab] = useState(0);
  const id = HOME_TABS[tab].categoryId;
  const shelf = products.filter((p) => inCategory(p, id)).sort(byCategoryRank(id)).slice(0, HOME_TAB_LIMIT);

  return (
    <div className="home">
      {landing
        ? <Hero key={landing.hero.length} slides={landing.hero} />
        : <section className="hero" aria-hidden="true"><div className="hero-wait" /></section>}

      <section className="shell block squares">
        {landing?.squares.map((b, i) => (
          <Link key={i} to={b.to} className={`square sq-${i}`} style={{ "--img": `url("${b.image}")`, "--img-m": `url("${b.mobile || b.image}")` } as React.CSSProperties}><h3>{b.title}</h3></Link>
        ))}
      </section>

      <section className="block">
        <div className="tabs" role="tablist">
          {HOME_TABS.map((t, i) => <button key={t.label} role="tab" aria-selected={tab === i} className={tab === i ? "is-on" : ""} onClick={() => setTab(i)}>{t.label}</button>)}
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} className="shell products-row" initial={{ opacity: 0, y: reduce ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}>
            {shelf.map((p) => <ProductCard key={p.id} product={p} />)}
          </motion.div>
        </AnimatePresence>
      </section>

      <Banner banner={landing?.banners.payment} />

      <section className="shell block features">
        {FEATURES.map((f) => (
          <div key={f.title}><i><f.icon size={30} strokeWidth={1.6} /></i><h2>{f.title}</h2><p>{f.note}</p></div>
        ))}
      </section>

      <Banner banner={landing?.banners.shipping} />
      {!!landing?.reviews.length && <Reviews reviews={landing.reviews} />}
      <Banner banner={landing?.banners.installments} />
    </div>
  );
};

export default Home;

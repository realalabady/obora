import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../store/useStore";
import "./Home.css";

/** شرائح الواجهة: رسومات أجهزة بلوحة TechMore. الأجهزة يساراً والنص يميناً. */
const SLIDES = [
  {
    image: "/images/hero-laptop.svg",
    imageWide: "/images/hero-laptop-wide.svg",
    position: "50% 50%",
    positionMobile: "50% 50%",
    alt: "لابتوب وسماعات رأس لاسلكية",
    caption: "لابتوبات · صوتيات",
  },
  {
    image: "/images/hero-phone.svg",
    imageWide: "/images/hero-phone-wide.svg",
    position: "50% 50%",
    positionMobile: "50% 50%",
    alt: "جوال وساعة ذكية وسماعات لاسلكية",
    caption: "جوالات · ساعات ذكية",
  },
];

/** ما نلتزم به في كل طلب. */
const PROMISES = [
  { name: "أصلي", note: "من الوكيل أو الموزّع المعتمد، بختم المصنع." },
  { name: "ضمان", note: "مدته وجهته مكتوبتان على صفحة كل جهاز." },
  { name: "شحن", note: "لكل مدن المملكة، ومجاني فوق ٢٥٠ ر.س." },
  { name: "دعم", note: "نساعدك تختار قبل الشراء، ونتابع بعده." },
];

const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];
const SLIDE_MS = 5000;

const Home: React.FC = () => {
  const { products, categories } = useStore();
  const reduce = useReducedMotion();
  const [slide, setSlide] = useState(0);

  // تبديل تلقائي للشرائح، ويتوقف إن طلب المستخدم تقليل الحركة.
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(
      () => setSlide((i) => (i + 1) % SLIDES.length),
      SLIDE_MS,
    );
    return () => window.clearInterval(id);
  }, [reduce]);

  const shelf = [
    ...products.filter((p) => p.featured),
    ...products.filter((p) => !p.featured),
  ].slice(0, 8);

  const rise = (i = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.6, delay: i * 0.06, ease },
  });

  const current = SLIDES[slide];

  return (
    <div className="home">
      {/* ١. الواجهة: صورة كاملة العرض، النص فوقها */}
      <section className="hero">
        <div className="hero-stage">
          <AnimatePresence mode="sync">
            <motion.div
              key={current.image}
              className="hero-layer"
              style={
                {
                  "--pos": current.position,
                  "--pos-m": current.positionMobile,
                } as React.CSSProperties
              }
              initial={reduce ? { opacity: 1 } : { opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 1.2, ease }}
            >
              {/* المكتب يأخذ قصّة ٢:١، والجوال يبقى على المربّع الكامل. */}
              <picture>
                <source
                  media="(min-width: 981px)"
                  type="image/svg+xml"
                  srcSet={current.imageWide}
                />
                <img
                  src={current.image}
                  alt={current.alt}
                  className="hero-img"
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
            </motion.div>
          </AnimatePresence>
          <div className="hero-scrim" />

          <div className="container hero-foot">
            <span className="meta hero-caption">{current.caption}</span>
            <div className="hero-dots">
              {SLIDES.map((s, i) => (
                <button
                  key={s.image}
                  className={`hero-dot ${i === slide ? "is-on" : ""}`}
                  aria-label={`الشريحة ${i + 1}`}
                  aria-current={i === slide}
                  onClick={() => setSlide(i)}
                />
              ))}
            </div>
          </div>
        </div>

          <div className="container hero-inner">
          <motion.div
            className="hero-text"
            initial={reduce ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease }}
          >
            <span className="meta hero-eyebrow">TechMore · أجهزة أصلية</span>
            <h1 className="display hero-title">تقنية تعمل كما وُعدت</h1>
            <p className="hero-lede">
              جوالات، لابتوبات، صوتيات وساعات ذكية. أصلية، بضمان مكتوب وسعر
              واضح.
            </p>
            <div className="hero-buttons">
              <Link to="/products" className="btn btn-primary btn-lg">
                تصفّح الأجهزة
              </Link>
              <Link
                to="/products?search=سماعة"
                className="btn btn-outline btn-lg"
              >
                الصوتيات
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ٢. التصنيفات: من قاعدة البيانات، فما يُضاف من لوحة التحكم يظهر هنا */}
      {categories.length > 0 && (
        <section className="section-tight cats">
          <div className="container">
            <motion.header className="sec-head" {...rise()}>
              <h2 className="display">تسوّق حسب الفئة</h2>
              <Link to="/products" className="section-link">
                كل الأجهزة
              </Link>
            </motion.header>
            <div className="cat-row">
              {categories.map((c, i) => (
                <motion.div key={c.id} {...rise(i)}>
                  <Link to={`/products?category=${c.id}`} className="cat">
                    <span className="cat-ring">
                      {c.image ? (
                        <img src={c.image} alt={c.name} loading="lazy" />
                      ) : (
                        <span className="cat-blank" />
                      )}
                    </span>
                    <span className="cat-label">{c.name}</span>
                    <span className="cat-hint meta">اكتشف الفئة</span>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ٤. ما نلتزم به */}
      <section className="section band stance">
        <div className="container">
          <motion.h2 className="display stance-title" {...rise()}>
            أربعة أشياء نلتزم بها في كل طلب.
          </motion.h2>
          <div className="stance-row">
            {PROMISES.map((s, i) => (
              <motion.div key={s.name} {...rise(i)}>
                <div className="stance-item">
                  <span className="stance-name display">{s.name}</span>
                  <span className="stance-note">{s.note}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ٥. الرف */}
      <section className="section">
        <div className="container">
          <motion.header className="sec-head" {...rise()}>
            <h2 className="display">الأكثر طلباً</h2>
            <Link to="/products" className="section-link">
              عرض الكل
            </Link>
          </motion.header>
          {shelf.length > 0 ? (
            <div className="grid grid-4">
              {shelf.map((p, i) => (
                <motion.div key={p.id} {...rise(i)}>
                  <ProductCard product={p} />
                </motion.div>
              ))}
            </div>
          ) : (
            <p className="quiet-note">
              لا توجد منتجات بعد. أضف أول جهاز من لوحة التحكم ليظهر هنا.
            </p>
          )}
        </div>
      </section>

      {/* ٦. الملحقات */}
      <section className="roll">
        <div className="container roll-grid">
          <motion.div className="roll-photo" {...rise()}>
            <img
              src="/images/accessories.svg"
              alt="سماعات رأس وعلبة سماعات لاسلكية وشاحن"
              loading="lazy"
            />
          </motion.div>
          <motion.div className="roll-text" {...rise(1)}>
            <span className="meta roll-eyebrow">الملحقات</span>
            <h2 className="display">كل ما يكمّل جهازك</h2>
            <p>
              شواحن، كابلات، سماعات وأغطية مختارة لتعمل مع جهازك من أول مرة.
              التوافق مكتوب على كل ملحق قبل الشراء.
            </p>
            <Link to="/products?search=شاحن" className="btn btn-primary btn-lg">
              تصفّح الملحقات
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;

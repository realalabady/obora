import React from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../store/useStore";
import { useReveal } from "../../hooks/useReveal";
import { media } from "../../config/media";
import "./About.css";

// كيف نختار الأجهزة — معايير لا شعارات. بلا أيقونات (BRAND.md §5).
const CRITERIA = [
  {
    k: "الأصالة",
    v: "نشتري من الوكيل أو الموزّع المعتمد فقط. كل جهاز يصلك بختم المصنع ورقمه التسلسلي قابل للتحقق.",
  },
  {
    k: "الضمان",
    v: "مدة الضمان وجهته مكتوبتان على صفحة كل منتج قبل الشراء، لا بعد الاستلام.",
  },
  {
    k: "المواصفات",
    v: "المعالج، الذاكرة، السعة، البطارية، والمنفذ. نكتب الأرقام كما هي من المصنّع، لا كما تقولها الإعلانات.",
  },
  {
    k: "التوافق",
    v: "نذكر مع كل ملحق الأجهزة التي يعمل معها، حتى يعمل من أول مرة بلا تخمين.",
  },
];

const About: React.FC = () => {
  const { storeInfo } = useStore();
  const storeName = storeInfo.storeName || "TechMore";
  const revealRef = useReveal<HTMLDivElement>();

  return (
    <div className="about-page" ref={revealRef}>
      <section className="about-hero">
        <div className="container about-hero-grid">
          <div className="reveal">
            <span className="meta about-eyebrow">عن {storeName}</span>
            <h1 className="display about-title">
              نبيع الجهاز بمواصفاته، لا بإعلانه
            </h1>
            <p className="about-lede">
              {storeName} متجر أجهزة إلكترونية أصلية: جوالات، لابتوبات،
              صوتيات، ساعات ذكية وملحقات. نختار كل جهاز ونكتب عنه ما نعرفه
              بالضبط: المواصفات، الضمان، وما في العلبة. ثم نترك القرار لك.
            </p>
          </div>
          <figure className="about-figure reveal">
            <div className="photo-frame about-photo">
              <img
                src={media.aboutHero}
                alt="سماعات رأس وساعة وجوال على سطح داكن"
                className="photo"
                width="1200"
                height="800"
              />
            </div>
          </figure>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="fold-rule" />
          <div className="criteria">
            <h2 className="display criteria-title">كيف نختار الأجهزة</h2>
            <dl className="criteria-list">
              {CRITERIA.map((c) => (
                <div key={c.k} className="criteria-row reveal">
                  <dt className="criteria-key display">{c.k}</dt>
                  <dd className="criteria-value">{c.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="about-band">
        <div className="photo-frame about-band-photo">
          <img
            src={media.aboutBand}
            alt="لابتوب بإضاءة لوحة المفاتيح في الظلام"
            className="photo"
            loading="lazy"
            width="2400"
            height="1030"
          />
        </div>
      </section>

      <section className="section">
        <div className="container about-close">
          <div className="reveal">
            <h2 className="display">
              الجهاز تشتريه مرة، وتستعمله كل يوم
            </h2>
            <p>
              لذلك لا نستعجل التشكيلة. ندخل الجهاز إذا استحق، ونخرجه إذا ظهر
              أفضل منه بنفس السعر، ونكتب لك السبب في وصفه. إن لم تجد ما تبحث
              عنه، اسأل — غالباً نعرف أين نجده.
            </p>
            <div className="about-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                تصفّح الأجهزة
              </Link>
              <Link to="/contact" className="btn btn-secondary btn-lg">
                اسألنا
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;

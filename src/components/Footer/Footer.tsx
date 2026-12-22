import React from "react";
import { Link } from "react-router-dom";
import { useStore } from "../../store/useStore";
import { categoryPath, isInFooter } from "../../utils/storefront";
import { whatsAppLink } from "../../utils/whatsapp";
import "./Footer.css";

// السجل التجاري — من businessInfo (الإعدادات)، وقيمه الافتراضية هي أرقام شهادة
// وزارة التجارة في src/config/business.ts. مصدر واحد مع الفاتورة، فلا يختلف
// التذييل عن المستند المطبوع.
const Footer: React.FC = () => {
  const { storeInfo, businessInfo, categories } = useStore();
  const storeName = storeInfo.storeName || "TechMore";
  const crNumber = businessInfo.crNumber;
  const crUnified = businessInfo.crUnifiedNumber;
  const crVerifyUrl = businessInfo.crVerifyUrl;
  const waLink = whatsAppLink(storeInfo.storePhone);

  return (
    <footer className="footer band">
      <div className="footer-main">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-section footer-brand">
              <h3 className="footer-wordmark display">{storeName}</h3>
              <p className="footer-about">
                متجر أجهزة إلكترونية أصلية. نكتب مواصفات كل جهاز وضمانه
                كاملة قبل أن تشتريه.
              </p>
              <div className="footer-social">
                <a href="https://instagram.com" target="_blank" rel="noreferrer">
                  إنستقرام
                </a>
                <a href="https://x.com" target="_blank" rel="noreferrer">
                  إكس
                </a>
                {waLink && (
                  <a href={waLink} target="_blank" rel="noreferrer">
                    واتساب
                  </a>
                )}
              </div>
            </div>

            <div className="footer-section">
              <h4 className="footer-title meta">الأجهزة</h4>
              <ul className="footer-links">
                {categories.filter(isInFooter).map((c) => (
                  <li key={c.id}>
                    <Link to={categoryPath(c)}>{c.name}</Link>
                  </li>
                ))}
                <li>
                  <Link to="/products">كل الأجهزة</Link>
                </li>
              </ul>
            </div>

            <div className="footer-section">
              <h4 className="footer-title meta">المتجر</h4>
              <ul className="footer-links">
                <li>
                  <Link to="/about">عن TechMore</Link>
                </li>
                <li>
                  <Link to="/contact">تواصل</Link>
                </li>
                <li>
                  <Link to="/faq">أسئلة متكررة</Link>
                </li>
                <li>
                  <Link to="/shipping">الشحن</Link>
                </li>
                <li>
                  <Link to="/returns">الاسترجاع</Link>
                </li>
                <li>
                  <Link to="/privacy">الخصوصية</Link>
                </li>
              </ul>
            </div>

            <div className="footer-section">
              <h4 className="footer-title meta">تواصل</h4>
              <ul className="footer-contact">
                <li>{storeInfo.storeAddress || "المملكة العربية السعودية"}</li>
                {storeInfo.storePhone && (
                  <li>
                    <a
                      href={`tel:${storeInfo.storePhone.replace(/\s+/g, "")}`}
                      dir="ltr"
                    >
                      <bdi dir="ltr">{storeInfo.storePhone}</bdi>
                    </a>
                  </li>
                )}
                {storeInfo.storeEmail && (
                  <li>
                    <a href={`mailto:${storeInfo.storeEmail}`}>
                      {storeInfo.storeEmail}
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* كتلة السجل التجاري: تظهر ما دام أحد الرقمين مضبوطاً في الإعدادات */}
      {(crNumber || crUnified) && (
        <div className="footer-cr">
          <div className="container footer-cr-inner">
            <div className="footer-cr-body">
              <img
                className="footer-cr-logo"
                src="/images/sbc-logo.svg"
                alt="المركز السعودي للتنافسية والأعمال"
                width={247}
                height={48}
              />
              <dl className="footer-cr-nums">
                {crNumber && (
                  <div>
                    <dt>السجل التجاري</dt>
                    <dd>{crNumber}</dd>
                  </div>
                )}
                {crUnified && (
                  <div>
                    <dt>الرقم الوطني الموحد</dt>
                    <dd>{crUnified}</dd>
                  </div>
                )}
              </dl>
            </div>

            {crVerifyUrl && (
              <a
                className="footer-cr-verify"
                href={crVerifyUrl}
                target="_blank"
                rel="noreferrer"
              >
                تحقّق من السجل لدى المركز السعودي للأعمال
              </a>
            )}
          </div>
        </div>
      )}

      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p className="meta">
            © {new Date().getFullYear()} {storeName} · جميع الحقوق محفوظة
          </p>
          <p className="meta footer-line">تقنية تعمل كما وُعدت</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

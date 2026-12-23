import React from "react";
import { Link } from "react-router-dom";
import { Ghost, Smartphone } from "lucide-react";
import { useStore } from "../../store/useStore";
import { whatsAppLink } from "../../utils/whatsapp";
import { ABOUT_TEXT, PAYMENT_ICONS, SOCIAL } from "../../config/site";
import "./Footer.css";

const digits = (v: string) => v.replace(/[^\d+]/g, "");

// رقم السجل ورابط التحقق من الإعدادات (settings/store.business)، مصدر واحد مع الفاتورة.
const Footer: React.FC = () => {
  const { storeInfo, businessInfo, landing } = useStore();
  const storeName = storeInfo.storeName || "عبور القمة";
  const whatsapp = storeInfo.whatsapp || storeInfo.storePhone;
  const cr = businessInfo.crNumber;

  return (
    <footer className="ft">
      <div className="shell ft-main">
        <section className="ft-brand">
          <Link to="/" aria-label={storeName}><img src={landing?.logo} alt={storeName} className="ft-logo" loading="lazy" /></Link>
          <p>{ABOUT_TEXT}</p>
          <div className="ft-social">
            <a href={SOCIAL.snapchat} target="_blank" rel="noreferrer" aria-label="سناب شات"><Ghost size={18} /></a>
            <a href={SOCIAL.tiktok} target="_blank" rel="noreferrer" aria-label="تيك توك">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
            </a>
          </div>
          {cr && (
            <div className="ft-trust">
              <a href={businessInfo.crVerifyUrl || undefined} target="_blank" rel="noreferrer"><img src={landing?.trust.sbc} alt="" loading="lazy" /><span>موثوق لدى<b>منصة الأعمال</b></span></a>
              <div><img src={landing?.trust.cr} alt="" loading="lazy" /><span>السجل التجاري<b>{cr}</b></span></div>
            </div>
          )}
        </section>
        <nav aria-label="روابط مهمة">
          <h3>روابط مهمة</h3>
          <Link to="/privacy">سياسة الاستخدام و الخصوصية</Link>
          <Link to="/returns">سياسة الاستبدال والإسترجاع</Link>
        </nav>
        <section>
          <h3>تواصل معنا</h3>
          {whatsapp && (
            <a href={whatsAppLink(whatsapp)} target="_blank" rel="noreferrer" className="ft-contact">
              <i><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg></i>
              <bdi dir="ltr">{digits(whatsapp)}</bdi>
            </a>
          )}
          {storeInfo.storePhone && (
            <a href={`tel:${digits(storeInfo.storePhone)}`} className="ft-contact"><i><Smartphone size={17} /></i><bdi dir="ltr">{digits(storeInfo.storePhone)}</bdi></a>
          )}
        </section>
      </div>
      <div className="ft-bar">
        <div className="shell">
          <p>جميع الحقوق محفوظة {storeName} © {new Date().getFullYear()}</p>
          <ul>{PAYMENT_ICONS.map((p, i) => <li key={p.name}><img src={landing?.payIcons[i]} alt={p.name} loading="lazy" /></li>)}</ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

import React from "react";
import { useStore } from "../../store/useStore";
import { whatsAppLink } from "../../utils/whatsapp";
import "./CareContact.css";

interface CareContactProps {
  title?: string;
  note?: string;
  className?: string;
}

/**
 * خدمة العملاء: هاتف، واتساب، بريد. القيم من إعدادات المتجر (لوحة التحكم →
 * الإعدادات → المتجر)، فلا رقم ولا بريد مكتوب في الصفحات نفسها.
 */
const CareContact: React.FC<CareContactProps> = ({
  title = "خدمة العملاء",
  note,
  className = "",
}) => {
  const { storeInfo } = useStore();
  const phone = storeInfo.storePhone;
  const email = storeInfo.storeEmail;
  const wa = whatsAppLink(storeInfo.whatsapp || phone);

  if (!phone && !email) return null;

  return (
    <aside className={`care ${className}`} aria-label={title}>
      <h3 className="care-title">{title}</h3>
      {note && <p className="care-note">{note}</p>}
      <ul className="care-list">
        {phone && (
          <li>
            <span className="care-key meta">اتصال</span>
            <a href={`tel:${phone.replace(/\s+/g, "")}`}>
              <bdi dir="ltr">{phone}</bdi>
            </a>
          </li>
        )}
        {wa && (
          <li>
            <span className="care-key meta">واتساب</span>
            <a href={wa} target="_blank" rel="noreferrer">
              راسلنا على واتساب
            </a>
          </li>
        )}
        {email && (
          <li>
            <span className="care-key meta">بريد</span>
            <a href={`mailto:${email}`}>
              <bdi dir="ltr">{email}</bdi>
            </a>
          </li>
        )}
      </ul>
    </aside>
  );
};

export default CareContact;

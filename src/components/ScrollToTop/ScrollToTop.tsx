import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * يعيد الصفحة إلى أعلاها عند كل انتقال جديد (رابط أو navigate)، ويترك
 * زر الرجوع/التقدّم يستعيد موضعه الطبيعي. الروابط ذات #hash تنزل إلى العنصر.
 * تغيّر ?search وحده (فلاتر المنتجات) يصعد أيضاً لأن النتائج تتبدّل.
 */
const ScrollToTop: React.FC = () => {
  const { pathname, search, hash } = useLocation();
  const navType = useNavigationType();

  useLayoutEffect(() => {
    if (navType === "POP") return;
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el) {
        el.scrollIntoView();
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    // لوحة التحكم تمرّر داخل حاوية خاصة، لا داخل النافذة.
    document
      .querySelectorAll<HTMLElement>("[data-scroll-root]")
      .forEach((el) => el.scrollTo({ top: 0 }));
  }, [pathname, search, hash, navType]);

  return null;
};

export default ScrollToTop;

// محتوى واجهة عبور القمة الثابت: البانرات والمميزات والآراء وروابط التواصل.
// الصور مرفوعة في Storage تحت stores/obora/storefront.

const BUCKET = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string;

const img = (file: string) =>
  `https://firebasestorage.googleapis.com/v0/b/${BUCKET}/o/${encodeURIComponent(
    `stores/obora/storefront/${file}`,
  )}?alt=media`;

const cat = (id: string) => `/products?category=${id}`;

export const LOGO = img("logo.png");

export const ANNOUNCEMENT = "تقسيط 12 دفعة مع تابي قبول 100٪ 🔥";

/** بلا صورة جوال: نسخ الجوال الأصلية بهوامش بيضاء تصغّر الصورة، فتُستخدم صورة الكمبيوتر. */
export const HERO_SLIDES = [
  { image: img("hero-1.webp"), mobile: "", to: cat("1535256442"), alt: "جوالات ابل" },
  { image: img("hero-2.webp"), mobile: "", to: cat("475649017"), alt: "مستلزمات السيارة" },
  { image: img("hero-3.webp"), mobile: "", to: cat("448522533"), alt: "كابلات شحن أصلية" },
];

export const SQUARE_BANNERS = [
  { title: "السماعات", image: img("sq-earphones.webp"), to: cat("1911898913") },
  { title: "الجوالات", image: img("sq-phones.webp"), to: cat("1535256442") },
  { title: "الساعات", image: img("sq-watches.webp"), to: cat("1203947014") },
  { title: "مستلزمات السيارة ( يوفو )", image: img("sq-car.webp"), mobile: img("sq-car-m.webp"), to: cat("475649017") },
  { title: "TENPLUS +10", image: img("sq-tenplus.webp"), mobile: img("sq-tenplus-m.webp"), to: cat("2064075004") },
];

/** تبويبات المنتجات في الرئيسية: كل تبويب يقرأ من تصنيف. */
export const HOME_TABS = [
  { label: "أحدث المنتجات", categoryId: "1535256442" },
  { label: "الأكثر مبيعا", categoryId: "1015266728" },
];
export const HOME_TAB_LIMIT = 10;

export const BANNERS = {
  payment: { image: img("banner-payment.webp"), to: "/products", alt: "طرق سداد آمنة" },
  shipping: { image: img("banner-shipping.webp"), to: "/products", alt: "شحن سريع وتوصيل على نطاق واسع" },
  installments: { image: img("banner-installments.webp"), to: "/product/995479233", alt: "ايفون 18 على 12 دفعة" },
};

export const TESTIMONIALS = [
  { name: "ندى الحسيني", text: "وصلتني اليوم وطلعت جميلة متحمسة أجربها ❤️", avatar: img("avatar-female.png") },
  { name: "خالد الأحمد", text: "اشتريت من هنا لعيالي وصراحة شئ لا يعلى عليه", avatar: img("avatar-male.png") },
  { name: "خالد المسعودي", text: "رهيبين يفكون أزمة.", avatar: img("avatar-male.png") },
  { name: "عبدالعزيز اليامي", text: "أحب هذا المتجر وتعاملهم الراقي مع العملاء ❤️", avatar: img("avatar-male.png") },
];

export const ABOUT_TEXT =
  "عبور القمة — عالم من الجوالات والإكسسوارات الفاخرة، مع تجربة تسوق مريحة وسريعة صُممت لتلبي احتياجاتك بأعلى مستوى من الجودة والثقة";

export const SOCIAL = {
  snapchat: "https://www.snapchat.com/add/euber21",
  tiktok: "https://www.tiktok.com/@eubur",
};

export const TRUST = { sbc: img("sbc.png"), cr: img("cr.png") };

export const PAYMENT_ICONS = [
  { name: "مدى", image: img("pay-mada.png") },
  { name: "بطاقة ائتمانية", image: img("pay-card.png") },
  { name: "تحويل بنكي", image: img("pay-bank.png") },
  { name: "STC Bank", image: img("pay-stc.png") },
  { name: "Apple Pay", image: img("pay-apple.png") },
  { name: "Samsung Pay", image: img("pay-samsung.png") },
  { name: "تابي", image: img("pay-tabby.png") },
  { name: "تمارا", image: img("pay-tamara.png") },
];

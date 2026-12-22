/**
 * صور المتجر: لقطات حقيقية من Unsplash (رخصة Unsplash المجانية، استعمال تجاري
 * بلا إسناد إلزامي). تُخدم من شبكة Unsplash مع قصّ وضغط حسب المقاس.
 */
const unsplash = (id: string, w: number, h?: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&q=80&w=${w}${h ? `&h=${h}` : ""}`;

const PHOTOS = {
  laptop: "photo-1531297484001-80022131f5a1", // لابتوب نصف مفتوح يتوهّج في الظلام
  phone: "photo-1759588071814-f960ed8f7ee8", // جوال أسود بكاميرا ثلاثية
  headphones: "photo-1599669454515-1b2e0173f302", // سماعات رأس سوداء على أسود
  flatlay: "photo-1628911773925-2586d87f2b5c", // سماعات وساعة وجوال على سطح داكن
  laptopGlow: "photo-1537498425277-c283d32ef9db", // لابتوب بإضاءة لوحة المفاتيح
  earbuds: "photo-1603351154351-5e2d0600bb77", // علب سماعات لاسلكية بانعكاس
  smartwatch: "photo-1546868871-7041f2a55e12", // ساعة ذكية سوداء على أبيض
} as const;

export const media = {
  hero: [
    {
      wide: unsplash(PHOTOS.laptop, 1800, 1200),
      square: unsplash(PHOTOS.laptop, 1000, 1000),
      alt: "لابتوب نصف مفتوح يتوهّج في الظلام",
      caption: "لابتوبات",
    },
    {
      wide: unsplash(PHOTOS.phone, 1800, 1200),
      square: unsplash(PHOTOS.phone, 1000, 1000),
      alt: "جوال أسود بكاميرا ثلاثية على سطح داكن",
      caption: "جوالات",
    },
    {
      wide: unsplash(PHOTOS.headphones, 1800, 1200),
      square: unsplash(PHOTOS.headphones, 1000, 1000),
      alt: "سماعات رأس لاسلكية سوداء",
      caption: "صوتيات",
    },
  ],
  /** صور بداية للتصنيفات، يستبدلها الأدمن من لوحة التحكم. */
  categories: {
    phones: unsplash(PHOTOS.phone, 500, 500),
    laptops: unsplash(PHOTOS.laptop, 500, 500),
    audio: unsplash(PHOTOS.headphones, 500, 500),
    watches: unsplash(PHOTOS.smartwatch, 500, 500),
    accessories: unsplash(PHOTOS.earbuds, 500, 500),
  },
  aboutHero: unsplash(PHOTOS.flatlay, 1200, 800),
  aboutBand: unsplash(PHOTOS.laptopGlow, 2400, 1030),
  accessories: unsplash(PHOTOS.earbuds, 1000, 800),
  og: unsplash(PHOTOS.laptop, 1200, 630),
};

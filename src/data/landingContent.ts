import {
  ANNOUNCEMENT,
  BANNERS,
  HERO_SLIDES,
  LOGO,
  PAYMENT_ICONS,
  SQUARE_BANNERS,
  TESTIMONIALS,
  TRUST,
} from "../config/site";

// صور الرئيسية وبنراتها كما يحررها الأدمن. تُحفظ في settings/store.landing، وهو
// مستند يقرؤه الزائر أصلاً، فلا تحتاج قاعدة أمان جديدة. القيم في config/site.ts
// هي ما يظهر قبل أول حفظ.

export interface HeroSlide {
  image: string;
  /** فارغ = تُستخدم صورة الكمبيوتر على الجوال. */
  mobile: string;
  to: string;
  alt: string;
}

export interface SquareBanner {
  title: string;
  image: string;
  mobile: string;
  to: string;
}

export interface WideBanner {
  image: string;
  to: string;
  alt: string;
  hidden: boolean;
}

export interface Review {
  name: string;
  text: string;
  /** فارغ = يظهر أول حرف من الاسم. */
  avatar: string;
  /** من 1 إلى 5 */
  rating: number;
}

export type BannerKey = keyof typeof BANNERS;

export interface LandingContent {
  announcement: { text: string; to: string; hidden: boolean };
  hero: HeroSlide[];
  squares: SquareBanner[];
  banners: Record<BannerKey, WideBanner>;
  /** قائمة فارغة تخفي القسم كله من الرئيسية. */
  reviews: Review[];
  logo: string;
  trust: { sbc: string; cr: string };
  /** بترتيب PAYMENT_ICONS */
  payIcons: string[];
}

export const DEFAULT_LANDING: LandingContent = {
  announcement: { text: ANNOUNCEMENT, to: "/products?category=1535256442", hidden: false },
  hero: HERO_SLIDES,
  squares: SQUARE_BANNERS.map((b) => ({ ...b, mobile: b.mobile ?? "" })),
  banners: {
    payment: { ...BANNERS.payment, hidden: false },
    shipping: { ...BANNERS.shipping, hidden: false },
    installments: { ...BANNERS.installments, hidden: false },
  },
  reviews: TESTIMONIALS.map((t) => ({ ...t, rating: 5 })),
  logo: LOGO,
  trust: TRUST,
  payIcons: PAYMENT_ICONS.map((p) => p.image),
};

/** أماكن ثابتة العدد: كل خانة ناقصة في المحفوظ تأخذ قيمتها الافتراضية. */
const fillList = (defaults: string[], stored?: string[]) =>
  defaults.map((value, i) => stored?.[i] || value);

export const mergeLanding = (stored?: Partial<LandingContent> | null): LandingContent => {
  const d = DEFAULT_LANDING;
  if (!stored) return d;
  const banner = (key: BannerKey) => ({ ...d.banners[key], ...stored.banners?.[key] });
  return {
    announcement: { ...d.announcement, ...stored.announcement },
    hero: stored.hero?.length ? stored.hero : d.hero,
    squares: d.squares.map((b, i) => ({ ...b, ...stored.squares?.[i] })),
    banners: {
      payment: banner("payment"),
      shipping: banner("shipping"),
      installments: banner("installments"),
    },
    reviews: stored.reviews ?? d.reviews,
    logo: stored.logo || d.logo,
    trust: { ...d.trust, ...stored.trust },
    payIcons: fillList(d.payIcons, stored.payIcons),
  };
};

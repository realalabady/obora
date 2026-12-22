export interface PaymentMethod {
  id: string;
  name: string;
  enabled: boolean;
}

/**
 * طرق الدفع الافتراضية.
 * "pickup" ليس وسيلة دفع بذاته: هو خيار "ادفع أونلاين واستلم من المتجر".
 * عند تفعيله يظهر للعميل خيار الاستلام من المتجر، فيُلغى الشحن
 * وتقتصر طرق الدفع على الإلكترونية (تحويل، تمارا، تابي) دون الدفع عند الاستلام.
 */
export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  { id: "cash", name: "الدفع عند الاستلام", enabled: true },
  { id: "bank", name: "التحويل البنكي", enabled: true },
  { id: "pickup", name: "ادفع أونلاين واستلم من المتجر", enabled: true },
  { id: "tamara", name: "تمارا - قسّمها على 3", enabled: true },
  { id: "tabby", name: "تابي - قسّمها على 4", enabled: true },
];

/** طرق الدفع الإلكترونية المسموحة مع الاستلام من المتجر */
export const ONLINE_PAYMENT_IDS = ["bank", "tamara", "tabby"];

/** طرق أُزيلت من المتجر ولا تُعرض حتى لو بقيت في الإعدادات المحفوظة */
const REMOVED_METHOD_IDS = ["card"];

/**
 * يوحّد الإعدادات المحفوظة مع الافتراضية:
 * يحذف الطرق المُزالة (PayPal) ويضيف أي طريقة جديدة غير موجودة.
 */
export const normalizePaymentMethods = (
  saved?: PaymentMethod[] | null,
): PaymentMethod[] => {
  if (!saved || saved.length === 0) return DEFAULT_PAYMENT_METHODS.map((m) => ({ ...m }));
  const kept = saved.filter((m) => !REMOVED_METHOD_IDS.includes(m.id));
  const missing = DEFAULT_PAYMENT_METHODS.filter(
    (d) => !kept.some((m) => m.id === d.id),
  ).map((m) => ({ ...m }));
  return [...kept, ...missing];
};

/** حساب التحويل البنكي كما يدخله المدير في الإعدادات. يظهر للعملاء. */
export interface BankAccount {
  bankName: string;
  accountName: string;
  iban: string;
}

export const EMPTY_BANK_ACCOUNT: BankAccount = {
  bankName: "",
  accountName: "",
  iban: "",
};

/** يحذف المسافات، ويحوّل الأرقام العربية إلى إنجليزية والحروف إلى كبيرة */
export const normalizeIban = (value: string): string =>
  (value || "")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^0-9a-z]/gi, "")
    .toUpperCase();

/** SA12 3456 7890 ... : مجموعات من أربع خانات */
export const formatIban = (value: string): string =>
  normalizeIban(value).replace(/(.{4})(?=.)/g, "$1 ");

/** آيبان سعودي: 24 خانة تبدأ بـ SA، ورقم التحقق (mod 97) سليم */
export const isValidSaudiIban = (value: string): boolean => {
  const iban = normalizeIban(value);
  if (!/^SA\d{4}[0-9A-Z]{18}$/.test(iban)) return false;
  let remainder = 0;
  for (const ch of iban.slice(4) + iban.slice(0, 4)) {
    const n = parseInt(ch, 36);
    remainder = (remainder * (n > 9 ? 100 : 10) + n) % 97;
  }
  return remainder === 1;
};

export const isBankAccountReady = (account: BankAccount): boolean =>
  !!account.bankName.trim() &&
  !!account.accountName.trim() &&
  isValidSaudiIban(account.iban);

/** التحويل البنكي بلا حساب مكتمل لا يُعرض للعميل ولو كان مفتاحه مفعّلاً */
export const closeBankWithoutAccount = (
  methods: PaymentMethod[],
  account: BankAccount,
): PaymentMethod[] =>
  isBankAccountReady(account)
    ? methods
    : methods.map((m) => (m.id === "bank" ? { ...m, enabled: false } : m));

/** موقع الاستلام من المتجر كما يدخله المدير في الإعدادات */
export interface PickupLocation {
  /** رابط خرائط Google، أو كود التضمين <iframe>، أو إحداثيات "lat, lng" */
  mapUrl: string;
  /** وصف العنوان بالنص، يظهر للعميل ويُستخدم للخريطة إن لم توجد إحداثيات */
  address: string;
}

export const EMPTY_PICKUP_LOCATION: PickupLocation = { mapUrl: "", address: "" };

const COORDS_PATTERNS = [
  /@(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/, // .../@24.71,46.67,15z
  /!3d(-?\d{1,2}\.\d+)!4d(-?\d{1,3}\.\d+)/, // data=...!3d24.71!4d46.67
  /[?&](?:q|query|ll|destination)=(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/,
  /^\s*(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)\s*$/, // "24.71, 46.67"
];

const isGoogleMapsHost = (host: string) =>
  /(^|\.)google\.[a-z.]+$/.test(host) || host === "maps.app.goo.gl" || host === "goo.gl";

/** يستخرج src من كود التضمين، ويقبله فقط إن كان من خرائط Google */
const extractEmbedSrc = (raw: string): string | null => {
  const m = raw.match(/<iframe[^>]+src=["']([^"']+)["']/i);
  const candidate = m ? m[1] : raw.trim();
  try {
    const u = new URL(candidate.replace(/&amp;/g, "&"));
    if (u.protocol === "https:" && isGoogleMapsHost(u.hostname) && u.pathname.startsWith("/maps/embed")) {
      return u.toString();
    }
  } catch {
    /* ليس رابطاً */
  }
  return null;
};

/** رابط iframe آمن لعرض الخريطة، أو null إن تعذّر */
export const pickupMapEmbedSrc = (loc: PickupLocation): string | null => {
  const raw = (loc.mapUrl || "").trim();
  if (raw) {
    const embed = extractEmbedSrc(raw);
    if (embed) return embed;
    for (const re of COORDS_PATTERNS) {
      const m = raw.match(re);
      if (m) return `https://maps.google.com/maps?q=${m[1]},${m[2]}&z=16&output=embed`;
    }
  }
  const address = (loc.address || "").trim();
  if (address) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=15&output=embed`;
  }
  return null;
};

/** رابط "افتح في الخرائط" للعميل (https فقط) */
export const pickupMapLink = (loc: PickupLocation): string | null => {
  const raw = (loc.mapUrl || "").trim();
  if (!raw) {
    return loc.address?.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc.address.trim())}`
      : null;
  }
  for (const re of COORDS_PATTERNS) {
    const m = raw.match(re);
    if (m) return `https://www.google.com/maps/search/?api=1&query=${m[1]},${m[2]}`;
  }
  try {
    const u = new URL(raw);
    if (u.protocol === "https:" && isGoogleMapsHost(u.hostname) && !u.pathname.startsWith("/maps/embed")) {
      return u.toString();
    }
  } catch {
    /* كود تضمين أو نص */
  }
  return loc.address?.trim()
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(loc.address.trim())}`
    : null;
};

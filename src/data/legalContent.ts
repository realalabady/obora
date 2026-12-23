// ==================== محتوى الصفحات القانونية ====================
// الصفحات القانونية (الإرجاع، الشحن، الخصوصية، الأسئلة الشائعة) لم تعد نصوصاً
// مكتوبة داخل مكوّنات React. هي بيانات تُقرأ من Firestore (settings/legal)
// ويحررها الأدمن من لوحة التحكم، مع هذا الملف كنسخة افتراضية:
//   • أول زيارة قبل أي حفظ: لا يوجد مستند في Firestore، فتعرض الصفحات هذه القيم.
//   • زر "استعادة النص الافتراضي" في اللوحة يعيد الصفحة إلى ما هنا.
// لذلك يجب أن يبقى هذا الملف هو النص الرسمي المعتمد للمتجر، لا نصاً تجريبياً.

import { privacyPolicy, returnsPolicy } from "./storePolicies";

export type LegalListType = "none" | "ul" | "ol";

/** قسم واحد داخل صفحة قانونية: عنوان + فقرة + قائمة + ملاحظة مميزة (كلها اختيارية) */
export interface LegalSection {
  id: string;
  heading: string;
  body: string;
  listType: LegalListType;
  items: string[];
  /** نص يظهر داخل صندوق مميز أسفل القسم */
  highlight: string;
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  sections: LegalSection[];
  contactTitle: string;
  contactText: string;
  contactButton: string;
  lastUpdated: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface FaqDocument {
  title: string;
  subtitle: string;
  categories: FaqCategory[];
  contactTitle: string;
  contactText: string;
  contactButton: string;
}

export interface LegalContent {
  returns: LegalDocument;
  shipping: LegalDocument;
  privacy: LegalDocument;
  faq: FaqDocument;
}

/** مفاتيح الصفحات ذات البنية الموحّدة (كل شيء عدا الأسئلة الشائعة) */
export type LegalDocKey = "returns" | "shipping" | "privacy";

export const LEGAL_PAGE_META: Record<
  keyof LegalContent,
  { label: string; path: string }
> = {
  returns: { label: "سياسة الاستبدال والإسترجاع", path: "/returns" },
  shipping: { label: "سياسة الشحن والتوصيل", path: "/shipping" },
  privacy: { label: "سياسة الاستخدام و الخصوصية", path: "/privacy" },
  faq: { label: "الأسئلة الشائعة", path: "/faq" },
};

const section = (
  id: string,
  heading: string,
  body = "",
  listType: LegalListType = "none",
  items: string[] = [],
  highlight = "",
): LegalSection => ({ id, heading, body, listType, items, highlight });

// ==================== سياسة الشحن والتوصيل ====================

const shippingDefault: LegalDocument = {
  title: "سياسة الشحن والتوصيل",
  subtitle: "مدة التجهيز والتوصيل، رسوم الشحن، وإجراءات تعذّر التسليم",
  sections: [
    section(
      "lead-time",
      "مدة التجهيز والتوصيل",
      "المدة المتوقعة لتسليم الطلب:",
      "ul",
      [
        "**(4) أيام عمل** داخل المنطقة الشرقية.",
        "**(7) أيام عمل** لباقي مناطق المملكة.",
      ],
    ),
    section(
      "delay",
      "التأخير عن الموعد المحدد",
      "في حال تأخر التوصيل لأكثر من **7 أيام عمل** عن الموعد المتفق عليه (ما لم يتفق الطرفان على مدة أخرى)، يحق للعميل إلغاء الطلب واسترداد كامل المبلغ فوراً دون أي رسوم إضافية.",
    ),
    section(
      "fees",
      "رسوم الشحن والضريبة",
      "",
      "ul",
      [
        "إذا كانت قيمة الشراء **أكثر من 250 ريال** فقيمة الشحن **مجانية**.",
        "إذا كانت قيمة الشراء أقل من ذلك، تُحتسب رسوم الشحن حسب المنطقة وتكون على العميل.",
      ],
    ),
    section(
      "undelivered",
      "عدم استلام الشحنة",
      "في حال تعذّر تسليم الشحنة بسبب خطأ في العنوان الموضّح لنا من قبل العميل، أو عدم رده، أو عدم استلامه للشحنة:",
      "none",
      [],
      "تُخصم رسوم الشحن عند إعادة المبلغ.",
    ),
    section(
      "tracking",
      "تتبع الشحنة",
      "بعد شحن طلبك ستتلقى رقم تتبع عبر البريد الإلكتروني أو رسالة نصية. يمكنك متابعة حالة شحنتك من حسابك على موقعنا أو من موقع شركة الشحن مباشرة.",
    ),
    section(
      "address",
      "عنوان التوصيل",
      "لضمان توصيل ناجح، يرجى التأكد من:",
      "ul",
      [
        "إدخال العنوان الوطني بشكل صحيح وكامل",
        "توفير رقم هاتف صحيح للتواصل أثناء التوصيل",
        "التواجد في العنوان المحدد أو توكيل شخص لاستلام الطلب",
      ],
    ),
  ],
  contactTitle: "هل تحتاج مساعدة بخصوص الشحن؟",
  contactText: "فريقنا جاهز لمساعدتك",
  contactButton: "تواصل معنا",
  lastUpdated: "نوفمبر 2026",
};

// ==================== الأسئلة الشائعة ====================
// الأرقام هنا يجب أن تطابق سياستي الشحن والإرجاع أعلاه.

const faqDefault: FaqDocument = {
  title: "الأسئلة الشائعة",
  subtitle: "إجابات لأهم الأسئلة المتعلقة بالتسوق من متجرنا",
  categories: [
    {
      id: "orders",
      title: "الطلبات والشراء",
      items: [
        {
          id: "how-to-order",
          question: "كيف أقوم بتقديم طلب شراء؟",
          answer:
            "اختر المنتج المطلوب، أضفه إلى سلة التسوق، ثم اتبع خطوات إتمام الطلب بإدخال عنوان الشحن واختيار طريقة الدفع. ستتلقى تأكيداً بالبريد الإلكتروني بعد إتمام الطلب.",
        },
        {
          id: "edit-order",
          question: "هل يمكنني تعديل أو إلغاء طلبي بعد تقديمه؟",
          answer:
            "يمكنك تعديل أو إلغاء طلبك قبل شحنه. بعد الشحن، يمكنك رفض الاستلام أو طلب الإرجاع وفقاً لسياسة الاسترجاع والاستبدال.",
        },
        {
          id: "opened-device",
          question: "هل يمكن إرجاع جهاز بعد فتحه؟",
          answer:
            "الجهاز المفتوح أو المفعّل لا يُرجع برغبة العميل، ويُقبل إرجاعه أو استبداله عند وجود عيب مصنعي أو اختلاف الموديل أو السعة أو اللون عن الطلب.",
        },
      ],
    },
    {
      id: "shipping",
      title: "الشحن والتوصيل",
      items: [
        {
          id: "duration",
          question: "كم تستغرق مدة التوصيل؟",
          answer:
            "4 أيام عمل داخل المنطقة الشرقية، و7 أيام عمل لباقي مناطق المملكة.",
        },
        {
          id: "free-shipping",
          question: "هل يوجد شحن مجاني؟",
          answer:
            "نعم، الشحن مجاني للطلبات التي تزيد قيمتها على 250 ريال. أما الطلبات الأقل من ذلك فتُحتسب رسوم الشحن حسب المنطقة وتكون على العميل.",
        },
        {
          id: "late",
          question: "ماذا لو تأخر طلبي؟",
          answer:
            "في حال تأخر التوصيل لأكثر من 7 أيام عمل عن الموعد المتفق عليه، يحق لك إلغاء الطلب واسترداد كامل المبلغ فوراً دون أي رسوم إضافية.",
        },
        {
          id: "tracking",
          question: "كيف أتتبع شحنتي؟",
          answer:
            "بعد شحن طلبك ستتلقى رقم تتبع عبر البريد الإلكتروني. يمكنك أيضاً متابعة حالة الطلب من حسابك على الموقع.",
        },
      ],
    },
    {
      id: "returns",
      title: "الإرجاع والاستبدال",
      items: [
        {
          id: "policy",
          question: "ما هي سياسة الإرجاع؟",
          answer:
            "يحق لك إرجاع المنتج أو استبداله خلال 7 أيام من تاريخ الاستلام، بشرط عدم استخدامه أو تلفه وبقائه مغلقاً بتغليفه الأصلي مع جميع ملحقاته.",
        },
        {
          id: "how-to-return",
          question: "كيف أطلب إرجاع منتج؟",
          answer:
            "تواصل معنا عبر صفحة الاتصال مع ذكر رقم الطلب وسبب الإرجاع، وسنرد عليك بتعليمات الإرجاع.",
        },
        {
          id: "return-shipping",
          question: "من يتحمل تكلفة شحن الإرجاع؟",
          answer:
            "إذا كان الإرجاع بسبب عيب مصنعي أو خطأ من المتجر فنحن نتحمل كامل تكاليف الشحن والإرجاع. أما إذا كان الإرجاع برغبتك دون وجود عيب فتكون تكلفة الشحن عليك.",
        },
        {
          id: "refund-time",
          question: "متى أسترد المبلغ بعد الإرجاع؟",
          answer:
            "يُعاد المبلغ فور استلام المنتج المرتجع وفحصه، وذلك خلال 7 أيام عمل.",
        },
      ],
    },
    {
      id: "payment",
      title: "الدفع",
      items: [
        {
          id: "methods",
          question: "ما هي طرق الدفع المتاحة؟",
          answer:
            "نقبل الدفع عبر: التحويل البنكي، بطاقات الائتمان (فيزا، ماستركارد)، مدى، والدفع عند الاستلام (في مدن محددة).",
        },
        {
          id: "secure",
          question: "هل الدفع الإلكتروني آمن؟",
          answer:
            "نعم، جميع عمليات الدفع مشفرة ومحمية ببروتوكول SSL. نحن لا نخزن بيانات بطاقتك على خوادمنا، بل تتم المعالجة عبر بوابات دفع معتمدة وآمنة.",
        },
      ],
    },
  ],
  contactTitle: "تحتاج مساعدة إضافية؟",
  contactText: "فريقنا متواجد للإجابة على جميع استفساراتك",
  contactButton: "تواصل معنا",
};

export const DEFAULT_LEGAL_CONTENT: LegalContent = {
  returns: returnsPolicy,
  shipping: shippingDefault,
  privacy: privacyPolicy,
  faq: faqDefault,
};

/** نسخة عميقة — حتى لا يعدّل محرر اللوحة الثوابت الافتراضية نفسها */
export const cloneLegalContent = <T>(value: T): T =>
  JSON.parse(JSON.stringify(value)) as T;

/**
 * يدمج ما هو محفوظ في Firestore فوق الافتراضي.
 * مستند ناقص (مثلاً حُفظت صفحة الشحن وحدها) يجب ألا يُفرغ بقية الصفحات.
 */
export const mergeLegalContent = (
  stored: Partial<LegalContent> | null | undefined,
): LegalContent => {
  const base = cloneLegalContent(DEFAULT_LEGAL_CONTENT);
  if (!stored) return base;
  return {
    returns: stored.returns ? { ...base.returns, ...stored.returns } : base.returns,
    shipping: stored.shipping
      ? { ...base.shipping, ...stored.shipping }
      : base.shipping,
    privacy: stored.privacy ? { ...base.privacy, ...stored.privacy } : base.privacy,
    faq: stored.faq ? { ...base.faq, ...stored.faq } : base.faq,
  };
};

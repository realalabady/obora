import React, { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  GalleryHorizontal,
  Images,
  LayoutGrid,
  Loader,
  Megaphone,
  MessageSquareQuote,
  Plus,
  RectangleHorizontal,
  RotateCcw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { useToast } from "../../components/Toast/Toast";
import { PAYMENT_ICONS } from "../../config/site";
import {
  DEFAULT_LANDING,
  mergeLanding,
  type BannerKey,
  type HeroSlide,
  type LandingContent,
  type Review,
  type SquareBanner,
  type WideBanner,
} from "../../data/landingContent";
import { getSettings, updateSettings } from "../../services/firestore";
import { shrinkImage, uploadImage } from "../../services/storage";
import { useStore } from "../../store/useStore";
import { categoryPath } from "../../utils/storefront";
import "./LegalPages.css";
import "./LandingPage.css";

const TABS = [
  { id: "hero", label: "الصور المتحركة", icon: GalleryHorizontal },
  { id: "squares", label: "مربعات التصنيفات", icon: LayoutGrid },
  { id: "banners", label: "البانرات", icon: RectangleHorizontal },
  { id: "reviews", label: "آراء العملاء", icon: MessageSquareQuote },
  { id: "other", label: "الشعار وباقي الصور", icon: Images },
] as const;

const SQUARE_PLACES = ["أعلى اليمين", "الوسط (الطويل)", "أعلى اليسار", "أسفل اليمين", "أسفل اليسار"];

const BANNER_PLACES: { key: BannerKey; label: string }[] = [
  { key: "payment", label: "البانر الأول: تحت المنتجات" },
  { key: "shipping", label: "البانر الثاني: تحت المميزات" },
  { key: "installments", label: "البانر الثالث: آخر الصفحة" },
];

const MAX_UPLOAD = 5 * 1024 * 1024; // حد storage.rules لمجلد storefront

const isLink = (to: string) => /^(\/|https?:\/\/)/.test(to);

/** أول خطأ يمنع النشر، أو null. */
const findError = (c: LandingContent): string | null => {
  const slide = c.hero.findIndex((s) => !s.image);
  if (slide >= 0) return `الشريحة ${slide + 1} بلا صورة. ارفع صورة أو احذف الشريحة`;
  const links = [c.announcement.to, ...c.hero.map((s) => s.to), ...c.squares.map((s) => s.to), ...Object.values(c.banners).map((b) => b.to)];
  const bad = links.find((to) => !isLink(to));
  if (bad !== undefined) return `الرابط "${bad}" غير صحيح: يجب أن يبدأ بـ / أو https://`;
  const review = c.reviews.findIndex((r) => !r.name.trim() || !r.text.trim());
  if (review >= 0) return `الرأي ${review + 1} ينقصه الاسم أو النص. أكمله أو احذفه`;
  return null;
};

const LinkField: React.FC<{ value: string; onChange: (to: string) => void }> = ({ value, onChange }) => {
  const { categories, products } = useStore();
  const [custom, setCustom] = useState(false);
  const known =
    value === "/products" ||
    categories.some((c) => categoryPath(c) === value) ||
    products.some((p) => `/product/${p.id}` === value);
  const isCustom = custom || !known;

  return (
    <div className="legal-admin-field">
      <label>
        عند الضغط يفتح
        <select
          value={isCustom ? "custom" : value}
          onChange={(e) => {
            const next = e.target.value;
            setCustom(next === "custom");
            if (next !== "custom") onChange(next);
          }}
        >
          <option value="/products">كل المنتجات</option>
          <optgroup label="التصنيفات">
            {categories.map((c) => <option key={c.id} value={categoryPath(c)}>{c.name}</option>)}
          </optgroup>
          <optgroup label="المنتجات">
            {products.map((p) => <option key={p.id} value={`/product/${p.id}`}>{p.name}</option>)}
          </optgroup>
          <option value="custom">رابط آخر…</option>
        </select>
      </label>
      {isCustom && (
        <input
          type="text"
          dir="ltr"
          className="landing-custom-link"
          aria-label="الرابط"
          placeholder="https://"
          value={value}
          onChange={(e) => {
            setCustom(true);
            onChange(e.target.value.trim());
          }}
        />
      )}
    </div>
  );
};

const TextField: React.FC<{ label: string; value: string; multiline?: boolean; onChange: (v: string) => void }> = ({ label, value, multiline, onChange }) => (
  <div className="legal-admin-field">
    <label>
      {label}
      {multiline
        ? <textarea rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
        : <input type="text" value={value} onChange={(e) => onChange(e.target.value)} />}
    </label>
  </div>
);

interface ImageFieldProps {
  label: string;
  hint?: string;
  value: string;
  /** نسبة الإطار كما تظهر في المتجر، ليرى الأدمن القص الفعلي. */
  ratio: string;
  /** الصورة كاملة بلا قص (شعارات وأيقونات وبانرات بارتفاع طبيعي). */
  contain?: boolean;
  /** الصورة الأصلية التي يعيدها زر الاستعادة. */
  original?: string;
  /** يسمح بإزالة الصورة؛ النص يشرح ما يظهر بدلها. */
  emptyText?: string;
  onChange: (url: string) => void;
}

const ImageField: React.FC<ImageFieldProps> = ({ label, hint, value, ratio, contain, original, emptyText, onChange }) => {
  const { showToast } = useToast();
  const { busy, setBusy } = React.useContext(UploadContext);
  const [mine, setMine] = useState(false);

  const pick = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      showToast("الملف يجب أن يكون صورة", "error");
      return;
    }
    setBusy(true);
    setMine(true);
    try {
      const small = await shrinkImage(file);
      if (small.size > MAX_UPLOAD) {
        showToast("حجم الصورة أكبر من 5 ميجابايت", "error");
        return;
      }
      onChange(await uploadImage(small, "storefront"));
    } catch (error) {
      console.error("Error uploading landing image:", error);
      showToast("تعذّر رفع الصورة. جرّب صورة JPG أو PNG أو أعد المحاولة", "error");
    } finally {
      setBusy(false);
      setMine(false);
    }
  };

  return (
    <div className="landing-image">
      <span className="landing-image-label">{label}</span>
      <div className={`landing-image-box ${contain ? "is-contain" : ""}`} style={{ aspectRatio: ratio }}>
        {value ? <img src={value} alt="" /> : <span>{emptyText ?? "لا توجد صورة"}</span>}
        {mine && <div className="landing-image-wait"><Loader className="spinner" size={26} /></div>}
      </div>
      {hint && <span className="legal-admin-hint">{hint}</span>}
      <div className="landing-image-actions">
        <label className={`landing-pick ${busy ? "is-off" : ""}`}>
          <Upload size={16} aria-hidden="true" />
          {value ? "تغيير الصورة" : "رفع صورة"}
          <input
            type="file"
            accept="image/*"
            aria-label={`${label}: ${value ? "تغيير الصورة" : "رفع صورة"}`}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) pick(file);
            }}
          />
        </label>
        {original && value !== original && (
          <button type="button" onClick={() => onChange(original)}><RotateCcw size={15} /> الأصلية</button>
        )}
        {emptyText && value && (
          <button type="button" onClick={() => onChange("")}><Trash2 size={15} /> إزالة</button>
        )}
      </div>
    </div>
  );
};

/** رفع واحد في كل مرة: ترتيب الشرائح أو حذفها أثناء الرفع يضع الصورة في غير مكانها. */
const UploadContext = React.createContext<{ busy: boolean; setBusy: (b: boolean) => void }>({ busy: false, setBusy: () => {} });

const HideButton: React.FC<{ hidden: boolean; onChange: (hidden: boolean) => void }> = ({ hidden, onChange }) => (
  <button type="button" className={`landing-hide ${hidden ? "is-hidden" : ""}`} aria-pressed={hidden} onClick={() => onChange(!hidden)}>
    {hidden ? <EyeOff size={16} /> : <Eye size={16} />}
    {hidden ? "مخفي" : "ظاهر"}
  </button>
);

/** ترتيب وحذف عنصر من قائمة. noun للقارئ الصوتي ورسالة التأكيد. */
const ItemActions: React.FC<{
  noun: string;
  index: number;
  count: number;
  min?: number;
  onMove: (delta: number) => void;
  onDelete: () => void;
}> = ({ noun, index, count, min = 0, onMove, onDelete }) => (
  <div className="legal-admin-actions">
    <button type="button" title="تقديم" aria-label={`تقديم ${noun}`} disabled={index === 0} onClick={() => onMove(-1)}><ChevronUp size={18} /></button>
    <button type="button" title="تأخير" aria-label={`تأخير ${noun}`} disabled={index === count - 1} onClick={() => onMove(1)}><ChevronDown size={18} /></button>
    <button
      type="button"
      className="danger"
      title={count <= min ? "لا يمكن حذف العنصر الأخير" : "حذف"}
      aria-label={`حذف ${noun}`}
      disabled={count <= min}
      onClick={() => {
        if (window.confirm(`حذف ${noun}؟`)) onDelete();
      }}
    >
      <Trash2 size={18} />
    </button>
  </div>
);

const swap = <T,>(list: T[], index: number, delta: number): T[] => {
  const next = [...list];
  [next[index], next[index + delta]] = [next[index + delta], next[index]];
  return next;
};

const LandingPage: React.FC = () => {
  const { showToast } = useToast();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("hero");
  const [content, setContent] = useState<LandingContent | null>(null);
  const [saved, setSaved] = useState("");
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const upload = useMemo(() => ({ busy, setBusy }), [busy]);

  // قراءة واحدة لا اشتراك: التحديث الحي أثناء التحرير يمحو ما لم يُحفظ بعد.
  // عند الفشل لا نعرض المحرر، وإلا استبدل الحفظُ صورَ الأدمن بالافتراضية.
  useEffect(() => {
    getSettings()
      .then((settings) => {
        const merged = mergeLanding(settings?.landing);
        setContent(merged);
        setSaved(JSON.stringify(merged));
      })
      .catch((error) => {
        console.error("Error loading landing content:", error);
        setFailed(true);
      });
  }, []);

  const isDirty = useMemo(() => !!content && JSON.stringify(content) !== saved, [content, saved]);

  useEffect(() => {
    if (!isDirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  if (!content) {
    return (
      <div className="legal-admin-page">
        <div className="legal-admin-loading">
          {failed ? (
            <>
              <p>تعذّر تحميل صور الرئيسية.</p>
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>إعادة المحاولة</button>
            </>
          ) : (
            <>
              <Loader className="spinner" size={28} />
              <p>جاري تحميل صور الرئيسية...</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const update = (change: (c: LandingContent) => Partial<LandingContent>) =>
    setContent((c) => c && { ...c, ...change(c) });
  const patchAt = <T,>(list: T[], index: number, patch: Partial<T>) =>
    list.map((item, i) => (i === index ? { ...item, ...patch } : item));
  const replaceAt = (list: string[], index: number, value: string) =>
    list.map((item, i) => (i === index ? value : item));

  const patchSlide = (i: number, patch: Partial<HeroSlide>) => update((c) => ({ hero: patchAt(c.hero, i, patch) }));
  const patchSquare = (i: number, patch: Partial<SquareBanner>) => update((c) => ({ squares: patchAt(c.squares, i, patch) }));
  const patchBanner = (key: BannerKey, patch: Partial<WideBanner>) =>
    update((c) => ({ banners: { ...c.banners, [key]: { ...c.banners[key], ...patch } } }));
  const patchAd = (patch: Partial<LandingContent["announcement"]>) =>
    update((c) => ({ announcement: { ...c.announcement, ...patch } }));
  const patchReview = (i: number, patch: Partial<Review>) => update((c) => ({ reviews: patchAt(c.reviews, i, patch) }));

  const handleSave = async () => {
    const problem = findError(content);
    if (problem) {
      showToast(problem, "error");
      return;
    }
    setSaving(true);
    try {
      await updateSettings({ landing: content });
      setSaved(JSON.stringify(content));
      showToast("تم حفظ الرئيسية ونشرها في المتجر", "success");
    } catch (error) {
      console.error("Error saving landing content:", error);
      showToast("تعذّر الحفظ. تأكد من صلاحيات الأدمن ثم أعد المحاولة", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="legal-admin-page landing-admin">
      <div className="page-header">
        <div>
          <h1>تعديل الرئيسية</h1>
          <p className="legal-admin-lead">غيّر صور الصفحة الرئيسية وروابطها وآراء العملاء. لا يرى العميل التعديل إلا بعد الحفظ.</p>
        </div>
        <div className="legal-admin-head-actions">
          {isDirty && <span className="legal-admin-dirty">تغييرات غير محفوظة</span>}
          <a className="btn btn-outline" href="/" target="_blank" rel="noreferrer"><ExternalLink size={18} /> فتح المتجر</a>
          <button type="button" className="btn btn-primary" onClick={handleSave} disabled={saving || busy || !isDirty}>
            {saving ? <Loader className="spinner" size={18} /> : <Save size={18} />}
            حفظ ونشر
          </button>
        </div>
      </div>

      <div className="legal-admin-layout">
        <div className="legal-admin-tabs">
          {TABS.map((t) => (
            <button key={t.id} type="button" className={`tab-btn ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              <t.icon size={20} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <UploadContext.Provider value={upload}>
          <fieldset className="legal-admin-content" disabled={busy || saving}>
            {tab === "hero" && (
              <>
                {content.hero.map((slide, i) => (
                  <div className="legal-admin-card" key={i}>
                    <div className="legal-admin-card-head">
                      <span className="legal-admin-index">{i + 1}</span>
                      <h2 className="legal-admin-section-title">{slide.alt || `الشريحة ${i + 1}`}</h2>
                      <ItemActions
                        noun="الشريحة"
                        index={i}
                        count={content.hero.length}
                        min={1}
                        onMove={(delta) => update((c) => ({ hero: swap(c.hero, i, delta) }))}
                        onDelete={() => update((c) => ({ hero: c.hero.filter((_, n) => n !== i) }))}
                      />
                    </div>
                    <div className="legal-admin-body">
                      <div className="landing-images">
                        <ImageField label="صورة الكمبيوتر" hint="المقاس المناسب 1440×636" ratio="1222 / 539" value={slide.image} onChange={(image) => patchSlide(i, { image })} />
                        <ImageField label="صورة الجوال" hint="المقاس المناسب 1108×428" ratio="1108 / 428" contain value={slide.mobile} emptyText="تظهر صورة الكمبيوتر" onChange={(mobile) => patchSlide(i, { mobile })} />
                      </div>
                      <div className="legal-admin-row">
                        <TextField label="وصف الصورة" value={slide.alt} onChange={(alt) => patchSlide(i, { alt })} />
                        <LinkField value={slide.to} onChange={(to) => patchSlide(i, { to })} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="legal-admin-add" onClick={() => update((c) => ({ hero: [...c.hero, { image: "", mobile: "", to: "/products", alt: "" }] }))}>
                  <Plus size={18} /> إضافة شريحة
                </button>
              </>
            )}

            {tab === "squares" && content.squares.map((square, i) => (
              <div className="legal-admin-card" key={i}>
                <div className="legal-admin-card-head">
                  <span className="legal-admin-index">{i + 1}</span>
                  <h2 className="legal-admin-section-title">{SQUARE_PLACES[i]}</h2>
                </div>
                <div className="legal-admin-body">
                  <div className="landing-images">
                    <ImageField
                      label="صورة الكمبيوتر"
                      hint={i === 1 ? "المقاس المناسب 900×1050" : "المقاس المناسب 900×500"}
                      ratio={i === 1 ? "411 / 480" : "411 / 228"}
                      value={square.image}
                      original={DEFAULT_LANDING.squares[i].image}
                      onChange={(image) => patchSquare(i, { image })}
                    />
                    <ImageField label="صورة الجوال" hint="المقاس المناسب 900×900" ratio="345 / 200" contain value={square.mobile} emptyText="تظهر صورة الكمبيوتر" onChange={(mobile) => patchSquare(i, { mobile })} />
                  </div>
                  <div className="legal-admin-row">
                    <TextField label="العنوان فوق الصورة" value={square.title} onChange={(title) => patchSquare(i, { title })} />
                    <LinkField value={square.to} onChange={(to) => patchSquare(i, { to })} />
                  </div>
                </div>
              </div>
            ))}

            {tab === "banners" && (
              <>
                <div className="legal-admin-card">
                  <div className="legal-admin-card-head">
                    <Megaphone size={20} />
                    <h2 className="legal-admin-section-title">شريط الإعلان أعلى المتجر</h2>
                    <HideButton hidden={content.announcement.hidden} onChange={(hidden) => patchAd({ hidden })} />
                  </div>
                  <div className="legal-admin-body legal-admin-row">
                    <TextField label="نص الإعلان" value={content.announcement.text} onChange={(text) => patchAd({ text })} />
                    <LinkField value={content.announcement.to} onChange={(to) => patchAd({ to })} />
                  </div>
                </div>
                {BANNER_PLACES.map(({ key, label }) => {
                  const banner = content.banners[key];
                  return (
                    <div className="legal-admin-card" key={key}>
                      <div className="legal-admin-card-head">
                        <RectangleHorizontal size={20} />
                        <h2 className="legal-admin-section-title">{label}</h2>
                        <HideButton hidden={banner.hidden} onChange={(hidden) => patchBanner(key, { hidden })} />
                      </div>
                      <div className="legal-admin-body">
                        <ImageField label="صورة البانر" hint="المقاس المناسب 1440×480" ratio="1440 / 481" contain value={banner.image} original={DEFAULT_LANDING.banners[key].image} onChange={(image) => patchBanner(key, { image })} />
                        <div className="legal-admin-row">
                          <TextField label="وصف الصورة" value={banner.alt} onChange={(alt) => patchBanner(key, { alt })} />
                          <LinkField value={banner.to} onChange={(to) => patchBanner(key, { to })} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {tab === "reviews" && (
              <>
                {content.reviews.length === 0 && <p className="legal-admin-lead">لا توجد آراء، فقسم «آراء العملاء» لا يظهر في الرئيسية.</p>}
                {content.reviews.map((review, i) => (
                  <div className="legal-admin-card" key={i}>
                    <div className="legal-admin-card-head">
                      <span className="legal-admin-index">{i + 1}</span>
                      <h2 className="legal-admin-section-title">{review.name || "رأي جديد"}</h2>
                      <ItemActions
                        noun="الرأي"
                        index={i}
                        count={content.reviews.length}
                        onMove={(delta) => update((c) => ({ reviews: swap(c.reviews, i, delta) }))}
                        onDelete={() => update((c) => ({ reviews: c.reviews.filter((_, n) => n !== i) }))}
                      />
                    </div>
                    <div className="legal-admin-body landing-review">
                      <ImageField label="صورة العميل" ratio="1" value={review.avatar} emptyText="يظهر أول حرف من الاسم" onChange={(avatar) => patchReview(i, { avatar })} />
                      <div>
                        <div className="legal-admin-row">
                          <TextField label="اسم العميل" value={review.name} onChange={(name) => patchReview(i, { name })} />
                          <div className="legal-admin-field">
                            <label>
                              التقييم
                              <select value={review.rating} onChange={(e) => patchReview(i, { rating: Number(e.target.value) })}>
                                {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{"★".repeat(n) + "☆".repeat(5 - n)}</option>)}
                              </select>
                            </label>
                          </div>
                        </div>
                        <TextField label="نص الرأي" multiline value={review.text} onChange={(text) => patchReview(i, { text })} />
                      </div>
                    </div>
                  </div>
                ))}
                <button type="button" className="legal-admin-add" onClick={() => update((c) => ({ reviews: [...c.reviews, { name: "", text: "", avatar: "", rating: 5 }] }))}>
                  <Plus size={18} /> إضافة رأي
                </button>
              </>
            )}

            {tab === "other" && (
              <>
                <div className="legal-admin-card">
                  <div className="legal-admin-card-head"><Images size={20} /><h2>شعار المتجر</h2></div>
                  <div className="legal-admin-body landing-icons is-wide">
                    <ImageField label="أعلى الصفحة وأسفلها" hint="PNG أو SVG بخلفية شفافة" ratio="10 / 3" contain value={content.logo} original={DEFAULT_LANDING.logo} onChange={(logo) => update(() => ({ logo }))} />
                  </div>
                </div>
                <div className="legal-admin-card">
                  <div className="legal-admin-card-head"><Images size={20} /><h2>صور أسفل الصفحة</h2></div>
                  <div className="legal-admin-body landing-icons">
                    <ImageField label="منصة الأعمال" ratio="3 / 2" contain value={content.trust.sbc} original={DEFAULT_LANDING.trust.sbc} onChange={(sbc) => update((c) => ({ trust: { ...c.trust, sbc } }))} />
                    <ImageField label="السجل التجاري" ratio="3 / 2" contain value={content.trust.cr} original={DEFAULT_LANDING.trust.cr} onChange={(cr) => update((c) => ({ trust: { ...c.trust, cr } }))} />
                    {PAYMENT_ICONS.map((p, i) => (
                      <ImageField key={p.name} label={p.name} ratio="3 / 2" contain value={content.payIcons[i]} original={DEFAULT_LANDING.payIcons[i]} onChange={(url) => update((c) => ({ payIcons: replaceAt(c.payIcons, i, url) }))} />
                    ))}
                  </div>
                </div>
              </>
            )}
          </fieldset>
        </UploadContext.Provider>
      </div>
    </div>
  );
};

export default LandingPage;

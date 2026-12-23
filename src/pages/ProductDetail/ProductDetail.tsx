import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, ChevronLeft, ChevronRight, Heart, Minus, Plus, Share2, Truck, WalletMinimal } from "lucide-react";
import { useStore } from "../../store/useStore";
import { useCartToast } from "../../hooks/useCartToast";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import Price from "../../components/Price/Price";
import ProductCard from "../../components/ProductCard/ProductCard";
import { categoryPath, inCategory } from "../../utils/storefront";
import "../Home/Home.css";
import "../Products/Products.css";
import "./ProductDetail.css";

// وصف قادم من لوحة التحكم قد يحوي HTML: يُعرض نصاً فقط.
const plain = (text: string): string => {
  if (!text.includes("<")) return text;
  const { body } = new DOMParser().parseFromString(text, "text/html");
  body.querySelectorAll("br, p, div, li").forEach((el) => el.after("\n"));
  return (body.textContent || "").replace(/\n{3,}/g, "\n\n").trim();
};

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { products, categories, addToCart, toggleWishlist, isInWishlist } = useStore();
  const { notifyAdded } = useCartToast();
  const navigate = useNavigate();
  const [image, setImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [missing, setMissing] = useState(false);
  const [copied, setCopied] = useState(false);

  const product = products.find((p) => p.id === id);
  const types = (product?.hasVariants && product.variantTypes) || [];

  useEffect(() => {
    setImage(0);
    setQuantity(1);
    setPicked({});
    setMissing(false);
  }, [id]);

  if (!product) {
    return (
      <div className="shell pd-missing">
        <h2>المنتج غير موجود</h2>
        <Link to="/products" className="btn btn-primary">تصفح المنتجات</Link>
      </div>
    );
  }

  const category = categories.find((c) => c.id === (product.subcategory || product.category));
  const saved = isInWishlist(product.id);
  const soldOut = product.stock === 0;
  const max = Math.min(product.stock, product.maxQuantity || product.stock);
  const images = product.images;
  // خيار وحيد لا يحتاج اختياراً: يُعتمد تلقائياً.
  const chosen = Object.fromEntries(
    types.map((t) => [t.name, picked[t.name] || (t.options.length === 1 ? t.options[0].value : "")]),
  );
  const complete = types.every((t) => chosen[t.name]);
  const related = products.filter((p) => p.id !== product.id && inCategory(p, product.subcategory || product.category)).slice(0, 5);

  const pick = (type: string, value: string, optionImage?: string) => {
    setPicked((p) => ({ ...p, [type]: value }));
    setMissing(false);
    const at = optionImage ? images.indexOf(optionImage) : -1;
    if (at >= 0) setImage(at);
  };

  const add = (): boolean => {
    if (!complete) {
      setMissing(true);
      document.querySelector(".pd-options")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    const shot = images[image];
    addToCart(
      {
        ...product,
        images: shot ? [shot, ...images.filter((i) => i !== shot)] : images,
        ...(types.length ? { selectedVariants: chosen } : {}),
      },
      quantity,
    );
    return true;
  };

  // نافذة المشاركة في الجوال، ونسخ الرابط حيث لا تتوفر.
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: product.name, url: window.location.href });
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // أغلق العميل نافذة المشاركة
    }
  };

  const step = (n: number) => setImage((i) => (i + n + images.length) % images.length);

  return (
    <div>
      <Breadcrumb items={[...(category ? [{ label: category.name, to: categoryPath(category) }] : []), { label: product.name }]} />
      <div className="shell pd">
        <div className="pd-gallery">
          <div className="pd-stage">
            {product.promotionTitle && <span className="pd-promo">{product.promotionTitle}</span>}
            <img key={images[image]} src={images[image]} alt={product.name} />
            {images.length > 1 && (
              <>
                <button className="is-prev" onClick={() => step(-1)} aria-label="الصورة السابقة"><ChevronRight size={18} /></button>
                <button className="is-next" onClick={() => step(1)} aria-label="الصورة التالية"><ChevronLeft size={18} /></button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="pd-thumbs">
              {images.map((src, i) => <button key={src} className={i === image ? "is-on" : ""} onClick={() => setImage(i)} aria-label={`صورة ${i + 1}`}><img src={src} alt="" loading="lazy" /></button>)}
            </div>
          )}
        </div>

        <div className="pd-info">
          <div className="pd-head">
            <h1>{product.name}</h1>
            <button className="pcard-save pd-share" onClick={share} aria-label={copied ? "تم نسخ الرابط" : "مشاركة المنتج"}>{copied ? <Check size={18} /> : <Share2 size={18} />}</button>
            <button className={`pcard-save ${saved ? "is-on" : ""}`} onClick={() => toggleWishlist(product.id)} aria-pressed={saved} aria-label="المفضلة"><Heart size={18} fill={saved ? "currentColor" : "none"} /></button>
          </div>
          {product.subtitle && <p className="pd-sub">{product.subtitle}</p>}
          <div className="pd-price"><Price value={product.price} />{!!product.oldPrice && <del><Price value={product.oldPrice} /></del>}</div>
          {product.description && <p className="pd-desc">{plain(product.description)}</p>}

          {types.length > 0 && (
            <div className="pd-options">
              {types.map((t) => {
                const thumbs = t.options.some((o) => o.image);
                const empty = missing && !chosen[t.name];
                return (
                  <div key={t.name} className="pd-option">
                    <span className="pd-label">{t.name} <em>*</em>{!thumbs && <small>اختر</small>}</span>
                    {thumbs ? (
                      <div className="pd-swatches" role="radiogroup" aria-label={t.name}>
                        {t.options.map((o) => (
                          <button key={o.value} role="radio" aria-checked={chosen[t.name] === o.value} disabled={o.soldOut} className={chosen[t.name] === o.value ? "is-on" : ""} onClick={() => pick(t.name, o.value, o.image)}>
                            <span>{o.image && <img src={o.image} alt="" />}<i><Check size={15} strokeWidth={3} /></i></span>
                            {o.name}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <select value={chosen[t.name]} onChange={(e) => pick(t.name, e.target.value)} aria-label={t.name}>
                        <option value="" disabled>اختر</option>
                        {t.options.map((o) => <option key={o.value} value={o.value} disabled={o.soldOut}>{o.name}</option>)}
                      </select>
                    )}
                    {empty && <p className="pd-error" role="alert">يرجى اختيار {t.name}</p>}
                  </div>
                );
              })}
            </div>
          )}

          <div className="pd-buy">
            <div className="pd-qty">
              <Price value={product.price * quantity} />
              <div>
                <button className="is-plus" onClick={() => setQuantity((q) => Math.min(max, q + 1))} disabled={soldOut || quantity >= max} aria-label="زيادة الكمية"><Plus size={18} /></button>
                <b aria-live="polite">{quantity}</b>
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="إنقاص الكمية"><Minus size={18} /></button>
              </div>
            </div>
            <div className="pd-actions">
              <button className="pcard-add" disabled={soldOut} onClick={() => { if (add()) notifyAdded(product); }}>{soldOut ? "نفدت الكمية" : "أضف إلى السلة"}</button>
              <button className="pd-now" disabled={soldOut} onClick={() => { if (add()) navigate("/checkout"); }}><WalletMinimal size={17} /> اشتر الآن</button>
            </div>
          </div>

          {!soldOut && (
            <div className="pd-quick">
              <div><h2>ليش تنتظر؟</h2><p>احصل على المنتج مباشرة الآن</p></div>
              <button onClick={() => { if (add()) navigate("/checkout"); }}><Truck size={16} /> اطلبه الآن</button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="shell block">
          <h2 className="pd-related">منتجات قد تعجبك</h2>
          <div className="plist">{related.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;

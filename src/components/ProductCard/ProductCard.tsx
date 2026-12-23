import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";
import type { Product } from "../../types";
import { useStore } from "../../store/useStore";
import { useCartToast } from "../../hooks/useCartToast";
import Price from "../Price/Price";
import "./ProductCard.css";

const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, toggleWishlist, isInWishlist } = useStore();
  const { notifyAdded } = useCartToast();
  const navigate = useNavigate();
  const saved = isInWishlist(product.id);
  const soldOut = product.stock === 0;
  const to = `/product/${product.id}`;

  // اللون والسعة يُختاران في صفحة المنتج، فلا تُضاف قطعة بلا خيار.
  const add = () => {
    if (product.hasVariants && product.variantTypes?.length) return navigate(to);
    addToCart(product);
    notifyAdded(product);
  };

  return (
    <article className="pcard">
      <Link to={to} className="pcard-img" aria-label={product.name}>
        {product.images[0] && <img src={product.images[0]} alt={product.name} loading="lazy" onLoad={(e) => e.currentTarget.classList.add("is-in")} />}
        {product.promotionTitle && <span className="pcard-promo">{product.promotionTitle}</span>}
      </Link>
      <div className="pcard-body">
        <h3><Link to={to}>{product.name}</Link></h3>
        {product.subtitle && <p>{product.subtitle}</p>}
        <div className="pcard-price">
          <Price value={product.price} />
          {!!product.oldPrice && <del><Price value={product.oldPrice} /></del>}
        </div>
        <div className="pcard-foot">
          <button className="pcard-add" onClick={add} disabled={soldOut}>{soldOut ? "نفدت الكمية" : "أضف إلى السلة"}</button>
          <button className={`pcard-save ${saved ? "is-on" : ""}`} onClick={() => toggleWishlist(product.id)} aria-pressed={saved} aria-label={saved ? "إزالة من المفضلة" : "أضف إلى المفضلة"}><Heart size={18} fill={saved ? "currentColor" : "none"} /></button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;

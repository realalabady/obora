import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useCartToast } from "../../hooks/useCartToast";
import { useStore } from "../../store/useStore";
import type { Product } from "../../types";

const swap = {
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9 },
  transition: { type: "spring" as const, stiffness: 520, damping: 32 },
};

const press = { scale: 0.92 };

/** الرقم يصعد عند الزيادة وينزل عند الإنقاص. */
const digit = {
  enter: (dir: number) => ({ y: dir * 16, opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (dir: number) => ({ y: dir * -16, opacity: 0 }),
};

/** زر "أضف للسلة" في البطاقة، ويتحول إلى عدّاد ما دام المنتج في السلة. */
const CartControl: React.FC<{ product: Product }> = ({ product }) => {
  const { cart, addToCart, updateQuantity } = useStore();
  const { notifyAdded, notifyRemoved } = useCartToast();
  const [dir, setDir] = useState(1);
  // الزر والعدّاد يتبادلان المكان، فينتقل التركيز معهما لمن يستخدم لوحة المفاتيح
  // (وليس عند تحميل الصفحة ومنتجات في السلة أصلاً).
  const [touched, setTouched] = useState(false);

  // اللون والمقاس يُختاران في صفحة المنتج، فلا تُضاف قطعة بلا خيار.
  if (product.hasVariants && product.variantTypes?.length) {
    return product.stock === 0 ? (
      <button className="cart-add" disabled>
        غير متوفر
      </button>
    ) : (
      <Link to={`/product/${product.id}`} className="cart-add">
        اختر الخيارات
      </Link>
    );
  }

  const quantity =
    cart.find((i) => i.product.id === product.id && !i.selectedVariants)
      ?.quantity ?? 0;

  const add = () => {
    if (quantity >= product.stock) return;
    setTouched(true);
    setDir(1);
    addToCart(product);
    notifyAdded(product);
  };

  const remove = () => {
    setTouched(true);
    setDir(-1);
    updateQuantity(product.id, quantity - 1);
    if (quantity === 1) notifyRemoved(product);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="cart-control">
        <AnimatePresence mode="popLayout" initial={false}>
          {quantity === 0 ? (
            <motion.button
              key="add"
              type="button"
              className="cart-add"
              {...swap}
              whileTap={press}
              autoFocus={touched}
              onClick={add}
              disabled={product.stock === 0}
            >
              {product.stock === 0 ? "غير متوفر" : "أضف للسلة"}
            </motion.button>
          ) : (
            <motion.div
              key="stepper"
              className="cart-stepper"
              role="group"
              aria-label={`كمية ${product.name} في السلة`}
              {...swap}
            >
              <motion.button
                type="button"
                whileTap={press}
                onClick={remove}
                aria-label={quantity === 1 ? "إزالة من السلة" : "إنقاص الكمية"}
              >
                −
              </motion.button>
              <span className="cart-stepper-qty" aria-live="polite">
                <AnimatePresence
                  mode="popLayout"
                  initial={false}
                  custom={dir}
                >
                  <motion.span
                    key={quantity}
                    custom={dir}
                    variants={digit}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {quantity}
                  </motion.span>
                </AnimatePresence>
              </span>
              <motion.button
                type="button"
                whileTap={press}
                autoFocus={touched}
                onClick={add}
                disabled={quantity >= product.stock}
                aria-label="زيادة الكمية"
              >
                +
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
};

export default CartControl;

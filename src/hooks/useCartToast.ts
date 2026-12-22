import { useCallback } from "react";
import { useToast } from "../components/Toast/Toast";
import type { Product } from "../types";

/**
 * إشعارات السلة. إشعار واحد لكل منتج: الضغط المتكرر يجدّد مدته بدل تكديس
 * إشعارات متطابقة، والإزالة تستبدل "أُضيف" فلا يبقى خبر قديم على الشاشة.
 */
export const useCartToast = () => {
  const { showToast } = useToast();

  const notifyAdded = useCallback(
    (product: Product) =>
      showToast(`أُضيف «${product.name}» إلى السلة`, "success", 3500, {
        key: `cart-${product.id}`,
        image: product.images[0],
        action: { label: "عرض السلة", to: "/cart" },
      }),
    [showToast],
  );

  const notifyRemoved = useCallback(
    (product: Product) =>
      showToast(`أُزيل «${product.name}» من السلة`, "info", 2500, {
        key: `cart-${product.id}`,
        image: product.images[0],
      }),
    [showToast],
  );

  return { notifyAdded, notifyRemoved };
};

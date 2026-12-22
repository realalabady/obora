import type { Category, Product } from "../types";

// أين يظهر كل تصنيف ومنتج في واجهة المتجر. القرار للأدمن من لوحة التحكم، وهذه
// الدوال هي المكان الوحيد الذي يحدد القيمة عند غياب الحقل، حتى لا تختلف
// لوحة التحكم عمّا يراه الزائر.

export const isInHeader = (c: Category) => c.showInHeader ?? false;
export const isInFooter = (c: Category) => c.showInFooter ?? true;
export const isCategoryOnHome = (c: Category) => c.showOnHome ?? true;

/** منتج محفوظ قبل إضافة الحقل: "مميز" كان يعني تقديمه في الرئيسية. */
export const isProductOnHome = (p: Product) =>
  p.showOnHome ?? Boolean(p.featured);

export const categoryPath = (c: Category) =>
  `/products?category=${encodeURIComponent(c.id)}`;

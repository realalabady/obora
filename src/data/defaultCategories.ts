import { media } from "../config/media";
import type { Category } from "../types";

/** معرّف ثابت: شريط الملحقات في الرئيسية يربط بهذا التصنيف. */
export const ACCESSORIES_ID = "accessories";

/**
 * نقطة بداية فقط: تُكتب في قاعدة البيانات بضغطة من صفحة التصنيفات وهي فارغة،
 * وبعدها يعدّلها الأدمن أو يحذفها. واجهة المتجر لا تقرأ من هنا أبداً.
 */
export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "phones",
    name: "الجوالات",
    nameEn: "Phones",
    icon: "Smartphone",
    image: media.categories.phones,
    order: 0,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "laptops",
    name: "اللابتوبات",
    nameEn: "Laptops",
    icon: "Laptop",
    image: media.categories.laptops,
    order: 1,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "audio",
    name: "الصوتيات",
    nameEn: "Audio",
    icon: "Headphones",
    image: media.categories.audio,
    order: 2,
    showInHeader: true,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: "watches",
    name: "الساعات الذكية",
    nameEn: "Smart Watches",
    icon: "Watch",
    image: media.categories.watches,
    order: 3,
    showInHeader: false,
    showInFooter: true,
    showOnHome: true,
  },
  {
    id: ACCESSORIES_ID,
    name: "الشواحن والملحقات",
    nameEn: "Chargers & Accessories",
    icon: "Plug",
    image: media.categories.accessories,
    order: 4,
    showInHeader: false,
    showInFooter: true,
    showOnHome: true,
  },
];

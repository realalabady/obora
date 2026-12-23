import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { LayoutGrid, List } from "lucide-react";
import Breadcrumb from "../../components/Breadcrumb/Breadcrumb";
import ProductCard from "../../components/ProductCard/ProductCard";
import { useStore } from "../../store/useStore";
import { byCategoryRank, categoryPath, inCategory } from "../../utils/storefront";
import "./Products.css";

const Products: React.FC = () => {
  const [params] = useSearchParams();
  const { products, categories } = useStore();
  const [list, setList] = useState(false);
  const [sort, setSort] = useState("suggested");

  const categoryId = params.get("category");
  const search = params.get("search")?.trim() || "";
  const category = categories.find((c) => c.id === categoryId);
  const parent = categories.find((c) => c.id === category?.parentId);
  const title = category?.name || (search ? `نتائج البحث عن: ${search}` : "جميع المنتجات");

  // البحث من رابط الصفحة وحده: فلتر لا يظهر في العنوان أسوأ من غيابه.
  const q = search.toLowerCase();
  const shown = products.filter(
    (p) =>
      (!categoryId || inCategory(p, categoryId)) &&
      (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)),
  );
  if (sort === "price-low") shown.sort((a, b) => a.price - b.price);
  else if (sort === "price-high") shown.sort((a, b) => b.price - a.price);
  else if (sort === "name") shown.sort((a, b) => a.name.localeCompare(b.name, "ar"));
  else if (categoryId) shown.sort(byCategoryRank(categoryId));

  const trail = [
    ...(parent ? [{ label: parent.name, to: categoryPath(parent) }] : []),
    { label: title },
  ];

  return (
    <div>
      <Breadcrumb items={trail} />
      <div className="shell">
        <h1 className="plist-title">{title}</h1>
        <div className="plist-bar">
          <div>
            <button className={list ? "" : "is-on"} onClick={() => setList(false)} aria-pressed={!list} aria-label="عرض شبكي"><LayoutGrid size={18} /></button>
            <button className={list ? "is-on" : ""} onClick={() => setList(true)} aria-pressed={list} aria-label="عرض قائمة"><List size={18} /></button>
          </div>
          <label>ترتيب حسب:
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="suggested">مقترحاتنا</option>
              <option value="price-high">السعر من الأعلى للأقل</option>
              <option value="price-low">السعر من الأقل للأعلى</option>
              <option value="name">الاسم</option>
            </select>
          </label>
        </div>
        {shown.length > 0 ? (
          <div className={`plist ${list ? "is-list" : ""}`}>{shown.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="plist-empty"><p>لا توجد منتجات</p><Link to="/" className="btn btn-primary">عودة للرئيسية</Link></div>
        )}
      </div>
    </div>
  );
};

export default Products;

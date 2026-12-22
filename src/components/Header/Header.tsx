import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useStore } from "../../store/useStore";
import { categoryPath, isInHeader } from "../../utils/storefront";
import "./Header.css";

/**
 * شريط واحد فقط. كان ثلاثة (إعلان علوي + صف بحث + صف تنقل) وهو ثقل
 * بلا مقابل: الزائر يريد الجهاز، لا ثلاثة صفوف قبله.
 * البحث صار طبقة تُفتح عند الطلب، لا حقلاً دائماً.
 */
const Header: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { cart, user, searchQuery, setSearchQuery, storeInfo, categories } =
    useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const reduce = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);

  const cartCount = cart.reduce((n, item) => n + item.quantity, 0);
  const storeName = storeInfo.storeName || "TechMore";
  const accountLabel = user ? "حسابي" : "تسجيل الدخول";
  const menuLabel = menuOpen ? "إغلاق القائمة" : "القائمة";

  // التصنيفات من قاعدة البيانات: الأدمن يختار ما يظهر هنا من لوحة التحكم.
  const nav = [
    { to: "/products", label: "الأجهزة" },
    ...categories
      .filter(isInHeader)
      .map((c) => ({ to: categoryPath(c), label: c.name })),
    { to: "/products?featured=true", label: "المختارة" },
    { to: "/about", label: "عن TechMore" },
  ];

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    setSearchOpen(false);
  };

  return (
    <header className="header">
      <div className="container bar">
        <Link to="/" className="brand" aria-label={storeName}>
          <span className="brand-mark display">{storeName}</span>
        </Link>

        <nav className="bar-nav" aria-label="الأقسام">
          {nav.map((item) => (
            <Link key={item.to} to={item.to} className="bar-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="bar-actions">
          <button
            className="bar-icon"
            onClick={() => setSearchOpen(true)}
            aria-label="بحث"
            title="بحث"
          >
            <Search size={21} aria-hidden="true" />
          </button>
          <Link
            to={user ? "/account" : "/login"}
            className="bar-icon"
            aria-label={accountLabel}
            title={accountLabel}
          >
            <User size={21} aria-hidden="true" />
          </Link>
          <Link
            to="/cart"
            className="bar-icon bar-cart"
            aria-label={cartCount > 0 ? `السلة، ${cartCount} قطعة` : "السلة"}
            title="السلة"
          >
            <ShoppingBag size={21} aria-hidden="true" />
            {cartCount > 0 && (
              // المفتاح يتغير مع العدد، فينبض الرقم عند كل إضافة أو إزالة.
              <motion.span
                key={cartCount}
                className="bar-count"
                initial={reduce ? false : { scale: 1.7 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 16 }}
              >
                {cartCount}
              </motion.span>
            )}
          </Link>
          <button
            className="bar-icon bar-burger"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label={menuLabel}
            title={menuLabel}
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* طبقة البحث */}
      <AnimatePresence mode="wait">
        {searchOpen && (
          <motion.div
            key="search"
            className="search-layer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.2 }}
          >
            <motion.div
              className="search-panel"
              initial={{ y: reduce ? 0 : -18 }}
              animate={{ y: 0 }}
              exit={{ y: reduce ? 0 : -18 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <form onSubmit={submitSearch} role="search" className="container">
                <input
                  ref={inputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ابحث باسم الجهاز أو الماركة أو الموديل"
                  aria-label="ابحث في الأجهزة"
                />
                <button type="submit" className="btn btn-primary">
                  ابحث
                </button>
                <button
                  type="button"
                  className="search-close"
                  onClick={() => setSearchOpen(false)}
                >
                  إغلاق
                </button>
              </form>
            </motion.div>
            <button
              className="search-scrim"
              aria-label="إغلاق البحث"
              onClick={() => setSearchOpen(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* قائمة الجوال */}
      <AnimatePresence mode="wait">
        {menuOpen && (
          <motion.nav
            key="menu"
            className="drawer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0.1 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container drawer-inner">
              {nav.map((item) => (
                <Link key={item.to} to={item.to} className="drawer-link">
                  {item.label}
                </Link>
              ))}
              <Link to="/contact" className="drawer-link">
                تواصل
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Bell, ChevronDown, CircleUserRound, Heart, House, LayoutGrid, Moon, Search, ShoppingBag, Sun, UserRound, X } from "lucide-react";
import { useStore } from "../../store/useStore";
import { categoryPath, isInHeader } from "../../utils/storefront";
import type { Category } from "../../types";
import "./Header.css";

const THEME_KEY = "obora-theme";

const Header: React.FC = () => {
  const { cart, user, categories, products, searchQuery, setSearchQuery, storeInfo, landing } = useStore();
  const [showAd, setShowAd] = useState(() => sessionStorage.getItem("obora-ad") !== "off");
  const [dark, setDark] = useState(() => localStorage.getItem(THEME_KEY) === "dark");
  const [stuck, setStuck] = useState(false);
  const [wide, setWide] = useState(() => window.innerWidth >= 1280);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const cartCount = cart.reduce((n, item) => n + item.quantity, 0);
  const accountPath = user ? "/account" : "/login";
  const storeName = storeInfo.storeName || "عبور القمة";

  const top = useMemo(() => categories.filter((c) => !c.parentId && isInHeader(c)), [categories]);
  const childrenOf = (c: Category) => categories.filter((x) => x.parentId === c.id);
  const visible = top.slice(0, wide ? 5 : 4);
  const more = top.slice(visible.length);

  const q = searchQuery.trim();
  const hits = q.length > 1 ? products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : [];

  // الوضع الداكن لواجهة المتجر فقط: يُزال عند مغادرتها إلى لوحة التحكم.
  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.dataset.theme = "dark";
    else delete root.dataset.theme;
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    return () => {
      delete root.dataset.theme;
    };
  }, [dark]);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 140);
    const onResize = () => setWide(window.innerWidth >= 1280);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!searchOpen && !menuOpen) return;
    if (searchOpen) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setSearchOpen(false);
      setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [searchOpen, menuOpen]);

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (q) navigate(`/products?search=${encodeURIComponent(q)}`);
  };

  const renderItem = (c: Category) => {
    const kids = childrenOf(c);
    return (
      <li key={c.id} className="nav-item">
        <Link to={categoryPath(c)} className="nav-link">
          {c.name}
          {kids.length > 0 && <ChevronDown size={14} aria-hidden="true" />}
        </Link>
        {kids.length > 0 && (
          <ul className="nav-drop">
            {kids.map((k) => (
              <li key={k.id}><Link to={categoryPath(k)}>{k.name}</Link></li>
            ))}
          </ul>
        )}
      </li>
    );
  };

  const themeBtn = (
    <button className="hd-icon" onClick={() => setDark((d) => !d)} aria-label={dark ? "الوضع الفاتح" : "الوضع الداكن"}>
      {dark ? <Sun size={22} /> : <Moon size={22} />}
    </button>
  );

  return (
    <>
      {showAd && landing && !landing.announcement.hidden && (
        <div className="ad-bar">
          <Link to={landing.announcement.to}><Bell size={17} aria-hidden="true" /> {landing.announcement.text}</Link>
          <button aria-label="إغلاق الإعلان" onClick={() => { sessionStorage.setItem("obora-ad", "off"); setShowAd(false); }}><X size={15} /></button>
        </div>
      )}
      <div className="top-bar">
        <div className="shell">
          <Link to="/privacy">سياسة الاستخدام و الخصوصية</Link>
          <Link to="/returns">سياسة الاستبدال والإسترجاع</Link>
        </div>
      </div>

      <header className="hd">
        <div className={`hd-inner ${stuck ? "is-stuck" : ""}`}>
          <div className="shell hd-row">
            <Link to="/" className="hd-logo" aria-label={storeName}><img src={landing?.logo} alt={storeName} width="160" height="48" /></Link>
            <nav className="hd-nav" aria-label="التصنيفات">
              <ul>
                {visible.map(renderItem)}
                {more.length > 0 && (
                  <li className="nav-item">
                    <button type="button" className="nav-link">المزيد <ChevronDown size={14} aria-hidden="true" /></button>
                    <ul className="nav-drop">
                      {more.map((c) => {
                        const kids = childrenOf(c);
                        return (
                          <li key={c.id} className={kids.length ? "has-sub" : ""}>
                            <Link to={categoryPath(c)}>{c.name}{kids.length > 0 && <ChevronDown size={14} className="sub-caret" aria-hidden="true" />}</Link>
                            {kids.length > 0 && <ul className="nav-sub">{kids.map((k) => <li key={k.id}><Link to={categoryPath(k)}>{k.name}</Link></li>)}</ul>}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                )}
              </ul>
            </nav>
            <div className="hd-actions">
              <Link to={accountPath} className="hd-icon hide-m" aria-label={user ? "حسابي" : "تسجيل الدخول"}><CircleUserRound size={22} /></Link>
              <Link to="/wishlist" className="hd-icon hide-m" aria-label="المفضلة"><Heart size={22} /></Link>
              <Link to="/cart" className="hd-icon hide-m" aria-label={`السلة، ${cartCount} قطعة`}>
                <ShoppingBag size={22} />
                {cartCount > 0 && <motion.span key={cartCount} className="hd-count" initial={reduce ? false : { scale: 1.6 }} animate={{ scale: 1 }}>{cartCount}</motion.span>}
              </Link>
              <button className="hd-icon hide-m" onClick={() => setSearchOpen(true)} aria-label="بحث"><Search size={22} /></button>
              {themeBtn}
            </div>
          </div>
        </div>
      </header>

      {/* شريط الجوال العائم */}
      <nav className="dock" aria-label="تنقل سريع">
        <Link to="/" className={pathname === "/" ? "is-on" : ""} aria-label="الرئيسية"><House size={21} />{pathname === "/" && <span>الرئيسية</span>}</Link>
        <button onClick={() => setMenuOpen(true)} className={pathname === "/products" ? "is-on" : ""} aria-label="التصنيفات"><LayoutGrid size={21} />{pathname === "/products" && <span>التصنيفات</span>}</button>
        <button onClick={() => setSearchOpen(true)} aria-label="بحث"><Search size={21} /></button>
        <Link to="/cart" className={pathname === "/cart" ? "is-on" : ""} aria-label={`السلة، ${cartCount} قطعة`}><ShoppingBag size={21} />{pathname === "/cart" && <span>السلة</span>}{cartCount > 0 && <b className="hd-count">{cartCount}</b>}</Link>
        <Link to={accountPath} aria-label="حسابي"><UserRound size={21} /></Link>
      </nav>

      <AnimatePresence>
        {searchOpen && (
          <motion.div key="search" className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={() => setSearchOpen(false)}>
            <motion.div className="search-box" onClick={(e) => e.stopPropagation()} initial={{ y: reduce ? 0 : -24 }} animate={{ y: 0 }} exit={{ y: reduce ? 0 : -24 }} transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}>
              <form onSubmit={submitSearch} role="search">
                <Search size={20} aria-hidden="true" />
                <input ref={inputRef} type="search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="ادخل كلمة البحث" aria-label="ابحث في المتجر" />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="إغلاق البحث"><X size={20} /></button>
              </form>
              {hits.length > 0 && (
                <ul className="search-hits">
                  {hits.map((p) => <li key={p.id}><Link to={`/product/${p.id}`}><img src={p.images[0]} alt="" width="48" height="48" />{p.name}</Link></li>)}
                </ul>
              )}
            </motion.div>
          </motion.div>
        )}
        {menuOpen && (
          <motion.div key="menu" className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} onClick={() => setMenuOpen(false)}>
            <motion.aside className="side-menu" onClick={(e) => e.stopPropagation()} initial={{ x: reduce ? 0 : "100%" }} animate={{ x: 0 }} exit={{ x: reduce ? 0 : "100%" }} transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}>
              <div className="side-head"><strong>التصنيفات</strong><button onClick={() => setMenuOpen(false)} aria-label="إغلاق"><X size={20} /></button></div>
              {top.map((c) => (
                <div key={c.id}>
                  <Link to={categoryPath(c)} className="side-link">{c.name}</Link>
                  {childrenOf(c).map((k) => <Link key={k.id} to={categoryPath(k)} className="side-link is-child">{k.name}</Link>)}
                </div>
              ))}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Header;

import React from "react";
import { Link } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import "./Breadcrumb.css";

const Breadcrumb: React.FC<{ items: { label: string; to?: string }[] }> = ({ items }) => (
  <nav className="crumbs" aria-label="مسار الصفحة">
    <ol className="shell">
      <li><Link to="/">الرئيسية</Link></li>
      {items.map((it) => (
        <li key={it.label}><ChevronLeft size={14} aria-hidden="true" />{it.to ? <Link to={it.to}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}</li>
      ))}
    </ol>
  </nav>
);

export default Breadcrumb;

import React from "react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api";
import ProductCard from "../components/ProductCard";

const categories = ["", "Fashion", "Electronics", "Home", "Bags", "Lifestyle"];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const sort = params.get("sort") || "newest";

  const load = () => {
    setLoading(true);
    api.get(`/products?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}&sort=${sort}`)
      .then(({ data }) => setProducts(data))
      .finally(() => setLoading(false));
  };

  useEffect(load, [search, category, sort]);

  return (
    <section className="section">
      <div className="container">
        <div className="shop-head">
          <div><span className="eyebrow">THIRANEXMART</span><h1>Shop everyday essentials</h1></div>
          <input
            className="search"
            value={search}
            onChange={e => setParams({ search: e.target.value, category, sort })}
            placeholder="Search products..."
          />
        </div>

        <div className="filters">
          {categories.map(c => (
            <button key={c} className={`chip ${category === c ? "active" : ""}`} onClick={() => setParams({ search, category: c, sort })}>
              {c || "All"}
            </button>
          ))}
          <select value={sort} onChange={e => setParams({ search, category, sort: e.target.value })}>
            <option value="newest">Newest</option>
            <option value="priceLow">Price: Low to High</option>
            <option value="priceHigh">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {loading ? <div className="empty">Loading products...</div> :
          products.length ? <div className="product-grid">{products.map(p => <ProductCard key={p._id} product={p} />)}</div> :
          <div className="empty">No products found. Try a different search.</div>}
      </div>
    </section>
  );
}

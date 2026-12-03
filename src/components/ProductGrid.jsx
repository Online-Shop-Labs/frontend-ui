
import React from "react";
import { AlertCircle, PackageSearch, RefreshCw } from "lucide-react";
import ProductCard from "./ProductCard";
import "./ProductGrid.css";

function ProductGrid({ products, loading, error, onAddToCart, onRetry }) {
  if (loading) {
    return (
      <div className="catalog-message">
        <RefreshCw className="loading-icon" size={32} />
        <h3>Loading CartNova products...</h3>
        <p>Fetching the latest products from our catalogue.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="catalog-message catalog-error">
        <AlertCircle size={35} />
        <h3>Unable to load products</h3>
        <p>{error}</p>
        <button type="button" className="retry-button" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (!products.length) {
    return (
      <div className="catalog-message">
        <PackageSearch size={40} />
        <h3>No products found</h3>
        <p>Try another search or select a different category.</p>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
        />
      ))}
    </div>
  );
}

export default ProductGrid;

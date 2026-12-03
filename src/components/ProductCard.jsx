
import React from "react";
import { ShoppingCart, Package } from "lucide-react";

function ProductCard({ product, onAddToCart }) {
  const outOfStock = product.stock <= 0;

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(product.price);

  return (
    <article className="product-card">
      <div className="product-image-placeholder">
        <Package size={48} strokeWidth={1.2} />
        <span>{product.category}</span>
      </div>

      <div className="product-card-content">
        <p className="product-category">{product.category}</p>

        <h3>{product.name}</h3>

        <p className="product-description">
          {product.description || "Explore this product at CartNova."}
        </p>

        <div className="product-card-footer">
          <div>
            <strong>{formattedPrice}</strong>
            <p className={outOfStock ? "stock-out" : "stock-available"}>
              {outOfStock ? "Out of stock" : `${product.stock} available`}
            </p>
          </div>

          <button
            type="button"
            className="add-cart-button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
            aria-label={`Add ${product.name} to cart`}
          >
            <ShoppingCart size={17} />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;


import React, { useMemo, useState } from "react";
import {
  ShoppingCart,
  Search,
  UserRound,
  Menu,
  Truck,
  ShieldCheck,
  Headphones,
  ArrowRight,
  CheckCircle2
} from "lucide-react";

import { useProducts } from "./hooks/useProducts";
import ProductGrid from "./components/ProductGrid";

const defaultCategories = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Books",
  "Accessories"
];

function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [cartItems, setCartItems] = useState([]);
  const [cartMessage, setCartMessage] = useState("");

  const {
    products,
    loading,
    error,
    refreshProducts
  } = useProducts(search, category);

  const categories = useMemo(() => {
    const actualCategories = products
      .map((product) => product.category)
      .filter(Boolean);

    return [
      "All",
      ...new Set([...defaultCategories, ...actualCategories])
    ];
  }, [products]);

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  function handleAddToCart(product) {
    setCartItems((currentItems) => {
      const existing = currentItems.find(
        (item) => item.id === product.id
      );

      if (existing) {
        return currentItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [
        ...currentItems,
        { ...product, quantity: 1 }
      ];
    });

    setCartMessage(`${product.name} added to your cart.`);
  }

  return (
    <div className="app">
      <div className="announcement">
        Free shipping on orders above ₹999 | Welcome to CartNova
      </div>

      <header className="header">
        <a className="logo" href="/">
          Cart<span>Nova</span>
        </a>

        <nav className="desktop-nav">
          <a href="#home">Home</a>
          <a href="#products">Products</a>
          <a href="#benefits">Why CartNova</a>
        </nav>

        <div className="header-actions">
          <a href="#product-search" aria-label="Search products">
            <Search />
          </a>

          <button type="button" aria-label="Account">
            <UserRound />
          </button>

          <button
            type="button"
            className="cart-button"
            aria-label={`Shopping cart with ${cartCount} items`}
          >
            <ShoppingCart />
            <span>{cartCount}</span>
          </button>

          <button
            type="button"
            className="mobile-menu"
            aria-label="Menu"
          >
            <Menu />
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">THE FUTURE OF SHOPPING</p>

            <h1>
              Everything you love.
              <br />
              One <span>CartNova.</span>
            </h1>

            <p className="hero-description">
              Discover quality products, explore great deals and enjoy
              a seamless shopping experience.
            </p>

            <a href="#products" className="primary-button">
              Explore Products <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-visual">
            <div className="hero-circle">
              <ShoppingCart size={110} strokeWidth={1.1} />
              <div className="floating-tag">SMART SHOPPING</div>
            </div>
          </div>
        </section>

        <section className="benefits" id="benefits">
          <div className="benefit">
            <Truck />
            <div>
              <h3>Fast Delivery</h3>
              <p>Convenient doorstep delivery</p>
            </div>
          </div>

          <div className="benefit">
            <ShieldCheck />
            <div>
              <h3>Secure Payments</h3>
              <p>Protected checkout experience</p>
            </div>
          </div>

          <div className="benefit">
            <Headphones />
            <div>
              <h3>Customer Support</h3>
              <p>We're here to help</p>
            </div>
          </div>
        </section>

        <section className="products-section" id="products">
          <div>
            <p className="eyebrow">YOUR NEXT FAVORITE</p>
            <h2>Explore our collection</h2>
            <p className="section-description">
              Discover products from the CartNova catalogue.
            </p>
          </div>

          <div className="catalog-toolbar">
            <div className="search-box" id="product-search">
              <Search size={19} />
              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search products"
              />
            </div>

            <div className="category-filters">
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={
                    category === item ? "category-active" : ""
                  }
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {cartMessage && (
            <div className="cart-notice" role="status">
              <CheckCircle2 size={18} />
              {cartMessage}
              <button
                type="button"
                onClick={() => setCartMessage("")}
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          <ProductGrid
            products={products}
            loading={loading}
            error={error}
            onAddToCart={handleAddToCart}
            onRetry={refreshProducts}
          />

          <p className="cart-summary">
            Shopping cart: {cartCount} item{cartCount === 1 ? "" : "s"}
          </p>
        </section>
      </main>

      <footer className="footer">
        <a className="logo" href="/">
          Cart<span>Nova</span>
        </a>

        <p>
          © {new Date().getFullYear()} CartNova. Built for better shopping.
        </p>
      </footer>
    </div>
  );
}

export default App;

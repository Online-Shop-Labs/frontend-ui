
import React from "react";
import {
  ShoppingCart,
  Search,
  UserRound,
  Menu,
  Truck,
  ShieldCheck,
  Headphones,
  ArrowRight
} from "lucide-react";

const categories = [
  "Electronics",
  "Fashion",
  "Home & Kitchen",
  "Books",
  "Accessories"
];

function App() {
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
          {categories.map((category) => (
            <a key={category} href="#products">
              {category}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button aria-label="Search">
            <Search />
          </button>
          <button aria-label="Account">
            <UserRound />
          </button>
          <button className="cart-button" aria-label="Shopping cart">
            <ShoppingCart />
            <span>0</span>
          </button>
          <button className="mobile-menu" aria-label="Menu">
            <Menu />
          </button>
        </div>
      </header>

      <main>
        <section className="hero">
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

        <section className="benefits">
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
              Find products across categories, all in one place.
            </p>
          </div>

          <div className="empty-products">
            <ShoppingCart size={42} />
            <h3>Your shopping experience starts here</h3>
            <p>
              Product listings will appear here when we connect the
              CartNova catalog service.
            </p>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="logo" href="/">
          Cart<span>Nova</span>
        </a>
        <p>© {new Date().getFullYear()} CartNova. Built for better shopping.</p>
      </footer>
    </div>
  );
}

export default App;

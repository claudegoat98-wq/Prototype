/* ============================================
   NovaPulse Digital — Store System (INR Edition)
   ============================================ */

// ========== Product Data (Indian Rupees) ==========
const PRODUCTS = [
  {
    id: 'ebook-creators-handbook',
    name: "The Digital Creator's Handbook",
    category: 'eBook',
    price: 499,
    originalPrice: 799,
    badge: 'sale',
    description: 'Complete 200-page guide to building your digital brand from scratch. Covers content strategy, audience growth, and monetization.',
    rating: 4.8,
    reviews: 142,
    image: 'assets/ebook-1.png',
    color: '#7c3aed'
  },
  {
    id: 'ebook-marketing-mastery',
    name: 'Marketing Mastery Guide',
    category: 'eBook',
    price: 699,
    originalPrice: null,
    badge: 'new',
    description: 'Advanced digital marketing strategies used by top agencies. SEO, social media, email marketing, and paid advertising.',
    rating: 4.9,
    reviews: 89,
    image: 'assets/ebook-2.png',
    color: '#06b6d4'
  },
  {
    id: 'music-cosmic-beats',
    name: 'Cosmic Beats Vol. 1',
    category: 'Music',
    price: 399,
    originalPrice: null,
    badge: 'hot',
    description: '25 royalty-free lo-fi beats perfect for content creators, streamers, and podcast backgrounds.',
    rating: 4.7,
    reviews: 203,
    image: 'assets/music-1.png',
    color: '#ec4899'
  },
  {
    id: 'music-ambient-dreams',
    name: 'Ambient Dreamscapes Pack',
    category: 'Music',
    price: 349,
    originalPrice: 599,
    badge: 'sale',
    description: '15 atmospheric ambient tracks and loops. Perfect for meditation, study, or creative focus sessions.',
    rating: 4.6,
    reviews: 167,
    image: 'assets/music-2.png',
    color: '#10b981'
  },
  {
    id: 'photo-urban',
    name: 'Urban Aesthetics Collection',
    category: 'Photography',
    price: 299,
    originalPrice: null,
    badge: null,
    description: '50+ curated urban photography images from Bangalore streets. High-resolution, commercially licensed.',
    rating: 4.5,
    reviews: 78,
    image: 'assets/photo-1.png',
    color: '#f59e0b'
  },
  {
    id: 'photo-nature',
    name: "Nature's Canvas Portfolio",
    category: 'Photography',
    price: 299,
    originalPrice: 499,
    badge: 'sale',
    description: '40+ stunning Indian landscape photographs. Western Ghats, Kerala backwaters, Himalayan peaks.',
    rating: 4.7,
    reviews: 95,
    image: 'assets/photo-2.png',
    color: '#8b5cf6'
  },
  {
    id: 'video-motion-kit',
    name: 'Motion Graphics Starter Kit',
    category: 'Video',
    price: 999,
    originalPrice: 1499,
    badge: 'sale',
    description: '30+ ready-to-use motion graphic templates. Lower thirds, transitions, titles, and more.',
    rating: 4.9,
    reviews: 234,
    image: 'assets/video-1.png',
    color: '#ef4444'
  },
  {
    id: 'video-luts',
    name: 'Cinematic LUTs Pack',
    category: 'Video',
    price: 599,
    originalPrice: null,
    badge: 'new',
    description: '20 professional color grading LUTs for cinematic look. Works with Premiere, DaVinci, FCPX.',
    rating: 4.8,
    reviews: 156,
    image: 'assets/video-2.png',
    color: '#06b6d4'
  }
];

// UPI Payment Details
const UPI_ID = '8861005767@nyes';
const BUSINESS_NAME = 'NovaPulse Digital';

// Format INR
function formatINR(amount) {
  return '₹' + amount.toLocaleString('en-IN');
}

// ========== Cart System ==========
class CartSystem {
  constructor() {
    this.items = JSON.parse(localStorage.getItem('novapulse_cart') || '[]');
    this.isOpen = false;
  }

  init() {
    this.updateUI();
    this.createSidebar();
    this.bindEvents();
  }

  addItem(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const existing = this.items.find(item => item.id === productId);
    if (existing) {
      showToast('This product is already in your cart!', 'warning');
      return;
    }

    this.items.push({
      id: product.id,
      name: product.name,
      price: product.price,
      category: product.category,
      color: product.color,
      image: product.image
    });

    this.save();
    this.updateUI();
    this.renderCartItems();
    showToast(`Added "${product.name}" to cart!`, 'success');

    if (window.GamificationSystem) {
      GamificationSystem.addPoints(10, 'Added item to cart!');
    }
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.save();
    this.updateUI();
    this.renderCartItems();
  }

  getTotal() {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }

  getCount() {
    return this.items.length;
  }

  save() {
    localStorage.setItem('novapulse_cart', JSON.stringify(this.items));
  }

  updateUI() {
    const countElements = document.querySelectorAll('.cart-count');
    const count = this.getCount();
    countElements.forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  createSidebar() {
    if (document.querySelector('.cart-sidebar')) return;

    const overlay = document.createElement('div');
    overlay.classList.add('cart-overlay');
    overlay.id = 'cart-overlay';
    document.body.appendChild(overlay);

    const sidebar = document.createElement('div');
    sidebar.classList.add('cart-sidebar');
    sidebar.id = 'cart-sidebar';
    sidebar.innerHTML = `
      <div class="cart-header">
        <h3>Your Cart <span class="badge badge-primary cart-count">${this.getCount()}</span></h3>
        <button class="modal-close" id="close-cart">${Icons.close}</button>
      </div>
      <div class="cart-items" id="cart-items"></div>
      <div class="cart-footer">
        <div class="cart-total">
          <span class="total-label">Total</span>
          <span class="total-amount" id="cart-total">${formatINR(this.getTotal())}</span>
        </div>
        <button class="btn btn-primary btn-lg ripple-effect" style="width: 100%;" id="checkout-btn">
          Pay ${formatINR(this.getTotal())} via UPI
        </button>
        <p style="text-align:center;margin-top:8px;font-size:11px;color:var(--color-text-muted);">
          💳 UPI • 🏦 Net Banking • 💰 COD Available
        </p>
      </div>
    `;
    document.body.appendChild(sidebar);
    this.renderCartItems();
  }

  bindEvents() {
    document.querySelectorAll('.nav-cart, [data-open-cart]').forEach(el => {
      el.addEventListener('click', () => this.openCart());
    });
    document.getElementById('close-cart')?.addEventListener('click', () => this.closeCart());
    document.getElementById('cart-overlay')?.addEventListener('click', () => this.closeCart());
    document.getElementById('checkout-btn')?.addEventListener('click', () => this.checkout());
  }

  openCart() {
    document.getElementById('cart-sidebar')?.classList.add('open');
    document.getElementById('cart-overlay')?.classList.add('active');
    this.isOpen = true;
  }

  closeCart() {
    document.getElementById('cart-sidebar')?.classList.remove('open');
    document.getElementById('cart-overlay')?.classList.remove('active');
    this.isOpen = false;
  }

  renderCartItems() {
    const container = document.getElementById('cart-items');
    if (!container) return;

    if (this.items.length === 0) {
      container.innerHTML = '<div class="empty-state"><div class="empty-icon">🛒</div><h3>Cart is empty</h3><p>Add some amazing digital products!</p></div>';
    } else {
      container.innerHTML = this.items.map(item => `
        <div class="cart-item">
          <div class="cart-item-image">
            ${item.image ? `<img src="${item.image}" alt="${item.name}">` :
              `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:24px;background:linear-gradient(135deg, ${item.color}33, ${item.color}11);">
                ${item.category === 'eBook' ? '📖' : item.category === 'Music' ? '🎵' : item.category === 'Photography' ? '📸' : '🎬'}
              </div>`}
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name">${item.name}</div>
            <div class="cart-item-price">${formatINR(item.price)}</div>
          </div>
          <button class="cart-item-remove" data-remove="${item.id}">${Icons.trash}</button>
        </div>
      `).join('');

      container.querySelectorAll('[data-remove]').forEach(btn => {
        btn.addEventListener('click', () => this.removeItem(btn.dataset.remove));
      });
    }

    const totalEl = document.getElementById('cart-total');
    const checkoutBtn = document.getElementById('checkout-btn');
    if (totalEl) totalEl.textContent = formatINR(this.getTotal());
    if (checkoutBtn) checkoutBtn.textContent = `Pay ${formatINR(this.getTotal())} via UPI`;
  }

  checkout() {
    if (this.items.length === 0) {
      showToast('Your cart is empty!', 'warning');
      return;
    }
    this.showCheckoutModal(this.getTotal(), this.getCount());
  }

  showCheckoutModal(total, itemCount) {
    // Generate UPI deep link
    const upiLink = `upi://pay?pa=${UPI_ID}&pn=${encodeURIComponent(BUSINESS_NAME)}&am=${total}&cu=INR&tn=${encodeURIComponent('NovaPulse Digital Products')}`;

    const overlay = document.createElement('div');
    overlay.classList.add('modal-overlay', 'active');
    overlay.innerHTML = `
      <div class="modal" style="text-align: center; max-width: 450px;">
        <div style="font-size: 2.5rem; margin-bottom: var(--space-4);">💳</div>
        <h3 style="margin-bottom: var(--space-2);">Complete Payment</h3>
        <p style="margin-bottom: var(--space-4);">${itemCount} item${itemCount > 1 ? 's' : ''} — Total: <strong style="color: var(--color-primary-light);">${formatINR(total)}</strong></p>
        
        <div style="background:var(--color-bg-elevated);border-radius:var(--radius-xl);padding:var(--space-6);margin-bottom:var(--space-4);">
          <p style="font-size:var(--text-sm);color:var(--color-text-muted);margin-bottom:var(--space-3);">Pay via UPI to:</p>
          <div style="display:flex;align-items:center;justify-content:center;gap:var(--space-2);padding:var(--space-3);background:var(--color-bg-secondary);border-radius:var(--radius-lg);border:1px solid rgba(124,58,237,0.2);margin-bottom:var(--space-3);">
            <span style="font-family:var(--font-mono);font-size:var(--text-base);font-weight:600;color:#fff;">${UPI_ID}</span>
            <button onclick="navigator.clipboard.writeText('${UPI_ID}');showToast('UPI ID copied!','success');" style="background:var(--color-primary);border:none;color:#fff;padding:4px 10px;border-radius:6px;font-size:11px;cursor:pointer;font-weight:600;">Copy</button>
          </div>
          <a href="${upiLink}" class="btn btn-glow ripple-effect" style="width:100%;margin-bottom:var(--space-3);">
            Open UPI App & Pay ${formatINR(total)}
          </a>
          <p style="font-size:11px;color:var(--color-text-muted);margin:0;">Works with Google Pay, PhonePe, Paytm & more</p>
        </div>

        <div style="display: flex; gap: var(--space-3); justify-content: center;">
          <button class="btn btn-primary ripple-effect" id="confirm-payment-btn">I've Paid ✓</button>
          <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancel</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    // Confirm payment handler
    overlay.querySelector('#confirm-payment-btn').addEventListener('click', () => {
      overlay.querySelector('.modal').innerHTML = `
        <div style="text-align:center;">
          <div style="font-size:4rem;margin-bottom:var(--space-4);">🎉</div>
          <h3 style="margin-bottom:var(--space-2);">Order Confirmed!</h3>
          <p style="margin-bottom:var(--space-4);">${itemCount} item${itemCount > 1 ? 's' : ''} purchased for <strong style="color:var(--color-primary-light);">${formatINR(total)}</strong></p>
          <p style="font-size:var(--text-sm);color:var(--color-text-muted);margin-bottom:var(--space-6);">Your digital products are ready for download. Check your email for delivery details.</p>
          <div style="display:flex;gap:var(--space-3);justify-content:center;">
            <button class="btn btn-primary ripple-effect" onclick="this.closest('.modal-overlay').remove()">Awesome!</button>
            <a href="store.html" class="btn btn-secondary">Continue Shopping</a>
          </div>
        </div>
      `;

      if (window.GamificationSystem) {
        GamificationSystem.addPoints(Math.floor(total / 10), 'Purchase completed!');
      }

      this.items = [];
      this.save();
      this.updateUI();
      this.renderCartItems();
      this.closeCart();
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.remove();
    });
  }
}

// ========== Product Rendering ==========
function renderProducts(containerId, filter = null) {
  const container = document.getElementById(containerId);
  if (!container) return;

  let products = PRODUCTS;
  if (filter && filter !== 'all') {
    products = PRODUCTS.filter(p => p.category.toLowerCase() === filter.toLowerCase());
  }

  container.innerHTML = products.map((product, index) => `
    <div class="product-card reveal delay-${(index % 4) + 1}" data-product-id="${product.id}">
      <div class="card-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.style.display='none'; this.parentElement.querySelector('.fallback-icon').style.display='flex';">
        <div class="fallback-icon" style="display:none;width:100%;height:100%;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:linear-gradient(135deg, ${product.color}22, ${product.color}08);">
          <span style="font-size:3rem;">${product.category === 'eBook' ? '📖' : product.category === 'Music' ? '🎵' : product.category === 'Photography' ? '📸' : '🎬'}</span>
          <span style="font-size:0.75rem;color:var(--color-text-muted);font-weight:600;text-transform:uppercase;letter-spacing:0.1em;">${product.category}</span>
        </div>
        ${product.badge ? `<span class="card-badge ${product.badge}">${product.badge}</span>` : ''}
        <button class="wishlist-btn" onclick="event.stopPropagation(); this.classList.toggle('active');">${Icons.heart}</button>
      </div>
      <div class="card-body">
        <div class="card-category">${product.category}</div>
        <h4 class="card-title">${product.name}</h4>
        <p class="card-desc">${product.description}</p>
        <div style="display:flex;align-items:center;gap:var(--space-2);margin-bottom:var(--space-3);">
          <div class="star-rating" style="pointer-events:none;">
            ${Array(5).fill('').map((_, i) => `<span class="star ${i < Math.floor(product.rating) ? 'filled' : ''}">${Icons.star}</span>`).join('')}
          </div>
          <span style="font-size:var(--text-xs);color:var(--color-text-muted);">(${product.reviews})</span>
        </div>
        <div class="card-footer">
          <div class="card-price">
            ${formatINR(product.price)}
            ${product.originalPrice ? `<span class="original">${formatINR(product.originalPrice)}</span>` : ''}
          </div>
          <button class="add-to-cart ripple-effect" onclick="event.stopPropagation(); cart.addItem('${product.id}')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');

  initScrollReveal();
}

function initProductFilter() {
  const filterBtns = document.querySelectorAll('[data-filter]');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts('products-grid', btn.dataset.filter);
    });
  });
}

// ========== Initialize Store ==========
let cart;

document.addEventListener('DOMContentLoaded', () => {
  cart = new CartSystem();
  cart.init();

  if (document.getElementById('products-grid')) {
    renderProducts('products-grid');
    initProductFilter();
  }

  if (document.getElementById('featured-products')) {
    renderFeaturedProducts();
  }
});

function renderFeaturedProducts() {
  const container = document.getElementById('featured-products');
  if (!container) return;

  const featured = PRODUCTS.filter(p => p.badge === 'hot' || p.rating >= 4.8).slice(0, 4);
  container.innerHTML = featured.map((product, index) => `
    <div class="product-card tilt-card reveal delay-${index + 1}" data-product-id="${product.id}">
      <div class="card-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy" onerror="this.style.display='none'; this.parentElement.querySelector('.fb').style.display='flex';">
        <div class="fb" style="display:none;width:100%;height:100%;align-items:center;justify-content:center;flex-direction:column;gap:8px;background:linear-gradient(135deg, ${product.color}22, ${product.color}08);">
          <span style="font-size:3rem;">${product.category === 'eBook' ? '📖' : product.category === 'Music' ? '🎵' : product.category === 'Photography' ? '📸' : '🎬'}</span>
        </div>
        ${product.badge ? `<span class="card-badge ${product.badge}">${product.badge}</span>` : ''}
      </div>
      <div class="card-body">
        <div class="card-category">${product.category}</div>
        <h4 class="card-title">${product.name}</h4>
        <div class="card-footer">
          <div class="card-price">${formatINR(product.price)}</div>
          <button class="add-to-cart ripple-effect" onclick="event.stopPropagation(); cart.addItem('${product.id}')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

window.PRODUCTS = PRODUCTS;
window.renderProducts = renderProducts;
window.formatINR = formatINR;

function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal:not(.revealed), .reveal-left:not(.revealed), .reveal-right:not(.revealed), .reveal-scale:not(.revealed), .stagger-list:not(.revealed)');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  revealElements.forEach(el => observer.observe(el));
}

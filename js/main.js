// ==========================================
// GLOBAL CONFIGURATION & UTILITIES
// ==========================================
const CONFIG = {
animationDuration: 300,
scrollOffset: 80,
mobileBreakpoint: 768
};
// Utility Functions
const utils = {
// Debounce function for performance
debounce: (func, wait) => {
let timeout;
return function executedFunction(...args) {
const later = () => {
clearTimeout(timeout);
func(...args);
};
clearTimeout(timeout);
timeout = setTimeout(later, wait);
};
},
// Throttle function for scroll events
throttle: (func, limit) => {
    let inThrottle;
    return function(...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
},

// Smooth scroll to element
scrollTo: (target, offset = CONFIG.scrollOffset) => {
    const element = typeof target === 'string' ? document.querySelector(target) : target;
    if (element) {
        const top = element.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({ top, behavior: 'smooth' });
    }
},

// Get URL parameters
getUrlParam: (param) => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
},

// Format text (capitalize first letter)
capitalize: (str) => str.charAt(0).toUpperCase() + str.slice(1),

// Check if element is in viewport
isInViewport: (element) => {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
}
};
// ==========================================
// NAVIGATION MODULE
// ==========================================
const Navigation = {
init() {
this.navbar = document.getElementById('navbar');
this.mobileToggle = document.getElementById('mobileToggle');
this.navMenu = document.getElementById('navMenu');
this.dropdowns = document.querySelectorAll('.dropdown');
    this.bindEvents();
    this.handleScroll();
},

bindEvents() {
    // Mobile menu toggle
    if (this.mobileToggle) {
        this.mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggleMobileMenu();
        });
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (this.navMenu && this.navMenu.classList.contains('active')) {
            if (!this.navMenu.contains(e.target) && !this.mobileToggle.contains(e.target)) {
                this.closeMobileMenu();
            }
        }
    });

    // Handle dropdowns on mobile
    this.dropdowns.forEach(dropdown => {
        const link = dropdown.querySelector('a');
        if (link) {
            link.addEventListener('click', (e) => {
                if (window.innerWidth <= CONFIG.mobileBreakpoint) {
                    e.preventDefault();
                    dropdown.classList.toggle('active');
                }
            });
        }
    });

    // Scroll handler for sticky navbar
    window.addEventListener('scroll', utils.throttle(() => this.handleScroll(), 100));
},

toggleMobileMenu() {
    this.navMenu.classList.toggle('active');
    const icon = this.mobileToggle.querySelector('i');
    if (icon) {
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
    }
},

closeMobileMenu() {
    this.navMenu.classList.remove('active');
    const icon = this.mobileToggle.querySelector('i');
    if (icon) {
        icon.classList.remove('fa-times');
        icon.classList.add('fa-bars');
    }
},

handleScroll() {
    if (window.scrollY > 50) {
        this.navbar.classList.add('scrolled');
    } else {
        this.navbar.classList.remove('scrolled');
    }
}

};
// ==========================================
// HERO SECTION ANIMATIONS
// ==========================================
const HeroAnimations = {
init() {
this.hero = document.querySelector('.hero');
this.heroContent = document.querySelector('.hero-content');
this.heroFeatures = document.querySelector('.hero-features');
    if (this.hero) {
        this.animateOnLoad();
        this.bindParallax();
    }
},

animateOnLoad() {
    // Staggered animation for hero elements
    const elements = this.heroContent.querySelectorAll('.hero-badge, .hero-title, .hero-description, .hero-buttons, .hero-stats');
    elements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        setTimeout(() => {
            el.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, 200 * (index + 1));
    });

    // Animate feature cards
    if (this.heroFeatures) {
        const cards = this.heroFeatures.querySelectorAll('.feature-card');
        cards.forEach((card, index) => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            setTimeout(() => {
                card.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 1000 + (150 * index));
        });
    }
},

bindParallax() {
    // Subtle parallax effect on scroll
    window.addEventListener('scroll', utils.throttle(() => {
        if (window.scrollY < window.innerHeight) {
            const scrolled = window.pageYOffset;
            const parallax = scrolled * 0.5;
            const heroBg = this.hero.querySelector('.hero-bg img');
            if (heroBg) {
                heroBg.style.transform = `translateY(${parallax}px) scale(1.1)`;
            }
        }
    }, 50));
}
};
// ==========================================
// PRODUCTS MODULE
// ==========================================
const ProductsModule = {
init() {
this.grid = document.getElementById('productsGrid');
this.modal = document.getElementById('productModal');
this.modalBody = document.getElementById('modalBody');
    if (this.grid) {
        this.setupEventListeners();
    }
},

setupEventListeners() {
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modal) {
            this.closeModal();
        }
    });

    // Close modal when clicking outside
    if (this.modal) {
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
    }
},

openModal(productId, category) {
    if (!this.modal || !this.modalBody) return;
    
    // Find product in database
    let product = null;
    if (typeof productDatabase !== 'undefined') {
        const categoryData = productDatabase[category];
        if (categoryData) {
            product = categoryData.find(p => p.id == productId);
        }
    }

    if (!product) {
        console.error('Product not found:', productId, category);
        return;
    }

    // Build modal content
    const cropsHtml = (product.crops || []).map(c => 
        `<span class="crop-tag">${utils.capitalize(c)}</span>`
    ).join('');

    const pestsHtml = (product.pests || []).map(p => 
        `<span class="pest-tag">${p}</span>`
    ).join('');

    const packSize = Array.isArray(product.packSize) ? product.packSize.join(', ') : product.packSize;
    const formulation = Array.isArray(product.formulation) ? product.formulation.join(', ') : product.formulation;

    this.modalBody.innerHTML = `
        <div class="modal-header">
            <span class="modal-badge">${product.badge || 'Product'}</span>
            <h2 class="modal-title">${product.name}</h2>
            <p class="modal-technical">${product.technical}</p>
        </div>
        
        <div class="modal-grid">
            <div class="modal-image-section">
                <img src="${product.image}" alt="${product.name}" class="modal-image" 
                     onerror="this.src='https://via.placeholder.com/400x300?text=${encodeURIComponent(product.name)}'">
            </div>
            
            <div class="modal-info-section">
                <div class="info-block">
                    <h4><i class="fas fa-info-circle"></i> Product Details</h4>
                    <p><strong>Category:</strong> ${utils.capitalize(product.category)}</p>
                    <p><strong>Formulation:</strong> ${formulation}</p>
                    <p><strong>Pack Size:</strong> ${packSize}</p>
                    <p><strong>Price:</strong> <span class="price-tag">${product.price}</span></p>
                </div>
                
                <div class="info-block">
                    <h4><i class="fas fa-leaf"></i> Target Crops</h4>
                    <div class="tags-container">${cropsHtml || 'All Crops'}</div>
                </div>
                
                <div class="info-block">
                    <h4><i class="fas fa-bug"></i> Controls</h4>
                    <div class="tags-container">${pestsHtml || 'Various Pests'}</div>
                </div>
            </div>
        </div>
        
        <div class="modal-description">
            <h4><i class="fas fa-flask"></i> Description</h4>
            <p>${product.description}</p>
        </div>
        
        <div class="modal-application">
            <h4><i class="fas fa-syringe"></i> Application & Dosage</h4>
            <div class="application-grid">
                <div class="app-item">
                    <i class="fas fa-tint"></i>
                    <span><strong>Application:</strong> ${product.application}</span>
                </div>
                <div class="app-item">
                    <i class="fas fa-balance-scale"></i>
                    <span><strong>Dosage:</strong> ${product.dosage}</span>
                </div>
            </div>
        </div>
        
        <div class="modal-safety">
            <h4><i class="fas fa-exclamation-triangle"></i> Safety Instructions</h4>
            <div class="safety-alert">
                <i class="fas fa-shield-alt"></i>
                <p>${product.safety}</p>
            </div>
        </div>
        
        <div class="modal-actions">
            <a href="dealers.html" class="btn btn-primary">
                <i class="fas fa-map-marker-alt"></i> Find Dealer
            </a>
            <a href="contact.html?subject=product&product=${product.name.toLowerCase()}" class="btn btn-outline">
                <i class="fas fa-envelope"></i> Enquire Now
            </a>
        </div>
    `;

    this.modal.classList.add('active');
    document.body.style.overflow = 'hidden';
},

closeModal() {
    if (this.modal) {
        this.modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
}
};
// ==========================================
// SCROLL ANIMATIONS (Intersection Observer)
// ==========================================
const ScrollAnimations = {
init() {
this.observerOptions = {
root: null,
rootMargin: '0px',
threshold: 0.1
};
    this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                this.observer.unobserve(entry.target);
            }
        });
    }, this.observerOptions);

    this.observeElements();
},

observeElements() {
    // Elements to animate on scroll
    const selectors = [
        '.agriculture-card',
        '.crop-card-large',
        '.stat-card',
        '.mv-card',
        '.about-feature',
        '.product-card'
    ];

    selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => {
            el.classList.add('animate-on-scroll');
            this.observer.observe(el);
        });
    });
}
};
// ==========================================
// CONTACT FORM HANDLER
// ==========================================
const ContactForm = {
init() {
this.form = document.getElementById('contactForm');
this.subjectSelect = document.getElementById('subjectSelect');
this.productGroup = document.getElementById('productSelectGroup');
    if (this.form) {
        this.bindEvents();
        this.checkUrlParams();
    }
},

bindEvents() {
    // Subject change handler
    if (this.subjectSelect) {
        this.subjectSelect.addEventListener('change', () => {
            if (this.productGroup) {
                this.productGroup.style.display = 
                    this.subjectSelect.value === 'product' ? 'block' : 'none';
            }
        });
    }

    // Form submission
    this.form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSubmit();
    });
},

checkUrlParams() {
    // Check for subject in URL
    const subject = utils.getUrlParam('subject');
    if (subject && this.subjectSelect) {
        this.subjectSelect.value = subject;
        // Trigger change event
        this.subjectSelect.dispatchEvent(new Event('change'));
    }

    // Check for product in URL
    const product = utils.getUrlParam('product');
    if (product) {
        const productSelect = this.form.querySelector('select[name="product"]');
        if (productSelect) {
            // Try to match product
            const options = Array.from(productSelect.options);
            const match = options.find(opt => 
                opt.value.toLowerCase() === product.toLowerCase() ||
                opt.text.toLowerCase().includes(product.toLowerCase())
            );
            if (match) {
                productSelect.value = match.value;
            }
        }
    }
},

handleSubmit() {
    // Get form data
    const formData = new FormData(this.form);
    const data = Object.fromEntries(formData.entries());
    
    // Simple validation
    const required = ['firstName', 'lastName', 'email', 'subject', 'message'];
    const missing = required.filter(field => !data[field]);
    
    if (missing.length > 0) {
        alert(`Please fill in all required fields: ${missing.join(', ')}`);
        return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
        alert('Please enter a valid email address');
        return;
    }

    // Simulate form submission
    const submitBtn = this.form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
        alert('Thank you for your message! We will get back to you within 24 hours.');
        this.form.reset();
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        
        // Hide product select if visible
        if (this.productGroup) {
            this.productGroup.style.display = 'none';
        }
    }, 1500);
}
};
// ==========================================
// SMOOTH SCROLL LINKS
// ==========================================
const SmoothScroll = {
init() {
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
anchor.addEventListener('click', (e) => {
const targetId = anchor.getAttribute('href');
if (targetId === '#') return;
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                e.preventDefault();
                utils.scrollTo(targetElement);
            }
        });
    });
}
};
// ==========================================
// STATS COUNTER ANIMATION
// ==========================================
const StatsCounter = {
init() {
this.stats = document.querySelectorAll('.stat-number[data-count]');
if (this.stats.length === 0) return;
    this.observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                this.animateCounter(entry.target);
                this.observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    this.stats.forEach(stat => this.observer.observe(stat));
},

animateCounter(element) {
    const target = parseInt(element.getAttribute('data-count'));
    const duration = 2000;
    const step = target / (duration / 16);
    let current = 0;

    const timer = setInterval(() => {
        current += step;
        if (current >= target) {
            element.textContent = target + (element.textContent.includes('+') ? '+' : '');
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current) + (element.textContent.includes('+') ? '+' : '');
        }
    }, 16);
}
};
// ==========================================
// PRODUCT DETAIL PAGE
// ==========================================
const ProductDetail = {
init() {
// Only run on product-detail.html
if (!document.querySelector('.product-detail')) return;
    this.loadProductData();
    this.setupTabs();
},

loadProductData() {
    const productId = utils.getUrlParam('id');
    const category = utils.getUrlParam('category') || 'insecticides';
    
    if (!productId || typeof productDatabase === 'undefined') return;

    const products = productDatabase[category] || [];
    const product = products.find(p => p.id == productId);
    
    if (!product) return;

    // Update page content
    this.updateElement('detailName', product.name);
    this.updateElement('detailCategory', utils.capitalize(category));
    this.updateElement('breadcrumbProduct', product.name);
    this.updateElement('breadcrumbCategory', utils.capitalize(category));
    this.updateElement('detailDescription', product.description);
    this.updateElement('detailIngredient', product.technical);
    this.updateElement('detailFormulation', Array.isArray(product.formulation) ? product.formulation.join(', ') : product.formulation);
    this.updateElement('detailCrops', (product.crops || []).join(', '));
    this.updateElement('detailPack', Array.isArray(product.packSize) ? product.packSize.join(', ') : product.packSize);
    this.updateElement('detailPests', (product.pests || []).join(', '));
    
    const mainImage = document.getElementById('mainImage');
    if (mainImage) {
        mainImage.src = product.image;
        mainImage.alt = product.name;
    }

    // Update badge
    const badge = document.getElementById('productBadge');
    if (badge) badge.textContent = product.badge || 'Product';
},

updateElement(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
},

setupTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabPanels = document.querySelectorAll('.tab-panel');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            
            tabBtns.forEach(b => b.classList.remove('active'));
            tabPanels.forEach(p => p.classList.remove('active'));
            
            btn.classList.add('active');
            const panel = document.getElementById(tabId);
            if (panel) panel.classList.add('active');
        });
    });
}
};
// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
console.log('🌱 Altiga Agri Solutions - Website Loaded');
// Initialize all modules
Navigation.init();
HeroAnimations.init();
ProductsModule.init();
ScrollAnimations.init();
ContactForm.init();
SmoothScroll.init();
StatsCounter.init();
ProductDetail.init();

// Add loaded class to body for CSS transitions
document.body.classList.add('loaded');
});


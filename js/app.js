import { UI } from './ui.js';
import { Auth } from './auth.js';
import { Cart } from './cart.js';

const myCart = new Cart();
let globalProducts = [];

document.addEventListener('DOMContentLoaded', async () => {
    
    // جلب البيانات
    const fetchProducts = async () => {
        try {
            const response = await fetch('./js/data.json');
            if (!response.ok) throw new Error("API Error");
            globalProducts = await response.json();
        } catch (error) {
            UI.showToast("Failed to load products. Check console.", "error");
            console.error("Fetch Error:", error);
        }
    };

    // تشغيل التطبيق والتوجيه
    const initApp = async () => {
        const user = Auth.getCurrentUser();
        if (user) {
            UI.updateNavbar(user);
            UI.switchView('home-view');
            
            if(globalProducts.length === 0) await fetchProducts();
            renderProducts(globalProducts); 
        } else {
            UI.updateNavbar(null);
            UI.switchView('login-view');
        }
    };
    initApp();

    // ==========================================
    // تفعيل روابط التنقل (الـ Navbar Pages)
    // ==========================================
    document.getElementById('nav-home').addEventListener('click', (e) => { 
        e.preventDefault(); 
        UI.switchView('home-view'); 
        renderProducts(globalProducts); 
    });
    
    document.getElementById('nav-contact').addEventListener('click', (e) => { 
        e.preventDefault(); 
        UI.switchView('contact-view'); 
    });
    
    document.getElementById('nav-cart').addEventListener('click', (e) => { 
        e.preventDefault(); 
        UI.switchView('cart-view'); 
        renderCart(); 
    });
    
    document.getElementById('nav-logout').addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
        myCart.clearCart();
        initApp();
    });

    // روابط التنقل للتسجيل والدخول
    document.getElementById('go-to-register').addEventListener('click', (e) => { e.preventDefault(); UI.switchView('register-view'); });
    document.getElementById('go-to-login').addEventListener('click', (e) => { e.preventDefault(); UI.switchView('login-view'); });

    // ==========================================
    // النماذج (Forms)
    // ==========================================
    document.getElementById('register-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const pass = document.getElementById('reg-password').value;
        const conf = document.getElementById('reg-confirm').value;
        
        if(Auth.register(name, email, pass, conf)) {
            e.target.reset();
            UI.switchView('login-view');
        }
    });

    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;
        
        if (Auth.login(email, pass)) {
            e.target.reset();
            initApp();
        }
    });

    document.getElementById('contact-form-element').addEventListener('submit', (e) => {
        e.preventDefault();
        UI.showToast("Message sent successfully! We will get back to you soon.");
        e.target.reset();
    });

    // ==========================================
    // السلايدر
    // ==========================================
    const sliderImages = [
        "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=80",
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80",
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&q=80"
    ];
    let currentSlide = 0;
    const sliderImgElement = document.getElementById('main-slider');

    const updateSlider = () => { 
        sliderImgElement.style.opacity = 0;
        setTimeout(() => {
            sliderImgElement.src = sliderImages[currentSlide]; 
            sliderImgElement.style.opacity = 1;
        }, 300);
    };
    
    document.getElementById('next-slide').addEventListener('click', () => { currentSlide = (currentSlide + 1) % sliderImages.length; updateSlider(); });
    document.getElementById('prev-slide').addEventListener('click', () => { currentSlide = (currentSlide - 1 + sliderImages.length) % sliderImages.length; updateSlider(); });
    setInterval(() => { currentSlide = (currentSlide + 1) % sliderImages.length; updateSlider(); }, 6000);

    // ==========================================
    // المنتجات والتفاصيل
    // ==========================================
    const getStarsHTML = (rating) => {
        let stars = '';
        for(let i = 1; i <= 5; i++) stars += `<i class="${i <= Math.round(rating) ? 'fas' : 'far'} fa-star"></i>`;
        return `<div class="rating-stars">${stars} <span>(${rating})</span></div>`;
    };

    const renderProducts = (items) => {
        const container = document.getElementById('products-container');
        container.innerHTML = "";
        
        items.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card';
            const badgeHTML = product.badge ? `<div class="card-badge ${product.badge.toLowerCase()}">${product.badge}</div>` : '';
            
            card.innerHTML = `
                ${badgeHTML}
                <img src="${product.image}" alt="${product.name}" class="product-image-trigger" data-id="${product.id}">
                <div class="product-info">
                    <h3>${product.name}</h3>
                    ${getStarsHTML(product.rating || 0)}
                    <p class="product-price">$${product.price}</p>
                    <button class="btn btn-primary btn-block add-to-cart-btn" data-id="${product.id}"><i class="fas fa-cart-plus"></i> Add to Cart</button>
                </div>
            `;
            container.appendChild(card);
        });

        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(e.currentTarget.getAttribute('data-id'));
                myCart.addItem(globalProducts.find(p => p.id === id));
            });
        });

        document.querySelectorAll('.product-image-trigger').forEach(img => {
            img.addEventListener('click', (e) => {
                showProductDetails(parseInt(e.currentTarget.getAttribute('data-id')));
            });
        });
    };

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            e.currentTarget.classList.add('active'); 
            const category = e.currentTarget.getAttribute('data-filter');
            if(category === 'all') renderProducts(globalProducts);
            else renderProducts(globalProducts.filter(p => p.category === category));
        });
    });

    document.getElementById('sort-select').addEventListener('change', (e) => {
        let sortedProducts = [...globalProducts]; 
        if (e.target.value === 'price-low') sortedProducts.sort((a, b) => a.price - b.price);
        else if (e.target.value === 'price-high') sortedProducts.sort((a, b) => b.price - a.price);
        renderProducts(sortedProducts); 
    });

    const showProductDetails = (id) => {
        const product = globalProducts.find(p => p.id === id);
        const container = document.getElementById('details-container');
        const badgeHTML = product.badge ? `<span class="badge" style="font-size: 1rem; padding: 5px 15px;">${product.badge}</span>` : '';

        container.innerHTML = `
            <img src="${product.image}" alt="${product.name}" class="details-img">
            <div class="details-info">
                <h2>${product.name} ${badgeHTML}</h2>
                ${getStarsHTML(product.rating || 0)}
                <p class="price" style="margin-top: 20px;">$${product.price}</p>
                <p style="text-transform: uppercase; color: var(--secondary-color); font-weight: bold; letter-spacing: 1px; margin-bottom: 15px;">Category: ${product.category}</p>
                <p class="mt-2">Experience premium quality with our top-tier products. Crafted with precision for ultimate satisfaction and durability.</p>
                <button class="btn btn-primary mt-2 add-to-cart-btn-detail" style="padding: 18px 40px; font-size: 1.2rem; margin-top: 30px;"><i class="fas fa-shopping-bag"></i> Add to Cart Now</button>
            </div>
        `;
        UI.switchView('product-details-view');
        document.querySelector('.add-to-cart-btn-detail').addEventListener('click', () => { myCart.addItem(product); });
    };

    document.getElementById('back-to-home').addEventListener('click', () => { UI.switchView('home-view'); });

    // ==========================================
    // إدارة السلة
    // ==========================================
    const renderCart = () => {
        const container = document.getElementById('cart-container');
        container.innerHTML = "";
        
        if (myCart.getItems().length === 0) {
            container.innerHTML = "<div style='text-align:center; padding: 80px;'><i class='fas fa-shopping-cart' style='font-size: 5rem; color: #cbd5e1; margin-bottom: 20px;'></i><p style='font-size: 1.3rem; color: #64748b; font-weight: 600;'>Your cart is currently empty.</p></div>";
            document.getElementById('cart-total').innerText = "0.00";
            return;
        }

        myCart.getItems().forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'cart-item';
            itemDiv.innerHTML = `
                <div style="display: flex; align-items: center; gap: 20px;">
                    <img src="${item.image}" alt="${item.name}">
                    <div>
                        <h4 style="font-size: 1.2rem; color: var(--primary-color);">${item.name}</h4>
                        <p style="color: var(--success); font-weight:800; font-size: 1.2rem; margin-top: 8px;">$${item.price}</p>
                    </div>
                </div>
                <div class="qty-controls">
                    <button class="qty-btn dec-btn" data-id="${item.id}"><i class="fas fa-minus"></i></button>
                    <span style="font-weight: 800; font-size: 1.1rem; width: 30px; text-align: center;">${item.qty}</span>
                    <button class="qty-btn inc-btn" data-id="${item.id}"><i class="fas fa-plus"></i></button>
                </div>
            `;
            container.appendChild(itemDiv);
        });

        document.getElementById('cart-total').innerText = myCart.getTotal();

        document.querySelectorAll('.inc-btn').forEach(btn => {
            btn.addEventListener('click', (e) => { myCart.updateQuantity(parseInt(e.currentTarget.getAttribute('data-id')), 1); renderCart(); });
        });
        document.querySelectorAll('.dec-btn').forEach(btn => {
            btn.addEventListener('click', (e) => { myCart.updateQuantity(parseInt(e.currentTarget.getAttribute('data-id')), -1); renderCart(); });
        });
    };

    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (myCart.getItems().length === 0) { UI.showToast("Cannot checkout an empty cart!", "error"); return; }
        myCart.clearCart();
        UI.switchView('order-success-view');
    });

    document.getElementById('continue-shopping').addEventListener('click', () => { UI.switchView('home-view'); });
});
/**
 * Brightsky Printhouse - Enhanced Admin Panel JavaScript
 * Handles authentication, CRUD operations, and Cloudinary integration with interactive animations
 */

// Cloudinary Widget Configuration
const cloudinaryConfig = {
    cloudName: 'dix8wzhdq',
    uploadPreset: 'brightsky_products',
    sources: ['local', 'url', 'camera', 'google_drive', 'dropbox'],
    multiple: false,
    maxFiles: 1,
    maxFileSize: 10000000,
    clientAllowedFormats: ['jpg', 'jpeg', 'png', 'gif', 'webp'],
    showAdvancedOptions: false,
    showCompletedButton: true,
    theme: 'minimal'
};

// Global variables for delete confirmation
let deleteTarget = { type: '', id: '', element: null };
let cloudinaryWidget = null;

// Initialize Admin Panel
document.addEventListener('DOMContentLoaded', function() {
    initAuthentication();
    initNavigation();
    initModals();
    initForms();
    initCloudinaryUpload();
    checkAuthState();
    initInteractiveElements();
});

// Authentication Functions
function initAuthentication() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();

            // Add loading state
            const submitBtn = loginForm.querySelector('.btn-login');
            const originalText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying...';
            submitBtn.disabled = true;

            const password = document.getElementById('admin-password').value;

            // Simulate authentication check with slight delay for effect
            setTimeout(() => {
                if (password === CONFIG.adminPassword) {
                    sessionStorage.setItem(CONFIG.storageKeys.adminAuth, 'true');

                    // Success animation
                    submitBtn.innerHTML = '<i class="fas fa-check"></i> Success!';
                    submitBtn.style.background = 'var(--kenyan-green)';

                    setTimeout(() => {
                        showDashboard();
                        showToast('Welcome to Admin Panel!');
                    }, 500);
                } else {
                    // Error animation
                    submitBtn.innerHTML = '<i class="fas fa-times"></i> Try Again';
                    submitBtn.style.background = 'var(--kenyan-red)';

                    const errorDiv = document.getElementById('login-error');
                    errorDiv.style.display = 'flex';

                    // Shake animation on password field
                    const passwordField = document.getElementById('admin-password');
                    passwordField.style.animation = 'shake 0.5s ease';
                    setTimeout(() => {
                        passwordField.style.animation = '';
                        passwordField.value = '';
                        submitBtn.innerHTML = originalText;
                        submitBtn.disabled = false;
                        submitBtn.style.background = '';
                    }, 1000);
                }
            }, 800);
        });
    }

    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            // Add loading state
            this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging out...';
            this.disabled = true;

            setTimeout(() => {
                sessionStorage.removeItem(CONFIG.storageKeys.adminAuth);
                hideDashboard();
                showToast('Logged out successfully');
                this.innerHTML = '<i class="fas fa-sign-out-alt"></i> Logout';
                this.disabled = false;
            }, 500);
        });
    }
}

function checkAuthState() {
    if (sessionStorage.getItem(CONFIG.storageKeys.adminAuth) === 'true') {
        showDashboard();
    }
}

function showDashboard() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-navbar').style.display = 'block';
    document.getElementById('admin-main').style.display = 'block';

    // Staggered animation for dashboard elements
    animateDashboardEntrance();
    loadDashboardData();
    loadProducts();
    loadPortfolio();
    loadServices();
}

function hideDashboard() {
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('admin-navbar').style.display = 'none';
    document.getElementById('admin-main').style.display = 'none';
    document.getElementById('admin-password').value = '';
}

function animateDashboardEntrance() {
    const elements = document.querySelectorAll('.admin-stat-card, .admin-panel, .action-btn');
    elements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

        setTimeout(() => {
            el.style.opacity = '1';
            el.style.transform = 'translateY(0)';
        }, index * 80);
    });
}

// Navigation Functions
function initNavigation() {
    const navTabs = document.querySelectorAll('.nav-tab');

    navTabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
            e.preventDefault();

            // Remove active class from all tabs
            navTabs.forEach(t => t.classList.remove('active'));

            // Add active class to clicked tab with animation
            this.classList.add('active');
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'scale(1)';
            }, 150);

            const tabName = this.dataset.tab;
            switchTab(tabName);
        });
    });
}

function switchTab(tabName) {
    // Hide all tab contents with fade out
    document.querySelectorAll('.tab-content').forEach(content => {
        content.style.opacity = '0';
        content.style.transform = 'translateX(20px)';
        content.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
    });

    // Show target tab after animation
    setTimeout(() => {
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });

        const targetTab = document.getElementById('tab-' + tabName);
        if (targetTab) {
            targetTab.classList.add('active');
            targetTab.style.opacity = '1';
            targetTab.style.transform = 'translateX(0)';
        }

        // Load tab data
        if (tabName === 'products') {
            loadProducts();
        } else if (tabName === 'portfolio') {
            loadPortfolio();
        } else if (tabName === 'services') {
            loadServices();
        } else if (tabName === 'dashboard') {
            loadDashboardData();
        }
    }, 150);
}

// Make switchTab globally accessible
window.switchTab = switchTab;

// Dashboard Data Loading with animation
function loadDashboardData() {
    const products = dataManager.getProducts();
    const portfolio = dataManager.getPortfolio();

    // Animate number counting
    animateValue('total-products', 0, products.length, 500);
    animateValue('total-portfolio', 0, portfolio.length, 500);

    document.getElementById('total-services').textContent = '8';

    const today = new Date();
    document.getElementById('current-date').textContent = today.toLocaleDateString('en-KE', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function animateValue(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const startTime = performance.now();
    const isDecimal = Number.isInteger(start) && Number.isInteger(end);

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(start + (end - start) * easeOut);

        element.textContent = current;

        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }

    requestAnimationFrame(update);
}

function refreshDashboard() {
    // Add refresh animation
    const refreshBtn = document.querySelector('.btn-refresh');
    if (refreshBtn) {
        refreshBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Refreshing...';
    }

    loadDashboardData();
    loadProducts();
    loadPortfolio();

    setTimeout(() => {
        if (refreshBtn) {
            refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Refresh Data';
        }
        showToast('Dashboard refreshed!');
    }, 800);
}

window.refreshDashboard = refreshDashboard;

// Products Management with enhanced animations
function loadProducts() {
    const products = dataManager.getProducts();
    const grid = document.getElementById('products-grid');

    if (!grid) return;

    if (products.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-box-open"></i>
                <h3>No Products Yet</h3>
                <p>Add your first product to get started</p>
                <button class="btn-primary" onclick="openProductModal()">
                    <i class="fas fa-plus"></i> Add Product
                </button>
            </div>
        `;
        return;
    }

    grid.innerHTML = products.map((product, index) => `
        <div class="item-card" data-id="${product.id}" style="opacity: 0; transform: translateY(20px); transition: opacity 0.4s ease, transform 0.4s ease;">
            <div class="item-image">
                <img src="${product.imageUrl}" alt="${product.title}" onerror="this.src='https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=300&fit=crop'">
                <span class="item-category">${product.category}</span>
            </div>
            <div class="item-content">
                <h4 class="item-title">${product.title}</h4>
                <p class="item-price">${product.price}</p>
                <p class="item-description">${product.description.substring(0, 80)}...</p>
                <div class="item-actions">
                    <button class="btn-edit" onclick="editProduct('${product.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete-item" onclick="confirmDelete('product', '${product.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Staggered animation for cards
    setTimeout(() => {
        const cards = grid.querySelectorAll('.item-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }, 50);
}

function openProductModal(productId = null) {
    const modal = document.getElementById('product-modal');
    const form = document.getElementById('product-form');
    const title = document.getElementById('product-modal-title');

    if (!modal || !form) return;

    form.reset();
    document.getElementById('product-id').value = '';
    document.getElementById('product-image-url').value = '';

    const preview = document.getElementById('product-image-preview');
    const placeholder = document.getElementById('product-upload-placeholder');
    if (preview) {
        preview.style.display = 'none';
        preview.src = '';
    }
    if (placeholder) placeholder.style.display = 'flex';

    if (productId) {
        const product = dataManager.getProducts().find(p => p.id === productId);
        if (product) {
            title.textContent = 'Edit Product';
            document.getElementById('product-id').value = product.id;
            document.getElementById('product-name').value = product.title || '';
            document.getElementById('product-price').value = product.price ? product.price.replace(/[^\d.]/g, '') : '';
            document.getElementById('product-category').value = product.category || '';
            document.getElementById('product-description').value = product.description || '';
            document.getElementById('product-image-url').value = product.imageUrl || '';

            if (product.imageUrl) {
                if (preview) {
                    preview.src = product.imageUrl;
                    preview.style.display = 'block';
                }
                if (placeholder) placeholder.style.display = 'none';
            }
        }
    } else {
        title.textContent = 'Add New Product';
    }

    modal.classList.add('active');
}

function closeProductModal() {
    const modal = document.getElementById('product-modal');
    if (modal) modal.classList.remove('active');
}

window.openProductModal = openProductModal;
window.closeProductModal = closeProductModal;

function editProduct(id) {
    openProductModal(id);
}

window.editProduct = editProduct;

function saveProduct(e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('.btn-save');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    const priceInput = document.getElementById('product-price').value;
    const price = priceInput ? 'KSh ' + parseFloat(priceInput).toLocaleString() : 'KSh 0';

    setTimeout(() => {
        const productData = {
            id: document.getElementById('product-id').value || generateId(),
            title: document.getElementById('product-name').value,
            price: price,
            category: document.getElementById('product-category').value,
            description: document.getElementById('product-description').value,
            imageUrl: document.getElementById('product-image-url').value || 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=400&h=300&fit=crop',
            updatedAt: new Date().toISOString()
        };

        if (document.getElementById('product-id').value) {
            dataManager.updateProduct(productData.id, productData);
            showToast('Product updated successfully!', 'success');
        } else {
            productData.createdAt = new Date().toISOString();
            dataManager.saveProduct(productData);
            showToast('Product added successfully!', 'success');
        }

        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        closeProductModal();
        loadProducts();
        loadDashboardData();
    }, 600);
}

// Portfolio Management with enhanced animations
function loadPortfolio() {
    const portfolio = dataManager.getPortfolio();
    const grid = document.getElementById('portfolio-grid');

    if (!grid) return;

    if (portfolio.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-images"></i>
                <h3>No Portfolio Items Yet</h3>
                <p>Add your first work sample to showcase your projects</p>
                <button class="btn-primary" onclick="openPortfolioModal()">
                    <i class="fas fa-plus"></i> Add Work
                </button>
            </div>
        `;
        return;
    }

    grid.innerHTML = portfolio.map((item, index) => `
        <div class="item-card" data-id="${item.id}" style="opacity: 0; transform: translateY(20px); transition: opacity 0.4s ease, transform 0.4s ease;">
            <div class="item-image">
                <img src="${item.imageUrl}" alt="${item.title}" onerror="this.src='https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=300&fit=crop'">
                <span class="item-category">${item.category}</span>
            </div>
            <div class="item-content">
                <h4 class="item-title">${item.title}</h4>
                <p class="item-description">${item.client ? 'Client: ' + item.client + '<br>' : ''}${item.description ? item.description.substring(0, 60) + '...' : 'No description'}</p>
                <div class="item-actions">
                    <button class="btn-edit" onclick="editPortfolio('${item.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-delete-item" onclick="confirmDelete('portfolio', '${item.id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Staggered animation for cards
    setTimeout(() => {
        const cards = grid.querySelectorAll('.item-card');
        cards.forEach((card, index) => {
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, index * 100);
        });
    }, 50);
}

function openPortfolioModal(itemId = null) {
    const modal = document.getElementById('portfolio-modal');
    const form = document.getElementById('portfolio-form');
    const title = document.getElementById('portfolio-modal-title');

    if (!modal || !form) return;

    form.reset();
    document.getElementById('portfolio-id').value = '';
    document.getElementById('portfolio-image-url').value = '';

    const preview = document.getElementById('portfolio-image-preview');
    const placeholder = document.getElementById('portfolio-upload-placeholder');
    if (preview) {
        preview.style.display = 'none';
        preview.src = '';
    }
    if (placeholder) placeholder.style.display = 'flex';

    if (itemId) {
        const item = dataManager.getPortfolio().find(i => i.id === itemId);
        if (item) {
            title.textContent = 'Edit Work Sample';
            document.getElementById('portfolio-id').value = item.id;
            document.getElementById('portfolio-title').value = item.title || '';
            document.getElementById('portfolio-client').value = item.client || '';
            document.getElementById('portfolio-description').value = item.description || '';
            document.getElementById('portfolio-category').value = item.category || 'other';
            document.getElementById('portfolio-image-url').value = item.imageUrl || '';

            if (item.imageUrl) {
                if (preview) {
                    preview.src = item.imageUrl;
                    preview.style.display = 'block';
                }
                if (placeholder) placeholder.style.display = 'none';
            }
        }
    } else {
        title.textContent = 'Add New Work';
    }

    modal.classList.add('active');
}

function closePortfolioModal() {
    const modal = document.getElementById('portfolio-modal');
    if (modal) modal.classList.remove('active');
}

window.openPortfolioModal = openPortfolioModal;
window.closePortfolioModal = closePortfolioModal;

function editPortfolio(id) {
    openPortfolioModal(id);
}

window.editPortfolio = editPortfolio;

function savePortfolio(e) {
    e.preventDefault();

    const submitBtn = e.target.querySelector('.btn-save');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';
    submitBtn.disabled = true;

    setTimeout(() => {
        const portfolioData = {
            id: document.getElementById('portfolio-id').value || generateId(),
            title: document.getElementById('portfolio-title').value,
            client: document.getElementById('portfolio-client').value,
            description: document.getElementById('portfolio-description').value,
            category: document.getElementById('portfolio-category').value,
            imageUrl: document.getElementById('portfolio-image-url').value || 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=300&fit=crop',
            updatedAt: new Date().toISOString()
        };

        if (document.getElementById('portfolio-id').value) {
            dataManager.updatePortfolioItem(portfolioData.id, portfolioData);
            showToast('Work sample updated successfully!', 'success');
        } else {
            portfolioData.createdAt = new Date().toISOString();
            dataManager.savePortfolioItem(portfolioData);
            showToast('Work sample added successfully!', 'success');
        }

        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;

        closePortfolioModal();
        loadPortfolio();
        loadDashboardData();
    }, 600);
}

// Services Display
function loadServices() {
    const services = [
        { icon: 'fa-id-card', name: 'Business Cards', description: 'Professional cards with premium finishes', price: 'From KSh 500' },
        { icon: 'fa-scroll', name: 'Banners & Posters', description: 'Large format printing for indoor/outdoor', price: 'From KSh 2,000' },
        { icon: 'fa-tshirt', name: 'Custom Apparel', description: 'Branded t-shirts, uniforms, and more', price: 'From KSh 350' },
        { icon: 'fa-file-alt', name: 'Flyers & Brochures', description: 'Marketing materials for promotions', price: 'From KSh 2,500' },
        { icon: 'fa-sticky-note', name: 'Stationery', description: 'Letterheads, envelopes, and office supplies', price: 'From KSh 1,500' },
        { icon: 'fa-box', name: 'Packaging', description: 'Custom boxes and product packaging', price: 'Custom Quote' },
        { icon: 'fa-rings-wedding', name: 'Event Materials', description: 'Invitations, programs, and signage', price: 'From KSh 150' },
        { icon: 'fa-print', name: 'Large Format', description: 'Vinyls, canvases, and wall graphics', price: 'From KSh 3,000' }
    ];

    const list = document.getElementById('services-list');
    if (!list) return;

    list.innerHTML = services.map((service, index) => `
        <div class="service-admin-item" style="opacity: 0; transform: translateX(-20px); transition: opacity 0.4s ease, transform 0.4s ease;">
            <div class="service-admin-icon">
                <i class="fas ${service.icon}"></i>
            </div>
            <div class="service-admin-content">
                <h4>${service.name}</h4>
                <p>${service.description}</p>
            </div>
            <span class="service-admin-price">${service.price}</span>
        </div>
    `).join('');

    // Staggered animation
    setTimeout(() => {
        const items = list.querySelectorAll('.service-admin-item');
        items.forEach((item, index) => {
            setTimeout(() => {
                item.style.opacity = '1';
                item.style.transform = 'translateX(0)';
            }, index * 80);
        });
    }, 50);
}

// Delete Functions with confirmation animation
function confirmDelete(type, id) {
    deleteTarget = { type, id };
    const modal = document.getElementById('delete-modal');
    if (modal) modal.classList.add('active');

    // Add shaking animation to confirm button
    const confirmBtn = document.getElementById('confirm-delete-btn');
    if (confirmBtn) {
        confirmBtn.style.animation = 'none';
        setTimeout(() => {
            confirmBtn.style.animation = '';
        }, 10);
    }
}

function closeDeleteModal() {
    const modal = document.getElementById('delete-modal');
    if (modal) modal.classList.remove('active');
    deleteTarget = { type: '', id: '', element: null };
}

window.confirmDelete = confirmDelete;
window.closeDeleteModal = closeDeleteModal;

document.getElementById('confirm-delete-btn')?.addEventListener('click', function() {
    const originalText = this.innerHTML;
    this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
    this.disabled = true;

    setTimeout(() => {
        if (deleteTarget.type === 'product') {
            dataManager.deleteProduct(deleteTarget.id);
            loadProducts();
            showToast('Product deleted successfully!', 'success');
        } else if (deleteTarget.type === 'portfolio') {
            dataManager.deletePortfolioItem(deleteTarget.id);
            loadPortfolio();
            showToast('Portfolio item deleted successfully!', 'success');
        }
        closeDeleteModal();
        loadDashboardData();
        this.innerHTML = originalText;
        this.disabled = false;
    }, 500);
});

// Modal Functions with enhanced animations
function initModals() {
    // Close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) modal.classList.remove('active');
        });
    });

    // Close on backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    // Cancel buttons with ripple effect
    document.querySelectorAll('.btn-cancel').forEach(btn => {
        btn.addEventListener('click', function() {
            const modal = this.closest('.modal');
            if (modal) modal.classList.remove('active');
        });
    });

    // Escape key to close modals
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal.active').forEach(modal => {
                modal.classList.remove('active');
            });
        }
    });
}

// Cloudinary Upload Functions with progress feedback
function initCloudinaryUpload() {
    // Product image upload
    const productImageArea = document.getElementById('product-image-area');
    if (productImageArea) {
        productImageArea.addEventListener('click', function() {
            openCloudinaryWidget('product');
        });
    }

    // Portfolio image upload
    const portfolioImageArea = document.getElementById('portfolio-image-area');
    if (portfolioImageArea) {
        portfolioImageArea.addEventListener('click', function() {
            openCloudinaryWidget('portfolio');
        });
    }
}

function openCloudinaryWidget(target) {
    if (typeof cloudinary === 'undefined') {
        showToast('Cloudinary widget not loaded. Please try again.', 'error');
        return;
    }

    const widget = cloudinary.createUploadWidget({
        ...cloudinaryConfig,
        sources: ['local', 'camera', 'url'],
    }, function(error, result) {
        if (error) {
            console.error('Cloudinary error:', error);
            showToast('Upload failed. Please try again.', 'error');
            return;
        }

        if (!error && result && result.event === 'success') {
            const imageUrl = result.info.secure_url;

            if (target === 'product') {
                document.getElementById('product-image-url').value = imageUrl;
                const preview = document.getElementById('product-image-preview');
                const placeholder = document.getElementById('product-upload-placeholder');
                if (preview) {
                    preview.src = imageUrl;
                    preview.style.display = 'block';
                }
                if (placeholder) placeholder.style.display = 'none';
            } else if (target === 'portfolio') {
                document.getElementById('portfolio-image-url').value = imageUrl;
                const preview = document.getElementById('portfolio-image-preview');
                const placeholder = document.getElementById('portfolio-upload-placeholder');
                if (preview) {
                    preview.src = imageUrl;
                    preview.style.display = 'block';
                }
                if (placeholder) placeholder.style.display = 'none';
            }

            showToast('Image uploaded successfully!', 'success');
        }
    });

    widget.open();
}

// Form Initialization with focus effects
function initForms() {
    const productForm = document.getElementById('product-form');
    if (productForm) {
        productForm.addEventListener('submit', saveProduct);

        // Add focus effects to form groups
        const formGroups = productForm.querySelectorAll('.form-group');
        formGroups.forEach(group => {
            const inputs = group.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.addEventListener('focus', () => {
                    group.classList.add('focused');
                });
                input.addEventListener('blur', () => {
                    group.classList.remove('focused');
                });
            });
        });
    }

    const portfolioForm = document.getElementById('portfolio-form');
    if (portfolioForm) {
        portfolioForm.addEventListener('submit', savePortfolio);

        // Add focus effects to form groups
        const formGroups = portfolioForm.querySelectorAll('.form-group');
        formGroups.forEach(group => {
            const inputs = group.querySelectorAll('input, textarea, select');
            inputs.forEach(input => {
                input.addEventListener('focus', () => {
                    group.classList.add('focused');
                });
                input.addEventListener('blur', () => {
                    group.classList.remove('focused');
                });
            });
        });
    }
}

// Enhanced Toast Notification with icons
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    const toastMessage = document.getElementById('toast-message');
    if (toastMessage) toastMessage.textContent = message;

    // Set icon based on type
    const icon = toast.querySelector('i');
    if (icon) {
        icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
    }

    toast.className = 'toast ' + type;
    toast.classList.add('show');

    // Add success animation
    toast.classList.add('success-animation');
    setTimeout(() => {
        toast.classList.remove('success-animation');
    }, 500);

    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Initialize interactive elements
function initInteractiveElements() {
    // Add hover effects to action buttons
    const actionBtns = document.querySelectorAll('.action-btn');
    actionBtns.forEach(btn => {
        btn.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-3px) scale(1.02)';
        });
        btn.addEventListener('mouseleave', function() {
            this.style.transform = '';
        });
    });

    // Add hover effects to item cards
    const itemCards = document.querySelectorAll('.item-card');
    itemCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.zIndex = '10';
        });
        card.addEventListener('mouseleave', function() {
            this.style.zIndex = '';
        });
    });

    // Add ripple effect to primary buttons
    const primaryBtns = document.querySelectorAll('.btn-primary, .btn-save, .btn-login');
    primaryBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.style.cssText = `
                position: absolute;
                background: rgba(255, 255, 255, 0.5);
                border-radius: 50%;
                width: 100px;
                height: 100px;
                left: ${x - 50}px;
                top: ${y - 50}px;
                transform: scale(0);
                animation: ripple 0.6s ease-out;
                pointer-events: none;
            `;

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => ripple.remove(), 600);
        });
    });
}

// Add ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20%, 60% { transform: translateX(-10px); }
        40%, 80% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);

// Utility Functions
function formatDate(dateString) {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-KE', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Brightsky Printhouse - Data Manager & Admin System
 * Handles localStorage, Cloudinary uploads, and CRUD operations
 */

// Configuration
const CONFIG = {
    cloudName: 'dix8wzhdq',
    uploadPreset: 'brightsky_products',
    adminPassword: 'Brightsky2024', // Change this password as needed
    storageKeys: {
        products: 'brightsky_products',
        portfolio: 'brightsky_portfolio',
        adminAuth: 'brightsky_admin_auth'
    }
};

// Seed Data with Kenyan Context
const SEED_DATA = {
    products: [
        {
            id: generateId(),
            title: 'Business Cards',
            description: 'Professional business cards with premium finishes. Make a lasting impression with our high-quality cards featuring matte, glossy, and metallic options.',
            price: 'KSh 500',
            category: 'corporate',
            imageUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&h=400&fit=crop',
            featured: true
        },
        {
            id: generateId(),
            title: 'Flyers & Brochures',
            description: 'Eye-catching promotional materials perfect for marketing campaigns, product launches, and events across Kenya.',
            price: 'KSh 2,500',
            category: 'marketing',
            imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop',
            featured: true
        },
        {
            id: generateId(),
            title: 'Custom T-Shirts',
            description: 'High-quality branded apparel for teams, events, and corporate uniforms. Screen printing and embroidery available.',
            price: 'KSh 350',
            category: 'apparel',
            imageUrl: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600&h=400&fit=crop',
            featured: true
        },
        {
            id: generateId(),
            title: 'Rollup Banners',
            description: 'Portable professional banners for exhibitions, events, and retail. Includes carry bag and heavy-duty base.',
            price: 'KSh 4,500',
            category: 'marketing',
            imageUrl: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=600&h=400&fit=crop',
            featured: false
        },
        {
            id: generateId(),
            title: 'Wedding Invitations',
            description: 'Elegant custom-designed invitations for your special day. Various paper options and envelope printing available.',
            price: 'KSh 150',
            category: 'events',
            imageUrl: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?w=600&h=400&fit=crop',
            featured: true
        },
        {
            id: generateId(),
            title: 'Vinyl Banners',
            description: 'Durable outdoor banners for events, promotions, and permanent signage. Weather resistant with grommets included.',
            price: 'KSh 2,000',
            category: 'large-format',
            imageUrl: 'https://images.unsplash.com/photo-1572044162444-ad60f128bdea?w=600&h=400&fit=crop',
            featured: false
        }
    ],
    portfolio: [
        {
            id: generateId(),
            title: 'Corporate Event Setup',
            client: 'Tech Solutions Kenya',
            description: 'Complete branding package including rollup banners, name tags, and programs for annual conference in Nairobi.',
            imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop',
            date: '2024-12-15'
        },
        {
            id: generateId(),
            title: 'Restaurant Menu Design',
            client: 'Malaika Restaurant',
            description: 'Custom menu cards and window signage for a popular restaurant in Westlands.',
            imageUrl: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop',
            date: '2024-11-20'
        },
        {
            id: generateId(),
            title: 'School Uniform Printing',
            client: 'Nairobi Premier Academy',
            description: 'Bulk order of branded school uniforms and PE kits for 500 students.',
            imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&h=400&fit=crop',
            date: '2024-10-05'
        },
        {
            id: generateId(),
            title: 'Wedding Package',
            client: 'Mr. & Mrs. Ochieng',
            description: 'Complete wedding stationery including invitations, programs, menu cards, and thank you notes.',
            imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=600&h=400&fit=crop',
            date: '2024-09-18'
        },
        {
            id: generateId(),
            title: 'Matatu Branding',
            client: 'Saccos Transport',
            description: 'Vehicle branding and wrap for a modern matatu fleet operating in Nairobi.',
            imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&h=400&fit=crop',
            date: '2024-08-22'
        },
        {
            id: generateId(),
            title: 'Product Launch Materials',
            client: 'Fresh Drinks Co.',
            description: 'Promotional flyers, posters, and branded merchandise for new product launch.',
            imageUrl: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=600&h=400&fit=crop',
            date: '2024-07-10'
        }
    ]
};

// Initialize Data System
class DataManager {
    constructor() {
        this.init();
    }

    init() {
        // Seed data if not exists
        if (!localStorage.getItem(CONFIG.storageKeys.products)) {
            this.seedData();
        }
    }

    seedData() {
        localStorage.setItem(CONFIG.storageKeys.products, JSON.stringify(SEED_DATA.products));
        localStorage.setItem(CONFIG.storageKeys.portfolio, JSON.stringify(SEED_DATA.portfolio));
        console.log('✓ Seed data initialized');
    }

    // Products CRUD
    getProducts() {
        return JSON.parse(localStorage.getItem(CONFIG.storageKeys.products) || '[]');
    }

    saveProduct(product) {
        const products = this.getProducts();
        products.push(product);
        localStorage.setItem(CONFIG.storageKeys.products, JSON.stringify(products));
        return product;
    }

    updateProduct(id, updates) {
        const products = this.getProducts();
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products[index] = { ...products[index], ...updates };
            localStorage.setItem(CONFIG.storageKeys.products, JSON.stringify(products));
            return true;
        }
        return false;
    }

    deleteProduct(id) {
        const products = this.getProducts().filter(p => p.id !== id);
        localStorage.setItem(CONFIG.storageKeys.products, JSON.stringify(products));
    }

    // Portfolio CRUD
    getPortfolio() {
        return JSON.parse(localStorage.getItem(CONFIG.storageKeys.portfolio) || '[]');
    }

    savePortfolioItem(item) {
        const items = this.getPortfolio();
        items.push(item);
        localStorage.setItem(CONFIG.storageKeys.portfolio, JSON.stringify(items));
        return item;
    }

    updatePortfolioItem(id, updates) {
        const items = this.getPortfolio();
        const index = items.findIndex(i => i.id === id);
        if (index !== -1) {
            items[index] = { ...items[index], ...updates };
            localStorage.setItem(CONFIG.storageKeys.portfolio, JSON.stringify(items));
            return true;
        }
        return false;
    }

    deletePortfolioItem(id) {
        const items = this.getPortfolio().filter(i => i.id !== id);
        localStorage.setItem(CONFIG.storageKeys.portfolio, JSON.stringify(items));
    }
}

// Generate unique ID
function generateId() {
    return 'bs_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Global Data Manager Instance
const dataManager = new DataManager();

// Export for use in other scripts
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { dataManager, CONFIG, generateId };
}

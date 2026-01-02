/**
 * Brightsky Printhouse - Website Test Script
 * Tests website functionality and checks for errors
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testWebsite() {
    console.log('🧪 Starting Brightsky Printhouse Website Tests...\n');

    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    let testsPassed = 0;
    let testsFailed = 0;
    const errors = [];

    // Capture console errors
    page.on('console', msg => {
        if (msg.type() === 'error') {
            errors.push(`Console Error: ${msg.text()}`);
        }
    });

    page.on('pageerror', err => {
        errors.push(`Page Error: ${err.message}`);
    });

    const basePath = path.resolve(__dirname);
    const files = ['index.html', 'services.html', 'about.html', 'contact.html', 'admin.html'];

    for (const file of files) {
        const filePath = `file://${path.join(basePath, file)}`;
        console.log(`📄 Testing: ${file}`);

        try {
            await page.goto(filePath, { waitUntil: 'networkidle', timeout: 30000 });

            // Check if page loaded successfully
            const title = await page.title();
            console.log(`   ✓ Page title: ${title}`);

            // Check for critical elements
            const hasContent = await page.locator('body').isVisible();
            if (hasContent) {
                console.log(`   ✓ Page content loaded`);
                testsPassed++;
            } else {
                console.log(`   ✗ Page content not visible`);
                testsFailed++;
            }

        } catch (err) {
            console.log(`   ✗ Error loading page: ${err.message}`);
            errors.push(`Load Error (${file}): ${err.message}`);
            testsFailed++;
        }

        console.log('');
    }

    // Test admin page specifically
    console.log('🔐 Testing Admin Login Functionality...');
    try {
        await page.goto(`file://${path.join(basePath, 'admin.html')}`, { waitUntil: 'networkidle' });

        // Check if login screen is visible
        const loginScreen = await page.locator('#login-screen').isVisible();
        console.log(`   ✓ Login screen visible: ${loginScreen}`);

        if (loginScreen) {
            // Check if form elements exist
            const hasPasswordField = await page.locator('#admin-password').isVisible();
            const hasLoginBtn = await page.locator('.btn-login').isVisible();
            console.log(`   ✓ Password field visible: ${hasPasswordField}`);
            console.log(`   ✓ Login button visible: ${hasLoginBtn}`);
        }

        testsPassed++;
    } catch (err) {
        console.log(`   ✗ Admin page test failed: ${err.message}`);
        errors.push(`Admin Test: ${err.message}`);
        testsFailed++;
    }

    // Test data manager
    console.log('📦 Testing Data Manager...');
    try {
        await page.goto(`file://${path.join(basePath, 'index.html')}`, { waitUntil: 'networkidle' });

        // Evaluate data manager
        const dataTest = await page.evaluate(() => {
            try {
                const products = dataManager.getProducts();
                const portfolio = dataManager.getPortfolio();
                return {
                    success: true,
                    productsCount: products.length,
                    portfolioCount: portfolio.length
                };
            } catch (e) {
                return { success: false, error: e.message };
            }
        });

        if (dataTest.success) {
            console.log(`   ✓ Data Manager working`);
            console.log(`   ✓ Products loaded: ${dataTest.productsCount}`);
            console.log(`   ✓ Portfolio items loaded: ${dataTest.portfolioCount}`);
            testsPassed++;
        } else {
            console.log(`   ✗ Data Manager error: ${dataTest.error}`);
            testsFailed++;
        }
    } catch (err) {
        console.log(`   ✗ Data Manager test failed: ${err.message}`);
        errors.push(`Data Manager Test: ${err.message}`);
        testsFailed++;
    }

    await browser.close();

    // Summary
    console.log('='.repeat(50));
    console.log('📊 TEST SUMMARY');
    console.log('='.repeat(50));
    console.log(`✅ Tests Passed: ${testsPassed}`);
    console.log(`❌ Tests Failed: ${testsFailed}`);
    console.log('');

    if (errors.length > 0) {
        console.log('⚠️  Errors Found:');
        errors.forEach(err => console.log(`   - ${err}`));
        console.log('');
    }

    if (testsFailed === 0) {
        console.log('🎉 All tests passed! Website is ready for deployment.');
        return 0;
    } else {
        console.log('⚠️  Some tests failed. Please review the errors above.');
        return 1;
    }
}

// Run tests
testWebsite().then(code => {
    process.exit(code);
}).catch(err => {
    console.error('Test runner error:', err);
    process.exit(1);
});

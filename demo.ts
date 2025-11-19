/**
 * Demo Script for Stripe Payment Wrapper
 * 
 * This script demonstrates all major features of the library.
 * Make sure to set your STRIPE_SECRET_KEY in .env file before running.
 */

import { StripePayment, StripePaymentError } from './src';

// Colors for console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m',
};

function log(message: string, color: string = colors.reset) {
    console.log(`${color}${message}${colors.reset}`);
}

function section(title: string) {
    console.log('\n' + '='.repeat(60));
    log(title, colors.bright + colors.cyan);
    console.log('='.repeat(60) + '\n');
}

async function demo() {
    // Check for API key
    if (!process.env.STRIPE_SECRET_KEY) {
        log('❌ ERROR: STRIPE_SECRET_KEY not found in environment variables', colors.red);
        log('\nPlease create a .env file with:', colors.yellow);
        log('STRIPE_SECRET_KEY=sk_test_your_key_here', colors.yellow);
        log('\nGet your test key from: https://dashboard.stripe.com/test/apikeys', colors.blue);
        process.exit(1);
    }

    // Initialize Stripe Payment Wrapper
    section('🚀 Initializing Stripe Payment Wrapper');
    const stripe = new StripePayment({
        secretKey: process.env.STRIPE_SECRET_KEY,
        enableLogging: false,
        testMode: true,
    });
    log('✅ Stripe Payment Wrapper initialized successfully!', colors.green);

    try {
        // Demo 1: Create a Customer
        section('👤 Demo 1: Creating a Customer');
        const customer = await stripe.createCustomer({
            email: 'demo@example.com',
            name: 'Demo User',
            metadata: {
                demo: 'true',
                timestamp: new Date().toISOString(),
            },
        });
        log(`✅ Customer created: ${customer.id}`, colors.green);
        log(`   Email: ${customer.email}`, colors.blue);
        log(`   Name: ${customer.name}`, colors.blue);

        // Demo 2: Create a Payment Intent
        section('💳 Demo 2: Creating a Payment Intent');
        const payment = await stripe.createPayment({
            amount: 2999, // $29.99
            currency: 'usd',
            customerId: customer.id,
            description: 'Demo Payment - Premium Plan',
            metadata: {
                demo: 'true',
                plan: 'premium',
            },
        });
        log(`✅ Payment Intent created: ${payment.id}`, colors.green);
        log(`   Amount: $${(payment.amount / 100).toFixed(2)}`, colors.blue);
        log(`   Status: ${payment.status}`, colors.blue);
        log(`   Client Secret: ${payment.client_secret?.substring(0, 20)}...`, colors.blue);

        // Demo 3: Retrieve Payment
        section('🔍 Demo 3: Retrieving Payment Intent');
        const retrievedPayment = await stripe.getPayment(payment.id);
        log(`✅ Payment retrieved: ${retrievedPayment.id}`, colors.green);
        log(`   Status: ${retrievedPayment.status}`, colors.blue);

        // Demo 4: List Customer Payments
        section('📋 Demo 4: Listing Customer Payments');
        const payments = await stripe.getCustomerPayments(customer.id, { limit: 5 });
        log(`✅ Found ${payments.data.length} payment(s)`, colors.green);
        payments.data.forEach((p, i) => {
            log(`   ${i + 1}. ${p.id} - $${(p.amount / 100).toFixed(2)} - ${p.status}`, colors.blue);
        });

        // Demo 5: Update Customer
        section('✏️  Demo 5: Updating Customer');
        const updatedCustomer = await stripe.updateCustomer(customer.id, {
            name: 'Demo User (Updated)',
            metadata: {
                demo: 'true',
                updated: 'true',
                timestamp: new Date().toISOString(),
            },
        });
        log(`✅ Customer updated: ${updatedCustomer.id}`, colors.green);
        log(`   New name: ${updatedCustomer.name}`, colors.blue);

        // Summary
        section('📊 Demo Summary');
        log('✅ All demos completed successfully!', colors.green);
        log('\nWhat was demonstrated:', colors.bright);
        log('  ✓ Customer creation and management', colors.blue);
        log('  ✓ Payment intent creation', colors.blue);
        log('  ✓ Payment retrieval', colors.blue);
        log('  ✓ Listing customer payments', colors.blue);
        log('  ✓ Customer updates', colors.blue);

        log('\n📚 Next Steps:', colors.bright);
        log('  1. Check your Stripe Dashboard to see the test data', colors.cyan);
        log('  2. Explore the examples/ folder for more use cases', colors.cyan);
        log('  3. Read API_REFERENCE.md for complete documentation', colors.cyan);

        log('\n🔗 Useful Links:', colors.bright);
        log('  Dashboard: https://dashboard.stripe.com/test/payments', colors.blue);
        log('  API Keys: https://dashboard.stripe.com/test/apikeys', colors.blue);

    } catch (error) {
        section('❌ Error Occurred');
        if (error instanceof StripePaymentError) {
            log(`Type: ${error.type}`, colors.red);
            log(`Code: ${error.code}`, colors.red);
            log(`Message: ${error.message}`, colors.red);
            log(`User-friendly: ${error.getUserMessage()}`, colors.yellow);
        } else {
            log(`Unexpected error: ${error}`, colors.red);
        }
        process.exit(1);
    }
}

// Run the demo
log('\n🎬 Starting Stripe Payment Wrapper Demo...', colors.bright + colors.green);
log('━'.repeat(60) + '\n', colors.green);

demo()
    .then(() => {
        log('\n' + '━'.repeat(60), colors.green);
        log('🎉 Demo completed successfully!', colors.bright + colors.green);
        log('━'.repeat(60) + '\n', colors.green);
    })
    .catch((error) => {
        log('\n' + '━'.repeat(60), colors.red);
        log('💥 Demo failed!', colors.bright + colors.red);
        log('━'.repeat(60) + '\n', colors.red);
        console.error(error);
        process.exit(1);
    });

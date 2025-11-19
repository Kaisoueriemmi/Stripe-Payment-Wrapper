/**
 * Example: Webhook server
 * 
 * This example demonstrates how to set up a webhook endpoint
 * to handle Stripe events.
 */

import express from 'express';
import { StripePayment } from '../src';

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Stripe
const stripe = new StripePayment({
    secretKey: process.env.STRIPE_SECRET_KEY!,
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
    enableLogging: true,
});

// Register event handlers
stripe.on('payment_intent.succeeded', async (event) => {
    const paymentIntent = event.data.object as any;
    console.log('✅ Payment succeeded:', paymentIntent.id);
    console.log('Amount:', paymentIntent.amount);
    console.log('Customer:', paymentIntent.customer);

    // Your business logic here:
    // - Update database
    // - Send confirmation email
    // - Fulfill order
    // - etc.
});

stripe.on('payment_intent.payment_failed', async (event) => {
    const paymentIntent = event.data.object as any;
    console.log('❌ Payment failed:', paymentIntent.id);
    console.log('Error:', paymentIntent.last_payment_error?.message);

    // Your business logic here:
    // - Notify customer
    // - Log for analytics
    // - etc.
});

stripe.on('customer.subscription.created', async (event) => {
    const subscription = event.data.object as any;
    console.log('🎉 New subscription:', subscription.id);
    console.log('Customer:', subscription.customer);
    console.log('Status:', subscription.status);

    // Your business logic here:
    // - Grant access to premium features
    // - Send welcome email
    // - Update user role
    // - etc.
});

stripe.on('customer.subscription.updated', async (event) => {
    const subscription = event.data.object as any;
    console.log('🔄 Subscription updated:', subscription.id);
    console.log('Status:', subscription.status);

    // Your business logic here:
    // - Handle plan changes
    // - Update access levels
    // - etc.
});

stripe.on('customer.subscription.deleted', async (event) => {
    const subscription = event.data.object as any;
    console.log('🚫 Subscription canceled:', subscription.id);
    console.log('Customer:', subscription.customer);

    // Your business logic here:
    // - Revoke premium access
    // - Send cancellation email
    // - Update database
    // - etc.
});

stripe.on('invoice.payment_succeeded', async (event) => {
    const invoice = event.data.object as any;
    console.log('💰 Invoice paid:', invoice.id);
    console.log('Amount:', invoice.amount_paid);
    console.log('Customer:', invoice.customer);

    // Your business logic here:
    // - Send receipt
    // - Update billing records
    // - etc.
});

stripe.on('invoice.payment_failed', async (event) => {
    const invoice = event.data.object as any;
    console.log('⚠️ Invoice payment failed:', invoice.id);
    console.log('Customer:', invoice.customer);
    console.log('Attempt count:', invoice.attempt_count);

    // Your business logic here:
    // - Send payment failure notification
    // - Update payment method
    // - Suspend service if needed
    // - etc.
});

stripe.on('checkout.session.completed', async (event) => {
    const session = event.data.object as any;
    console.log('🛒 Checkout completed:', session.id);
    console.log('Customer:', session.customer);
    console.log('Mode:', session.mode);

    // Your business logic here:
    // - Fulfill order
    // - Send confirmation
    // - etc.
});

// Webhook endpoint using the built-in handler
app.post(
    '/webhooks/stripe',
    express.raw({ type: 'application/json' }),
    stripe.webhookHandler()
);

// Alternative: Manual webhook handling
app.post(
    '/webhooks/stripe-manual',
    express.raw({ type: 'application/json' }),
    async (req, res) => {
        try {
            const signature = req.headers['stripe-signature'] as string;
            const event = await stripe.handleWebhook(req.body, signature);

            // Handle event manually
            switch (event.type) {
                case 'payment_intent.succeeded':
                    console.log('Payment succeeded (manual handler)');
                    break;
                case 'customer.subscription.created':
                    console.log('Subscription created (manual handler)');
                    break;
                // Add more cases as needed
            }

            res.json({ received: true });
        } catch (error: any) {
            console.error('Webhook error:', error.message);
            res.status(400).send(`Webhook Error: ${error.message}`);
        }
    }
);

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Webhook server running on port ${PORT}`);
    console.log(`📡 Webhook endpoint: http://localhost:${PORT}/webhooks/stripe`);
    console.log('\nMake sure to:');
    console.log('1. Set STRIPE_SECRET_KEY in your environment');
    console.log('2. Set STRIPE_WEBHOOK_SECRET in your environment');
    console.log('3. Configure webhook endpoint in Stripe Dashboard');
    console.log('\nFor local testing, use Stripe CLI:');
    console.log('stripe listen --forward-to localhost:3000/webhooks/stripe');
});

export default app;

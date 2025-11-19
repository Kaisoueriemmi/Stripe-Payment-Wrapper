/**
 * Example: One-time payment
 * 
 * This example demonstrates how to create a one-time payment
 * using the Stripe Payment Wrapper.
 */

import { StripePayment, StripePaymentError } from '../src';

// Initialize Stripe
const stripe = new StripePayment({
    secretKey: process.env.STRIPE_SECRET_KEY!,
    enableLogging: true,
});

async function createOneTimePayment() {
    try {
        // Create a customer first (optional but recommended)
        const customer = await stripe.createCustomer({
            email: 'customer@example.com',
            name: 'John Doe',
            metadata: {
                userId: '12345',
            },
        });

        console.log('Customer created:', customer.id);

        // Create a payment intent
        const payment = await stripe.createPayment({
            amount: 2999, // $29.99
            currency: 'usd',
            customerId: customer.id,
            description: 'Premium Plan - Monthly',
            receiptEmail: 'customer@example.com',
            metadata: {
                orderId: 'order_12345',
                plan: 'premium',
            },
        });

        console.log('Payment created:', payment.id);
        console.log('Client secret:', payment.client_secret);
        console.log('Status:', payment.status);

        // In a real application, you would send the client_secret to your frontend
        // and use Stripe.js to complete the payment

        return payment;
    } catch (error) {
        if (error instanceof StripePaymentError) {
            console.error('Stripe Error:', error.type);
            console.error('Message:', error.message);
            console.error('User-friendly message:', error.getUserMessage());
        } else {
            console.error('Unexpected error:', error);
        }
        throw error;
    }
}

async function refundPayment(paymentIntentId: string) {
    try {
        // Full refund
        const refund = await stripe.refundPayment(paymentIntentId, {
            reason: 'requested_by_customer',
        });

        console.log('Refund created:', refund.id);
        console.log('Amount refunded:', refund.amount);
        console.log('Status:', refund.status);

        return refund;
    } catch (error) {
        if (error instanceof StripePaymentError) {
            console.error('Refund failed:', error.getUserMessage());
        }
        throw error;
    }
}

async function partialRefund(paymentIntentId: string) {
    try {
        // Partial refund ($10.00)
        const refund = await stripe.refundPayment(paymentIntentId, {
            amount: 1000,
            reason: 'requested_by_customer',
            metadata: {
                reason: 'Partial service provided',
            },
        });

        console.log('Partial refund created:', refund.id);
        return refund;
    } catch (error) {
        console.error('Partial refund failed:', error);
        throw error;
    }
}

// Run examples
async function main() {
    console.log('=== One-Time Payment Example ===\n');

    // Create payment
    const payment = await createOneTimePayment();

    // Wait a bit (in real scenario, payment would be completed by customer)
    console.log('\n=== Simulating payment completion ===\n');

    // Example: Refund the payment
    // Uncomment to test refunds
    // await refundPayment(payment.id);
    // await partialRefund(payment.id);
}

// Only run if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}

export { createOneTimePayment, refundPayment, partialRefund };

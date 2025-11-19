/**
 * Example: Subscription management
 * 
 * This example demonstrates how to create and manage subscriptions
 * using the Stripe Payment Wrapper.
 */

import { StripePayment, StripePaymentError } from '../src';

const stripe = new StripePayment({
    secretKey: process.env.STRIPE_SECRET_KEY!,
    enableLogging: true,
});

async function createSubscription() {
    try {
        // 1. Create a customer
        const customer = await stripe.createCustomer({
            email: 'subscriber@example.com',
            name: 'Jane Smith',
            metadata: {
                userId: '67890',
            },
        });

        console.log('Customer created:', customer.id);

        // 2. Add a payment method (in real app, this would come from Stripe.js)
        // For this example, we'll assume the customer has a payment method attached

        // 3. Create subscription with trial
        const subscription = await stripe.createSubscription({
            customerId: customer.id,
            priceId: 'price_1234567890', // Replace with your price ID
            trialDays: 14,
            metadata: {
                plan: 'premium',
                source: 'website',
            },
        });

        console.log('Subscription created:', subscription.id);
        console.log('Status:', subscription.status);
        console.log('Trial end:', new Date(subscription.trial_end! * 1000));
        console.log('Current period end:', new Date(subscription.current_period_end * 1000));

        return { customer, subscription };
    } catch (error) {
        if (error instanceof StripePaymentError) {
            console.error('Subscription creation failed:', error.getUserMessage());
        }
        throw error;
    }
}

async function upgradeSubscription(subscriptionId: string, newPriceId: string) {
    try {
        console.log('\n=== Upgrading Subscription ===\n');

        const subscription = await stripe.updateSubscription(subscriptionId, {
            priceId: newPriceId,
            prorationBehavior: 'create_prorations', // Prorate the difference
        });

        console.log('Subscription upgraded:', subscription.id);
        console.log('New price:', subscription.items.data[0].price.id);

        return subscription;
    } catch (error) {
        console.error('Upgrade failed:', error);
        throw error;
    }
}

async function cancelSubscriptionAtPeriodEnd(subscriptionId: string) {
    try {
        console.log('\n=== Canceling Subscription (at period end) ===\n');

        const subscription = await stripe.cancelSubscription(subscriptionId, {
            cancelAtPeriodEnd: true,
        });

        console.log('Subscription will cancel at:', new Date(subscription.current_period_end * 1000));
        console.log('Cancel at period end:', subscription.cancel_at_period_end);

        return subscription;
    } catch (error) {
        console.error('Cancellation failed:', error);
        throw error;
    }
}

async function cancelSubscriptionImmediately(subscriptionId: string) {
    try {
        console.log('\n=== Canceling Subscription (immediately) ===\n');

        const subscription = await stripe.cancelSubscription(subscriptionId, {
            cancelAtPeriodEnd: false,
            invoiceNow: true,
            prorate: true,
        });

        console.log('Subscription canceled:', subscription.id);
        console.log('Status:', subscription.status);

        return subscription;
    } catch (error) {
        console.error('Immediate cancellation failed:', error);
        throw error;
    }
}

async function pauseSubscription(subscriptionId: string) {
    try {
        console.log('\n=== Pausing Subscription ===\n');

        // Pause for 30 days
        const resumeAt = Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60;

        const subscription = await stripe.pauseSubscription(subscriptionId, {
            resumeAt,
            behavior: 'mark_uncollectible',
        });

        console.log('Subscription paused:', subscription.id);
        console.log('Will resume at:', new Date(resumeAt * 1000));

        return subscription;
    } catch (error) {
        console.error('Pause failed:', error);
        throw error;
    }
}

async function resumeSubscription(subscriptionId: string) {
    try {
        console.log('\n=== Resuming Subscription ===\n');

        const subscription = await stripe.resumeSubscription(subscriptionId);

        console.log('Subscription resumed:', subscription.id);
        console.log('Status:', subscription.status);

        return subscription;
    } catch (error) {
        console.error('Resume failed:', error);
        throw error;
    }
}

async function listCustomerSubscriptions(customerId: string) {
    try {
        console.log('\n=== Listing Customer Subscriptions ===\n');

        const subscriptions = await stripe.listSubscriptions(customerId);

        console.log(`Found ${subscriptions.data.length} subscription(s)`);
        subscriptions.data.forEach((sub) => {
            console.log(`- ${sub.id}: ${sub.status} (${sub.items.data[0].price.id})`);
        });

        return subscriptions;
    } catch (error) {
        console.error('List failed:', error);
        throw error;
    }
}

// Run examples
async function main() {
    console.log('=== Subscription Management Example ===\n');

    // Create subscription
    const { customer, subscription } = await createSubscription();

    // List subscriptions
    await listCustomerSubscriptions(customer.id);

    // Example: Upgrade subscription
    // await upgradeSubscription(subscription.id, 'price_new_plan');

    // Example: Pause subscription
    // await pauseSubscription(subscription.id);

    // Example: Resume subscription
    // await resumeSubscription(subscription.id);

    // Example: Cancel at period end
    // await cancelSubscriptionAtPeriodEnd(subscription.id);

    // Example: Cancel immediately
    // await cancelSubscriptionImmediately(subscription.id);
}

// Only run if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}

export {
    createSubscription,
    upgradeSubscription,
    cancelSubscriptionAtPeriodEnd,
    cancelSubscriptionImmediately,
    pauseSubscription,
    resumeSubscription,
    listCustomerSubscriptions,
};

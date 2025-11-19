/**
 * Example: Usage-based billing
 * 
 * This example demonstrates how to implement usage-based billing
 * (metered billing) with Stripe.
 */

import { StripePayment } from '../src';
import Stripe from 'stripe';

const stripe = new StripePayment({
    secretKey: process.env.STRIPE_SECRET_KEY!,
    enableLogging: true,
});

/**
 * Create a metered subscription
 */
async function createMeteredSubscription(customerId: string, meteredPriceId: string) {
    try {
        console.log('=== Creating Metered Subscription ===\n');

        const subscription = await stripe.createSubscription({
            customerId,
            priceId: meteredPriceId, // This should be a metered price
            metadata: {
                billingType: 'metered',
            },
        });

        console.log('Metered subscription created:', subscription.id);
        console.log('Status:', subscription.status);

        return subscription;
    } catch (error) {
        console.error('Failed to create metered subscription:', error);
        throw error;
    }
}

/**
 * Record usage for a subscription
 */
async function recordUsage(subscriptionItemId: string, quantity: number, timestamp?: number) {
    try {
        const stripeInstance = stripe.getStripeInstance();

        const usageRecord = await stripeInstance.subscriptionItems.createUsageRecord(
            subscriptionItemId,
            {
                quantity,
                timestamp: timestamp || Math.floor(Date.now() / 1000),
                action: 'increment', // or 'set'
            }
        );

        console.log('Usage recorded:', usageRecord.id);
        console.log('Quantity:', usageRecord.quantity);
        console.log('Timestamp:', new Date(usageRecord.timestamp * 1000));

        return usageRecord;
    } catch (error) {
        console.error('Failed to record usage:', error);
        throw error;
    }
}

/**
 * Get usage summary for a subscription item
 */
async function getUsageSummary(
    subscriptionItemId: string,
    startDate: Date,
    endDate: Date
): Promise<Stripe.UsageRecordSummary[]> {
    try {
        const stripeInstance = stripe.getStripeInstance();

        const summaries = await stripeInstance.subscriptionItems.listUsageRecordSummaries(
            subscriptionItemId,
            {
                start: Math.floor(startDate.getTime() / 1000),
                end: Math.floor(endDate.getTime() / 1000),
            }
        );

        console.log('\n=== Usage Summary ===');
        console.log(`Period: ${startDate.toISOString()} to ${endDate.toISOString()}`);
        console.log(`Total records: ${summaries.data.length}`);

        summaries.data.forEach((summary) => {
            console.log(`\nPeriod: ${new Date(summary.period.start * 1000)} to ${new Date(summary.period.end * 1000)}`);
            console.log(`Total usage: ${summary.total_usage}`);
        });

        return summaries.data;
    } catch (error) {
        console.error('Failed to get usage summary:', error);
        throw error;
    }
}

/**
 * Example: API usage tracking
 */
class APIUsageTracker {
    private stripe: StripePayment;
    private subscriptionItemId: string;

    constructor(subscriptionItemId: string) {
        this.stripe = new StripePayment({
            secretKey: process.env.STRIPE_SECRET_KEY!,
        });
        this.subscriptionItemId = subscriptionItemId;
    }

    /**
     * Track API call
     */
    async trackAPICall(endpoint: string, userId: string): Promise<void> {
        try {
            // Record 1 API call
            const stripeInstance = this.stripe.getStripeInstance();
            await stripeInstance.subscriptionItems.createUsageRecord(this.subscriptionItemId, {
                quantity: 1,
                action: 'increment',
            });

            console.log(`✅ Tracked API call: ${endpoint} for user ${userId}`);
        } catch (error) {
            console.error('Failed to track API call:', error);
            // Don't throw - we don't want billing issues to break the API
        }
    }

    /**
     * Track batch operations
     */
    async trackBatchOperation(operationCount: number): Promise<void> {
        try {
            const stripeInstance = this.stripe.getStripeInstance();
            await stripeInstance.subscriptionItems.createUsageRecord(this.subscriptionItemId, {
                quantity: operationCount,
                action: 'increment',
            });

            console.log(`✅ Tracked ${operationCount} operations`);
        } catch (error) {
            console.error('Failed to track batch operation:', error);
        }
    }

    /**
     * Get current billing period usage
     */
    async getCurrentUsage(): Promise<number> {
        try {
            const now = new Date();
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

            const stripeInstance = this.stripe.getStripeInstance();
            const summaries = await stripeInstance.subscriptionItems.listUsageRecordSummaries(
                this.subscriptionItemId,
                {
                    start: Math.floor(startOfMonth.getTime() / 1000),
                    end: Math.floor(now.getTime() / 1000),
                }
            );

            const totalUsage = summaries.data.reduce((sum, summary) => sum + summary.total_usage, 0);
            console.log(`Current billing period usage: ${totalUsage}`);

            return totalUsage;
        } catch (error) {
            console.error('Failed to get current usage:', error);
            throw error;
        }
    }
}

/**
 * Example: Tiered pricing with usage
 */
async function createTieredSubscription(customerId: string) {
    try {
        console.log('\n=== Creating Tiered Subscription ===\n');

        // Create subscription with multiple price tiers
        // Tier 1: Base fee (flat rate)
        // Tier 2: Usage-based (metered)

        const subscription = await stripe.createSubscription({
            customerId,
            priceId: 'price_base_tier', // Replace with your base price ID
            metadata: {
                billingType: 'tiered',
            },
        });

        // Add metered price to the subscription
        const stripeInstance = stripe.getStripeInstance();
        await stripeInstance.subscriptionItems.create({
            subscription: subscription.id,
            price: 'price_metered_tier', // Replace with your metered price ID
        });

        console.log('Tiered subscription created:', subscription.id);

        return subscription;
    } catch (error) {
        console.error('Failed to create tiered subscription:', error);
        throw error;
    }
}

// Example usage
async function main() {
    console.log('=== Usage-Based Billing Example ===\n');

    // 1. Create customer
    const customer = await stripe.createCustomer({
        email: 'api-user@example.com',
        name: 'API User',
        metadata: {
            plan: 'pay-as-you-go',
        },
    });

    console.log('Customer created:', customer.id);

    // 2. Create metered subscription
    // Note: Replace 'price_metered' with your actual metered price ID
    // const subscription = await createMeteredSubscription(customer.id, 'price_metered');

    // 3. Get subscription item ID
    // const subscriptionItemId = subscription.items.data[0].id;

    // 4. Track usage
    // await recordUsage(subscriptionItemId, 100); // 100 API calls
    // await recordUsage(subscriptionItemId, 50);  // 50 more API calls

    // 5. Get usage summary
    // const startDate = new Date(2024, 0, 1); // January 1, 2024
    // const endDate = new Date(); // Now
    // await getUsageSummary(subscriptionItemId, startDate, endDate);

    // 6. Use the API tracker
    // const tracker = new APIUsageTracker(subscriptionItemId);
    // await tracker.trackAPICall('/api/users', 'user123');
    // await tracker.trackBatchOperation(25);
    // await tracker.getCurrentUsage();

    console.log('\n✅ Usage-based billing example completed');
}

// Only run if this file is executed directly
if (require.main === module) {
    main().catch(console.error);
}

export {
    createMeteredSubscription,
    recordUsage,
    getUsageSummary,
    APIUsageTracker,
    createTieredSubscription,
};

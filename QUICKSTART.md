# 🚀 Quick Start Guide

Get up and running with Stripe Payment Wrapper in 5 minutes!

## Step 1: Installation

```bash
npm install stripe-payment-wrapper
# or
yarn add stripe-payment-wrapper
# or
pnpm add stripe-payment-wrapper
```

## Step 2: Get Your Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API keys**
3. Copy your **Secret key** (starts with `sk_test_` for test mode)
4. For webhooks, copy your **Webhook signing secret** (starts with `whsec_`)

## Step 3: Set Up Environment Variables

Create a `.env` file in your project root:

```env
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## Step 4: Initialize the Wrapper

```typescript
import { StripePayment } from 'stripe-payment-wrapper';

const stripe = new StripePayment({
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
  enableLogging: true // Optional: for debugging
});
```

## Step 5: Create Your First Payment

### One-Time Payment

```typescript
async function createPayment() {
  try {
    const payment = await stripe.createPayment({
      amount: 2999, // $29.99 in cents
      currency: 'usd',
      customerEmail: 'customer@example.com',
      description: 'Premium Plan',
      receiptEmail: 'customer@example.com'
    });

    console.log('Payment created:', payment.id);
    console.log('Client secret:', payment.client_secret);
    
    // Send client_secret to your frontend to complete payment
    return payment;
  } catch (error) {
    console.error('Payment failed:', error);
  }
}
```

### Subscription

```typescript
async function createSubscription() {
  try {
    // 1. Create a customer
    const customer = await stripe.createCustomer({
      email: 'subscriber@example.com',
      name: 'John Doe'
    });

    // 2. Create subscription
    const subscription = await stripe.createSubscription({
      customerId: customer.id,
      priceId: 'price_1234567890', // Your Stripe price ID
      trialDays: 14
    });

    console.log('Subscription created:', subscription.id);
    return subscription;
  } catch (error) {
    console.error('Subscription failed:', error);
  }
}
```

## Step 6: Handle Webhooks

### Express.js Example

```typescript
import express from 'express';

const app = express();

// Important: Use raw body for webhook verification
app.post('/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  stripe.webhookHandler()
);

// Or handle events manually
stripe.on('payment_intent.succeeded', async (event) => {
  const paymentIntent = event.data.object;
  console.log('Payment succeeded:', paymentIntent.id);
  
  // Your business logic here:
  // - Update database
  // - Send confirmation email
  // - Fulfill order
});

stripe.on('customer.subscription.created', async (event) => {
  const subscription = event.data.object;
  console.log('New subscription:', subscription.id);
  
  // Grant access to premium features
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});
```

## Step 7: Test Your Integration

### Using Stripe Test Cards

```typescript
// Test card numbers (use in test mode only)
const testCards = {
  success: '4242424242424242',        // Always succeeds
  declined: '4000000000000002',       // Always declined
  requiresAuth: '4000002500003155',   // Requires 3D Secure
  insufficientFunds: '4000000000009995'
};
```

### Test with Stripe CLI

```bash
# Install Stripe CLI
# https://stripe.com/docs/stripe-cli

# Listen for webhooks
stripe listen --forward-to localhost:3000/webhooks/stripe

# Trigger test events
stripe trigger payment_intent.succeeded
stripe trigger customer.subscription.created
```

## Common Use Cases

### Refund a Payment

```typescript
const refund = await stripe.refundPayment(paymentIntentId, {
  amount: 1000, // Partial refund: $10.00
  reason: 'requested_by_customer'
});
```

### Cancel a Subscription

```typescript
// Cancel at period end
await stripe.cancelSubscription(subscriptionId, {
  cancelAtPeriodEnd: true
});

// Cancel immediately
await stripe.cancelSubscription(subscriptionId, {
  cancelAtPeriodEnd: false
});
```

### Update Subscription Plan

```typescript
await stripe.updateSubscription(subscriptionId, {
  priceId: 'price_new_plan',
  prorationBehavior: 'create_prorations'
});
```

### Create Checkout Session

```typescript
const session = await stripe.createCheckoutSession({
  priceId: 'price_1234567890',
  successUrl: 'https://yoursite.com/success',
  cancelUrl: 'https://yoursite.com/cancel',
  customerEmail: 'user@example.com',
  mode: 'subscription',
  trialDays: 7
});

// Redirect user to session.url
```

## Error Handling

```typescript
import { StripePaymentError } from 'stripe-payment-wrapper';

try {
  await stripe.createPayment({ ... });
} catch (error) {
  if (error instanceof StripePaymentError) {
    // Get user-friendly message
    console.error(error.getUserMessage());
    
    // Check error type
    if (error.isCardError()) {
      // Handle card errors
    } else if (error.isRateLimitError()) {
      // Handle rate limiting
    }
  }
}
```

## Next Steps

1. **Explore Examples**: Check the `/examples` folder for complete implementations
2. **Read Documentation**: See `README.md` for full API reference
3. **Set Up Webhooks**: Configure webhooks in Stripe Dashboard
4. **Go Live**: Switch to live keys when ready for production

## Helpful Resources

- [Stripe API Documentation](https://stripe.com/docs/api)
- [Stripe Testing Guide](https://stripe.com/docs/testing)
- [Stripe Webhooks Guide](https://stripe.com/docs/webhooks)
- [Project Examples](./examples)

## Need Help?

- Check the [examples](./examples) folder
- Read the [README](./README.md)
- Open an issue on GitHub
- Review [Stripe's documentation](https://stripe.com/docs)

---

**You're all set!** 🎉 Start building your payment integration with confidence.

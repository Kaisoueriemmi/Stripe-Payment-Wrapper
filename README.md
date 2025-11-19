# 💳 Stripe Payment Wrapper

[![npm version](https://img.shields.io/npm/v/stripe-payment-wrapper.svg)](https://www.npmjs.com/package/stripe-payment-wrapper)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)](https://www.typescriptlang.org/)

> A simplified, type-safe wrapper for Stripe payments with built-in webhook handling, subscription management, and payment methods.

## ✨ Features

- 🎯 **Simple API** - Intuitive methods for common Stripe operations
- 🔐 **Type-Safe** - Full TypeScript support with comprehensive type definitions
- 🪝 **Webhook Handler** - Built-in webhook verification and routing
- 💰 **Payment Methods** - Cards, ACH, digital wallets
- 🔄 **Subscriptions** - Full subscription lifecycle management
- 📧 **Receipts** - Auto-generate payment receipts
- 🧪 **Test Mode** - Easy testing with Stripe test keys
- 📊 **Analytics Ready** - Track payment events
- ⚡ **Zero Config** - Works out of the box
- 🛡️ **Error Handling** - Comprehensive error handling with user-friendly messages

## 🚀 Quick Start

### Installation

```bash
npm install stripe-payment-wrapper
# or
yarn add stripe-payment-wrapper
# or
pnpm add stripe-payment-wrapper
```

### Basic Usage

```typescript
import { StripePayment } from 'stripe-payment-wrapper';

// Initialize
const stripe = new StripePayment({
  secretKey: process.env.STRIPE_SECRET_KEY!,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET
});

// Create a payment intent
const payment = await stripe.createPayment({
  amount: 2999, // $29.99
  currency: 'usd',
  customerEmail: 'customer@example.com',
  metadata: { orderId: '12345' }
});

// Create a subscription
const subscription = await stripe.createSubscription({
  customerId: 'cus_xxx',
  priceId: 'price_xxx',
  trialDays: 14
});
```

## 📖 Documentation

### Configuration

```typescript
const stripe = new StripePayment({
  secretKey: 'sk_test_xxx',           // Required
  webhookSecret: 'whsec_xxx',         // Required for webhooks
  apiVersion: '2023-10-16',           // Optional
  maxRetries: 3,                      // Optional (default: 3)
  timeout: 30000,                     // Optional (default: 30s)
  enableLogging: true                 // Optional (default: false)
});
```

### Payment Methods

#### One-Time Payments

```typescript
// Create payment intent
const payment = await stripe.createPayment({
  amount: 5000,                       // Amount in cents
  currency: 'usd',
  customerEmail: 'user@example.com',
  description: 'Premium Plan',
  metadata: { userId: '123' },
  receiptEmail: 'user@example.com'    // Auto-send receipt
});

// Capture payment (if auth only)
await stripe.capturePayment(payment.id, {
  amount: 5000  // Optional: capture partial amount
});

// Refund payment
await stripe.refundPayment(payment.id, {
  amount: 2500,  // Optional: partial refund
  reason: 'requested_by_customer'
});
```

#### Subscriptions

```typescript
// Create subscription
const subscription = await stripe.createSubscription({
  customerId: 'cus_xxx',
  priceId: 'price_xxx',
  trialDays: 14,
  coupon: 'SUMMER20',
  metadata: { plan: 'premium' }
});

// Update subscription
await stripe.updateSubscription(subscription.id, {
  priceId: 'price_yyy',               // Change plan
  prorationBehavior: 'create_prorations'
});

// Cancel subscription
await stripe.cancelSubscription(subscription.id, {
  cancelAtPeriodEnd: true             // Or cancel immediately
});

// Pause subscription
await stripe.pauseSubscription(subscription.id, {
  resumeAt: timestamp                 // Auto-resume date
});
```

#### Customer Management

```typescript
// Create customer
const customer = await stripe.createCustomer({
  email: 'user@example.com',
  name: 'John Doe',
  metadata: { userId: '123' }
});

// Add payment method
const paymentMethod = await stripe.addPaymentMethod({
  customerId: customer.id,
  type: 'card',
  card: {
    token: 'tok_visa'                 // From Stripe.js
  }
});

// Set default payment method
await stripe.setDefaultPaymentMethod(
  customer.id,
  paymentMethod.id
);

// List customer payments
const payments = await stripe.getCustomerPayments(customer.id, {
  limit: 10
});
```

### Webhook Handling

```typescript
import express from 'express';

const app = express();

// Webhook endpoint (use raw body!)
app.post('/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    try {
      const event = await stripe.handleWebhook(
        req.body,
        req.headers['stripe-signature']
      );

      // Handle different event types
      switch (event.type) {
        case 'payment_intent.succeeded':
          await handlePaymentSuccess(event.data.object);
          break;
        
        case 'customer.subscription.created':
          await handleNewSubscription(event.data.object);
          break;
        
        case 'invoice.payment_failed':
          await handlePaymentFailure(event.data.object);
          break;
      }

      res.json({ received: true });
    } catch (err) {
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  }
);
```

#### Event Handler Helper

```typescript
// Register event handlers
stripe.on('payment_intent.succeeded', async (paymentIntent) => {
  console.log('Payment succeeded:', paymentIntent.id);
  // Your business logic
});

stripe.on('customer.subscription.deleted', async (subscription) => {
  console.log('Subscription cancelled:', subscription.id);
  // Update database
});

// Handle webhook with registered handlers
app.post('/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  stripe.webhookHandler()
);
```

### Advanced Features

#### Invoice Management

```typescript
// Create invoice
const invoice = await stripe.createInvoice({
  customerId: 'cus_xxx',
  items: [
    { priceId: 'price_xxx', quantity: 1 },
    { priceId: 'price_yyy', quantity: 2 }
  ],
  daysUntilDue: 30
});

// Send invoice
await stripe.sendInvoice(invoice.id);

// Get invoice PDF
const pdfUrl = await stripe.getInvoicePdf(invoice.id);
```

#### Checkout Sessions

```typescript
// Create checkout session
const session = await stripe.createCheckoutSession({
  priceId: 'price_xxx',
  successUrl: 'https://example.com/success',
  cancelUrl: 'https://example.com/cancel',
  customerEmail: 'user@example.com',
  mode: 'subscription',  // or 'payment'
  trialDays: 7
});

// Redirect user to session.url
```

#### Payment Links

```typescript
// Create reusable payment link
const link = await stripe.createPaymentLink({
  priceId: 'price_xxx',
  quantity: 1,
  metadata: { source: 'email_campaign' }
});

// Share link.url with customers
```

## 🔧 Error Handling

```typescript
import { StripePaymentError } from 'stripe-payment-wrapper';

try {
  const payment = await stripe.createPayment({ ... });
} catch (error) {
  if (error instanceof StripePaymentError) {
    console.error('Stripe Error:', error.type);
    console.error('Message:', error.message);
    console.error('Code:', error.code);
    
    // Get user-friendly message
    console.error('User message:', error.getUserMessage());
    
    // Handle specific errors
    if (error.isCardError()) {
      // Card was declined
    } else if (error.isInvalidRequestError()) {
      // Invalid parameters
    }
  }
}
```

## 🧪 Testing

```typescript
import { StripePayment } from 'stripe-payment-wrapper';

// Use test mode
const stripe = new StripePayment({
  secretKey: 'sk_test_xxx',
  testMode: true
});

// Test card numbers
const testCards = {
  success: '4242424242424242',
  declined: '4000000000000002',
  requiresAuth: '4000002500003155'
};
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## 📊 Examples

Check out the [examples](./examples) directory:

- [One-time payment](./examples/one-time-payment.ts) - Create and refund payments
- [Subscription flow](./examples/subscription.ts) - Full subscription lifecycle
- [Webhook server](./examples/webhook-server.ts) - Handle Stripe events
- [Customer portal](./examples/customer-portal.ts) - Customer management API
- [Usage-based billing](./examples/usage-billing.ts) - Metered billing implementation

## 🏗️ Project Structure

```
stripe-payment-wrapper/
├── src/
│   ├── StripePayment.ts    # Main class
│   ├── types.ts            # TypeScript types
│   ├── errors.ts           # Error handling
│   └── index.ts            # Exports
├── examples/               # Usage examples
├── dist/                   # Compiled output
├── tests/                  # Test files
└── docs/                   # Documentation
```

## 🤝 Contributing

Contributions welcome! See [CONTRIBUTING.md](CONTRIBUTING.md)

1. Fork the repo
2. Create your feature branch (`git checkout -b feature/amazing`)
3. Commit changes (`git commit -am 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing`)
5. Open a Pull Request

## 📝 License

MIT © [Your Name](https://github.com/yourusername)

## 🔗 Links

- [Stripe API Docs](https://stripe.com/docs/api)
- [Changelog](CHANGELOG.md)
- [Issues](https://github.com/yourusername/stripe-payment-wrapper/issues)
- [NPM Package](https://www.npmjs.com/package/stripe-payment-wrapper)

## 🙏 Acknowledgments

Built with:
- [Stripe Node.js SDK](https://github.com/stripe/stripe-node)
- [TypeScript](https://www.typescriptlang.org/)

## ⭐ Support

If this project helped you, please give it a ⭐️!

---

Made with ❤️ by the community

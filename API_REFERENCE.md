# 📚 API Reference

Complete API documentation for Stripe Payment Wrapper.

## Table of Contents

- [Configuration](#configuration)
- [Payment Methods](#payment-methods)
- [Customer Methods](#customer-methods)
- [Payment Method Management](#payment-method-management)
- [Subscription Methods](#subscription-methods)
- [Invoice Methods](#invoice-methods)
- [Checkout Methods](#checkout-methods)
- [Webhook Methods](#webhook-methods)
- [Error Handling](#error-handling)

---

## Configuration

### `new StripePayment(config)`

Initialize the Stripe Payment Wrapper.

**Parameters:**
- `config.secretKey` (string, required) - Your Stripe secret key
- `config.webhookSecret` (string, optional) - Webhook signing secret
- `config.apiVersion` (string, optional) - Stripe API version (default: '2023-10-16')
- `config.maxRetries` (number, optional) - Max retry attempts (default: 3)
- `config.timeout` (number, optional) - Request timeout in ms (default: 30000)
- `config.enableLogging` (boolean, optional) - Enable debug logging (default: false)
- `config.testMode` (boolean, optional) - Test mode flag (default: false)

**Example:**
```typescript
const stripe = new StripePayment({
  secretKey: 'sk_test_xxx',
  webhookSecret: 'whsec_xxx',
  enableLogging: true
});
```

---

## Payment Methods

### `createPayment(options)`

Create a payment intent.

**Parameters:**
- `options.amount` (number, required) - Amount in cents
- `options.currency` (string, required) - Currency code (e.g., 'usd')
- `options.customerEmail` (string, optional) - Customer email
- `options.customerId` (string, optional) - Existing customer ID
- `options.description` (string, optional) - Payment description
- `options.metadata` (object, optional) - Custom metadata
- `options.receiptEmail` (string, optional) - Email for receipt
- `options.paymentMethodId` (string, optional) - Payment method ID
- `options.captureMethod` ('automatic' | 'manual', optional) - Capture method
- `options.confirmationMethod` ('automatic' | 'manual', optional) - Confirmation method
- `options.returnUrl` (string, optional) - Return URL for redirect payments

**Returns:** `Promise<Stripe.PaymentIntent>`

**Example:**
```typescript
const payment = await stripe.createPayment({
  amount: 2999,
  currency: 'usd',
  customerEmail: 'user@example.com',
  description: 'Premium Plan',
  metadata: { orderId: '12345' }
});
```

### `capturePayment(paymentIntentId, options?)`

Capture a payment intent (for manual capture).

**Parameters:**
- `paymentIntentId` (string, required) - Payment intent ID
- `options.amount` (number, optional) - Amount to capture (defaults to full amount)

**Returns:** `Promise<Stripe.PaymentIntent>`

**Example:**
```typescript
await stripe.capturePayment('pi_xxx', { amount: 2000 });
```

### `refundPayment(paymentIntentId, options?)`

Refund a payment.

**Parameters:**
- `paymentIntentId` (string, required) - Payment intent ID
- `options.amount` (number, optional) - Amount to refund (defaults to full amount)
- `options.reason` ('duplicate' | 'fraudulent' | 'requested_by_customer', optional) - Refund reason
- `options.metadata` (object, optional) - Custom metadata

**Returns:** `Promise<Stripe.Refund>`

**Example:**
```typescript
await stripe.refundPayment('pi_xxx', {
  amount: 1000,
  reason: 'requested_by_customer'
});
```

### `getPayment(paymentIntentId)`

Retrieve a payment intent.

**Parameters:**
- `paymentIntentId` (string, required) - Payment intent ID

**Returns:** `Promise<Stripe.PaymentIntent>`

---

## Customer Methods

### `createCustomer(options)`

Create a new customer.

**Parameters:**
- `options.email` (string, required) - Customer email
- `options.name` (string, optional) - Customer name
- `options.phone` (string, optional) - Customer phone
- `options.metadata` (object, optional) - Custom metadata
- `options.paymentMethod` (string, optional) - Default payment method ID
- `options.shipping` (object, optional) - Shipping address
- `options.address` (object, optional) - Billing address

**Returns:** `Promise<Stripe.Customer>`

**Example:**
```typescript
const customer = await stripe.createCustomer({
  email: 'user@example.com',
  name: 'John Doe',
  metadata: { userId: '123' }
});
```

### `getCustomer(customerId)`

Retrieve a customer.

**Parameters:**
- `customerId` (string, required) - Customer ID

**Returns:** `Promise<Stripe.Customer>`

### `updateCustomer(customerId, updates)`

Update a customer.

**Parameters:**
- `customerId` (string, required) - Customer ID
- `updates` (object, required) - Fields to update

**Returns:** `Promise<Stripe.Customer>`

### `deleteCustomer(customerId)`

Delete a customer.

**Parameters:**
- `customerId` (string, required) - Customer ID

**Returns:** `Promise<Stripe.DeletedCustomer>`

### `getCustomerPayments(customerId, options?)`

Get customer's payment history.

**Parameters:**
- `customerId` (string, required) - Customer ID
- `options.limit` (number, optional) - Number of results (default: 10)
- `options.startingAfter` (string, optional) - Pagination cursor
- `options.endingBefore` (string, optional) - Pagination cursor

**Returns:** `Promise<Stripe.ApiList<Stripe.PaymentIntent>>`

---

## Payment Method Management

### `addPaymentMethod(options)`

Add a payment method to a customer.

**Parameters:**
- `options.customerId` (string, required) - Customer ID
- `options.type` ('card' | 'us_bank_account' | 'sepa_debit', required) - Payment method type
- `options.card` (object, optional) - Card details
  - `token` (string) - Card token from Stripe.js
  - `number` (string) - Card number
  - `expMonth` (number) - Expiration month
  - `expYear` (number) - Expiration year
  - `cvc` (string) - Security code

**Returns:** `Promise<Stripe.PaymentMethod>`

**Example:**
```typescript
const paymentMethod = await stripe.addPaymentMethod({
  customerId: 'cus_xxx',
  type: 'card',
  card: { token: 'tok_visa' }
});
```

### `setDefaultPaymentMethod(customerId, paymentMethodId)`

Set default payment method for a customer.

**Parameters:**
- `customerId` (string, required) - Customer ID
- `paymentMethodId` (string, required) - Payment method ID

**Returns:** `Promise<Stripe.Customer>`

### `listPaymentMethods(customerId, type?)`

List customer's payment methods.

**Parameters:**
- `customerId` (string, required) - Customer ID
- `type` ('card' | 'us_bank_account', optional) - Payment method type (default: 'card')

**Returns:** `Promise<Stripe.ApiList<Stripe.PaymentMethod>>`

### `detachPaymentMethod(paymentMethodId)`

Remove a payment method from a customer.

**Parameters:**
- `paymentMethodId` (string, required) - Payment method ID

**Returns:** `Promise<Stripe.PaymentMethod>`

---

## Subscription Methods

### `createSubscription(options)`

Create a subscription.

**Parameters:**
- `options.customerId` (string, required) - Customer ID
- `options.priceId` (string, required) - Price ID
- `options.trialDays` (number, optional) - Trial period in days
- `options.coupon` (string, optional) - Coupon code
- `options.metadata` (object, optional) - Custom metadata
- `options.defaultPaymentMethod` (string, optional) - Default payment method
- `options.prorationBehavior` (string, optional) - Proration behavior
- `options.collectionMethod` (string, optional) - Collection method
- `options.daysUntilDue` (number, optional) - Days until due (for invoices)

**Returns:** `Promise<Stripe.Subscription>`

**Example:**
```typescript
const subscription = await stripe.createSubscription({
  customerId: 'cus_xxx',
  priceId: 'price_xxx',
  trialDays: 14,
  metadata: { plan: 'premium' }
});
```

### `getSubscription(subscriptionId)`

Retrieve a subscription.

**Parameters:**
- `subscriptionId` (string, required) - Subscription ID

**Returns:** `Promise<Stripe.Subscription>`

### `updateSubscription(subscriptionId, options)`

Update a subscription.

**Parameters:**
- `subscriptionId` (string, required) - Subscription ID
- `options.priceId` (string, optional) - New price ID
- `options.prorationBehavior` (string, optional) - Proration behavior
- `options.metadata` (object, optional) - Custom metadata
- `options.cancelAtPeriodEnd` (boolean, optional) - Cancel at period end
- `options.defaultPaymentMethod` (string, optional) - Default payment method

**Returns:** `Promise<Stripe.Subscription>`

### `cancelSubscription(subscriptionId, options?)`

Cancel a subscription.

**Parameters:**
- `subscriptionId` (string, required) - Subscription ID
- `options.cancelAtPeriodEnd` (boolean, optional) - Cancel at period end (default: false)
- `options.prorate` (boolean, optional) - Prorate cancellation
- `options.invoiceNow` (boolean, optional) - Create invoice immediately

**Returns:** `Promise<Stripe.Subscription>`

### `pauseSubscription(subscriptionId, options?)`

Pause a subscription.

**Parameters:**
- `subscriptionId` (string, required) - Subscription ID
- `options.resumeAt` (number, optional) - Unix timestamp to resume
- `options.behavior` (string, optional) - Pause behavior

**Returns:** `Promise<Stripe.Subscription>`

### `resumeSubscription(subscriptionId)`

Resume a paused subscription.

**Parameters:**
- `subscriptionId` (string, required) - Subscription ID

**Returns:** `Promise<Stripe.Subscription>`

### `listSubscriptions(customerId, options?)`

List customer's subscriptions.

**Parameters:**
- `customerId` (string, required) - Customer ID
- `options.limit` (number, optional) - Number of results
- `options.startingAfter` (string, optional) - Pagination cursor
- `options.endingBefore` (string, optional) - Pagination cursor

**Returns:** `Promise<Stripe.ApiList<Stripe.Subscription>>`

---

## Invoice Methods

### `createInvoice(options)`

Create an invoice.

**Parameters:**
- `options.customerId` (string, required) - Customer ID
- `options.items` (array, required) - Invoice items
  - `priceId` (string) - Price ID
  - `quantity` (number) - Quantity
  - `description` (string, optional) - Item description
- `options.daysUntilDue` (number, optional) - Days until due
- `options.autoAdvance` (boolean, optional) - Auto-advance invoice
- `options.collectionMethod` (string, optional) - Collection method
- `options.description` (string, optional) - Invoice description
- `options.metadata` (object, optional) - Custom metadata

**Returns:** `Promise<Stripe.Invoice>`

### `sendInvoice(invoiceId)`

Send an invoice to customer.

**Parameters:**
- `invoiceId` (string, required) - Invoice ID

**Returns:** `Promise<Stripe.Invoice>`

### `getInvoicePdf(invoiceId)`

Get invoice PDF URL.

**Parameters:**
- `invoiceId` (string, required) - Invoice ID

**Returns:** `Promise<string | null>`

### `finalizeInvoice(invoiceId)`

Finalize an invoice.

**Parameters:**
- `invoiceId` (string, required) - Invoice ID

**Returns:** `Promise<Stripe.Invoice>`

### `payInvoice(invoiceId)`

Pay an invoice.

**Parameters:**
- `invoiceId` (string, required) - Invoice ID

**Returns:** `Promise<Stripe.Invoice>`

---

## Checkout Methods

### `createCheckoutSession(options)`

Create a checkout session.

**Parameters:**
- `options.priceId` (string, required) - Price ID
- `options.successUrl` (string, required) - Success redirect URL
- `options.cancelUrl` (string, required) - Cancel redirect URL
- `options.customerEmail` (string, optional) - Customer email
- `options.customerId` (string, optional) - Customer ID
- `options.mode` ('payment' | 'subscription' | 'setup', optional) - Checkout mode
- `options.trialDays` (number, optional) - Trial days (for subscriptions)
- `options.quantity` (number, optional) - Quantity (default: 1)
- `options.metadata` (object, optional) - Custom metadata
- `options.allowPromotionCodes` (boolean, optional) - Allow promo codes

**Returns:** `Promise<Stripe.Checkout.Session>`

**Example:**
```typescript
const session = await stripe.createCheckoutSession({
  priceId: 'price_xxx',
  successUrl: 'https://example.com/success',
  cancelUrl: 'https://example.com/cancel',
  mode: 'subscription',
  trialDays: 7
});
// Redirect to session.url
```

### `createPaymentLink(options)`

Create a reusable payment link.

**Parameters:**
- `options.priceId` (string, required) - Price ID
- `options.quantity` (number, optional) - Quantity
- `options.metadata` (object, optional) - Custom metadata
- `options.afterCompletion` (object, optional) - After completion behavior

**Returns:** `Promise<Stripe.PaymentLink>`

---

## Webhook Methods

### `handleWebhook(payload, signature)`

Handle and verify a webhook event.

**Parameters:**
- `payload` (string | Buffer, required) - Raw request body
- `signature` (string, required) - Stripe-Signature header value

**Returns:** `Promise<Stripe.Event>`

**Example:**
```typescript
app.post('/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const event = await stripe.handleWebhook(
      req.body,
      req.headers['stripe-signature']
    );
    res.json({ received: true });
  }
);
```

### `on(eventType, handler)`

Register an event handler.

**Parameters:**
- `eventType` (string, required) - Stripe event type
- `handler` (function, required) - Event handler function

**Example:**
```typescript
stripe.on('payment_intent.succeeded', async (event) => {
  console.log('Payment succeeded:', event.data.object);
});
```

### `off(eventType, handler)`

Remove an event handler.

**Parameters:**
- `eventType` (string, required) - Stripe event type
- `handler` (function, required) - Event handler function to remove

### `webhookHandler()`

Get Express middleware for webhook handling.

**Returns:** `(req, res) => Promise<void>`

**Example:**
```typescript
app.post('/webhooks/stripe',
  express.raw({ type: 'application/json' }),
  stripe.webhookHandler()
);
```

---

## Error Handling

### `StripePaymentError`

Custom error class for Stripe-related errors.

**Properties:**
- `message` (string) - Error message
- `type` (string) - Error type
- `code` (string) - Error code
- `statusCode` (number) - HTTP status code
- `raw` (any) - Raw error data

**Methods:**

#### `getUserMessage()`

Get user-friendly error message.

**Returns:** `string`

#### `isCardError()`

Check if error is a card error.

**Returns:** `boolean`

#### `isInvalidRequestError()`

Check if error is an invalid request error.

**Returns:** `boolean`

#### `isAPIError()`

Check if error is an API error.

**Returns:** `boolean`

#### `isAuthenticationError()`

Check if error is an authentication error.

**Returns:** `boolean`

#### `isRateLimitError()`

Check if error is a rate limit error.

**Returns:** `boolean`

**Example:**
```typescript
try {
  await stripe.createPayment({ ... });
} catch (error) {
  if (error instanceof StripePaymentError) {
    console.log('Type:', error.type);
    console.log('Code:', error.code);
    console.log('User message:', error.getUserMessage());
    
    if (error.isCardError()) {
      // Handle card errors
    }
  }
}
```

---

## Utility Methods

### `getStripeInstance()`

Get the underlying Stripe SDK instance for advanced usage.

**Returns:** `Stripe`

**Example:**
```typescript
const stripeSDK = stripe.getStripeInstance();
// Use native Stripe SDK methods
const balance = await stripeSDK.balance.retrieve();
```

---

## Common Event Types

Webhook event types you can listen for:

- `payment_intent.succeeded` - Payment succeeded
- `payment_intent.payment_failed` - Payment failed
- `customer.created` - Customer created
- `customer.updated` - Customer updated
- `customer.deleted` - Customer deleted
- `customer.subscription.created` - Subscription created
- `customer.subscription.updated` - Subscription updated
- `customer.subscription.deleted` - Subscription canceled
- `invoice.created` - Invoice created
- `invoice.finalized` - Invoice finalized
- `invoice.payment_succeeded` - Invoice paid
- `invoice.payment_failed` - Invoice payment failed
- `checkout.session.completed` - Checkout completed
- `charge.refunded` - Charge refunded

---

For more information, see the [Stripe API Documentation](https://stripe.com/docs/api).

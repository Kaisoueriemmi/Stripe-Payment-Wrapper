# 🎬 Running the Demo

This guide shows you how to run the Stripe Payment Wrapper demo.

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Stripe Account** (free test account)
3. **Stripe Test API Key**

## Quick Start

### Step 1: Get Your Stripe Test Key

1. Go to https://dashboard.stripe.com/test/apikeys
2. Copy your **Secret key** (starts with `sk_test_`)

### Step 2: Create .env File

Create a `.env` file in the project root:

```bash
STRIPE_SECRET_KEY=sk_test_your_key_here
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Run the Demo

```bash
npm start
```

Or directly:

```bash
npm run demo
```

## What the Demo Does

The demo script will:

1. ✅ Initialize the Stripe Payment Wrapper
2. ✅ Create a test customer
3. ✅ Create a payment intent ($29.99)
4. ✅ Retrieve the payment
5. ✅ List customer payments
6. ✅ Update customer information
7. ✅ Display summary and next steps

## Expected Output

You should see colorful console output showing each step:

```
🎬 Starting Stripe Payment Wrapper Demo...
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

============================================================
🚀 Initializing Stripe Payment Wrapper
============================================================

✅ Stripe Payment Wrapper initialized successfully!

============================================================
👤 Demo 1: Creating a Customer
============================================================

✅ Customer created: cus_xxxxx
   Email: demo@example.com
   Name: Demo User

... and so on
```

## Troubleshooting

### Error: STRIPE_SECRET_KEY not found

Make sure you created a `.env` file with your Stripe test key:

```bash
STRIPE_SECRET_KEY=sk_test_your_actual_key_here
```

### Error: Invalid API Key

- Make sure you're using a **test** key (starts with `sk_test_`)
- Check that you copied the entire key
- Verify the key is active in your Stripe Dashboard

### Error: Module not found

Run `npm install` to install all dependencies.

## View Results in Stripe Dashboard

After running the demo, you can see the created data in your Stripe Dashboard:

- **Customers**: https://dashboard.stripe.com/test/customers
- **Payments**: https://dashboard.stripe.com/test/payments

## Next Steps

1. **Explore Examples**: Check the `examples/` folder for more use cases
2. **Read Documentation**: See `API_REFERENCE.md` for complete API docs
3. **Build Your Integration**: Use the wrapper in your own project

## Clean Up Test Data

To delete test data from your Stripe Dashboard:

1. Go to https://dashboard.stripe.com/test/customers
2. Select and delete test customers
3. Or use the Stripe CLI: `stripe customers delete cus_xxxxx`

---

**Happy coding!** 🚀

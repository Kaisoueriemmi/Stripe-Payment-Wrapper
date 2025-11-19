/**
 * Example: Customer portal
 * 
 * This example demonstrates how to build a customer portal
 * for managing subscriptions and payment methods.
 */

import express from 'express';
import { StripePayment, StripePaymentError } from '../src';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());

const stripe = new StripePayment({
    secretKey: process.env.STRIPE_SECRET_KEY!,
    enableLogging: true,
});

// Get customer details
app.get('/api/customer/:customerId', async (req, res) => {
    try {
        const customer = await stripe.getCustomer(req.params.customerId);
        res.json(customer);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Get customer subscriptions
app.get('/api/customer/:customerId/subscriptions', async (req, res) => {
    try {
        const subscriptions = await stripe.listSubscriptions(req.params.customerId);
        res.json(subscriptions);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Get customer payment methods
app.get('/api/customer/:customerId/payment-methods', async (req, res) => {
    try {
        const paymentMethods = await stripe.listPaymentMethods(req.params.customerId);
        res.json(paymentMethods);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Get customer payment history
app.get('/api/customer/:customerId/payments', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit as string) || 10;
        const payments = await stripe.getCustomerPayments(req.params.customerId, { limit });
        res.json(payments);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Update customer
app.patch('/api/customer/:customerId', async (req, res) => {
    try {
        const customer = await stripe.updateCustomer(req.params.customerId, req.body);
        res.json(customer);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Add payment method
app.post('/api/customer/:customerId/payment-methods', async (req, res) => {
    try {
        const paymentMethod = await stripe.addPaymentMethod({
            customerId: req.params.customerId,
            ...req.body,
        });
        res.json(paymentMethod);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Set default payment method
app.post('/api/customer/:customerId/default-payment-method', async (req, res) => {
    try {
        const { paymentMethodId } = req.body;
        const customer = await stripe.setDefaultPaymentMethod(
            req.params.customerId,
            paymentMethodId
        );
        res.json(customer);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Remove payment method
app.delete('/api/payment-methods/:paymentMethodId', async (req, res) => {
    try {
        const paymentMethod = await stripe.detachPaymentMethod(req.params.paymentMethodId);
        res.json(paymentMethod);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Update subscription
app.patch('/api/subscriptions/:subscriptionId', async (req, res) => {
    try {
        const subscription = await stripe.updateSubscription(req.params.subscriptionId, req.body);
        res.json(subscription);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Cancel subscription
app.post('/api/subscriptions/:subscriptionId/cancel', async (req, res) => {
    try {
        const { cancelAtPeriodEnd = true } = req.body;
        const subscription = await stripe.cancelSubscription(req.params.subscriptionId, {
            cancelAtPeriodEnd,
        });
        res.json(subscription);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Pause subscription
app.post('/api/subscriptions/:subscriptionId/pause', async (req, res) => {
    try {
        const subscription = await stripe.pauseSubscription(req.params.subscriptionId, req.body);
        res.json(subscription);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Resume subscription
app.post('/api/subscriptions/:subscriptionId/resume', async (req, res) => {
    try {
        const subscription = await stripe.resumeSubscription(req.params.subscriptionId);
        res.json(subscription);
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Create checkout session for plan change
app.post('/api/checkout/session', async (req, res) => {
    try {
        const session = await stripe.createCheckoutSession(req.body);
        res.json({ url: session.url });
    } catch (error) {
        if (error instanceof StripePaymentError) {
            res.status(400).json({ error: error.getUserMessage() });
        } else {
            res.status(500).json({ error: 'Internal server error' });
        }
    }
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.listen(PORT, () => {
    console.log(`🚀 Customer portal API running on port ${PORT}`);
    console.log('\nAvailable endpoints:');
    console.log('GET    /api/customer/:customerId');
    console.log('PATCH  /api/customer/:customerId');
    console.log('GET    /api/customer/:customerId/subscriptions');
    console.log('GET    /api/customer/:customerId/payment-methods');
    console.log('GET    /api/customer/:customerId/payments');
    console.log('POST   /api/customer/:customerId/payment-methods');
    console.log('POST   /api/customer/:customerId/default-payment-method');
    console.log('DELETE /api/payment-methods/:paymentMethodId');
    console.log('PATCH  /api/subscriptions/:subscriptionId');
    console.log('POST   /api/subscriptions/:subscriptionId/cancel');
    console.log('POST   /api/subscriptions/:subscriptionId/pause');
    console.log('POST   /api/subscriptions/:subscriptionId/resume');
    console.log('POST   /api/checkout/session');
});

export default app;

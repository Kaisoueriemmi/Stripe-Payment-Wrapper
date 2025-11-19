import Stripe from 'stripe';
import { StripePaymentError } from './errors';
import {
    StripePaymentConfig,
    CreatePaymentOptions,
    CreateSubscriptionOptions,
    UpdateSubscriptionOptions,
    CancelSubscriptionOptions,
    CreateCustomerOptions,
    AddPaymentMethodOptions,
    RefundOptions,
    CapturePaymentOptions,
    CreateInvoiceOptions,
    CreateCheckoutSessionOptions,
    CreatePaymentLinkOptions,
    PauseSubscriptionOptions,
    ListOptions,
    WebhookEventHandler,
} from './types';

/**
 * StripePayment - A simplified wrapper for Stripe payments
 */
export class StripePayment {
    private stripe: Stripe;
    private webhookSecret?: string;
    private enableLogging: boolean;
    private eventHandlers: Map<string, WebhookEventHandler[]>;

    constructor(config: StripePaymentConfig) {
        if (!config.secretKey) {
            throw new StripePaymentError(
                'Stripe secret key is required',
                'invalid_request_error',
                'missing_secret_key'
            );
        }

        this.stripe = new Stripe(config.secretKey, {
            apiVersion: (config.apiVersion as any) || '2023-10-16',
            maxNetworkRetries: config.maxRetries || 3,
            timeout: config.timeout || 30000,
            typescript: true,
        });

        this.webhookSecret = config.webhookSecret;
        this.enableLogging = config.enableLogging || false;
        this.eventHandlers = new Map();

        if (this.enableLogging) {
            console.log('StripePayment initialized', {
                testMode: config.testMode,
                apiVersion: config.apiVersion || '2023-10-16',
            });
        }
    }

    /**
     * Log messages if logging is enabled
     */
    private log(message: string, data?: any): void {
        if (this.enableLogging) {
            console.log(`[StripePayment] ${message}`, data || '');
        }
    }

    /**
     * Handle Stripe errors
     */
    private handleError(error: any): never {
        this.log('Error occurred', error);

        if (error instanceof StripePaymentError) {
            throw error;
        }

        if (error.type) {
            throw StripePaymentError.fromStripeError(error);
        }

        throw new StripePaymentError(
            error.message || 'An unknown error occurred',
            'unknown_error'
        );
    }

    // ==================== PAYMENT METHODS ====================

    /**
     * Create a payment intent
     */
    async createPayment(options: CreatePaymentOptions): Promise<Stripe.PaymentIntent> {
        try {
            this.log('Creating payment', options);

            const params: Stripe.PaymentIntentCreateParams = {
                amount: options.amount,
                currency: options.currency,
                description: options.description,
                metadata: options.metadata,
                receipt_email: options.receiptEmail,
                capture_method: options.captureMethod || 'automatic',
                confirmation_method: options.confirmationMethod || 'automatic',
            };

            if (options.customerId) {
                params.customer = options.customerId;
            }

            if (options.paymentMethodId) {
                params.payment_method = options.paymentMethodId;
            }

            if (options.returnUrl) {
                params.return_url = options.returnUrl;
            }

            const paymentIntent = await this.stripe.paymentIntents.create(params);
            this.log('Payment created', { id: paymentIntent.id });

            return paymentIntent;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Capture a payment intent
     */
    async capturePayment(
        paymentIntentId: string,
        options?: CapturePaymentOptions
    ): Promise<Stripe.PaymentIntent> {
        try {
            this.log('Capturing payment', { paymentIntentId, options });

            const params: Stripe.PaymentIntentCaptureParams = {};
            if (options?.amount) {
                params.amount_to_capture = options.amount;
            }

            const paymentIntent = await this.stripe.paymentIntents.capture(paymentIntentId, params);
            this.log('Payment captured', { id: paymentIntent.id });

            return paymentIntent;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Refund a payment
     */
    async refundPayment(paymentIntentId: string, options?: RefundOptions): Promise<Stripe.Refund> {
        try {
            this.log('Refunding payment', { paymentIntentId, options });

            const params: Stripe.RefundCreateParams = {
                payment_intent: paymentIntentId,
            };

            if (options?.amount) {
                params.amount = options.amount;
            }

            if (options?.reason) {
                params.reason = options.reason;
            }

            if (options?.metadata) {
                params.metadata = options.metadata;
            }

            const refund = await this.stripe.refunds.create(params);
            this.log('Payment refunded', { id: refund.id });

            return refund;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Get payment intent by ID
     */
    async getPayment(paymentIntentId: string): Promise<Stripe.PaymentIntent> {
        try {
            return await this.stripe.paymentIntents.retrieve(paymentIntentId);
        } catch (error) {
            this.handleError(error);
        }
    }

    // ==================== CUSTOMER METHODS ====================

    /**
     * Create a customer
     */
    async createCustomer(options: CreateCustomerOptions): Promise<Stripe.Customer> {
        try {
            this.log('Creating customer', options);

            const params: Stripe.CustomerCreateParams = {
                email: options.email,
                name: options.name,
                phone: options.phone,
                metadata: options.metadata,
                payment_method: options.paymentMethod,
                shipping: options.shipping,
                address: options.address,
            };

            const customer = await this.stripe.customers.create(params);
            this.log('Customer created', { id: customer.id });

            return customer;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Get customer by ID
     */
    async getCustomer(customerId: string): Promise<Stripe.Customer> {
        try {
            const customer = await this.stripe.customers.retrieve(customerId);
            if (customer.deleted) {
                throw new StripePaymentError('Customer has been deleted', 'invalid_request_error');
            }
            return customer as Stripe.Customer;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Update customer
     */
    async updateCustomer(
        customerId: string,
        updates: Partial<CreateCustomerOptions>
    ): Promise<Stripe.Customer> {
        try {
            this.log('Updating customer', { customerId, updates });

            const customer = await this.stripe.customers.update(customerId, updates as any);
            this.log('Customer updated', { id: customer.id });

            return customer;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Delete customer
     */
    async deleteCustomer(customerId: string): Promise<Stripe.DeletedCustomer> {
        try {
            this.log('Deleting customer', { customerId });
            return await this.stripe.customers.del(customerId);
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Get customer payments
     */
    async getCustomerPayments(
        customerId: string,
        options?: ListOptions
    ): Promise<Stripe.ApiList<Stripe.PaymentIntent>> {
        try {
            return await this.stripe.paymentIntents.list({
                customer: customerId,
                limit: options?.limit || 10,
                starting_after: options?.startingAfter,
                ending_before: options?.endingBefore,
            });
        } catch (error) {
            this.handleError(error);
        }
    }

    // ==================== PAYMENT METHOD METHODS ====================

    /**
     * Add payment method to customer
     */
    async addPaymentMethod(options: AddPaymentMethodOptions): Promise<Stripe.PaymentMethod> {
        try {
            this.log('Adding payment method', options);

            let paymentMethod: Stripe.PaymentMethod;

            if (options.type === 'card' && options.card?.token) {
                // Create from token
                paymentMethod = await this.stripe.paymentMethods.create({
                    type: 'card',
                    card: { token: options.card.token },
                });
            } else {
                // Create from raw details
                const params: Stripe.PaymentMethodCreateParams = {
                    type: options.type,
                };

                if (options.type === 'card' && options.card) {
                    const cardData: any = {};
                    if (options.card.number) cardData.number = options.card.number;
                    if (options.card.expMonth) cardData.exp_month = options.card.expMonth;
                    if (options.card.expYear) cardData.exp_year = options.card.expYear;
                    if (options.card.cvc) cardData.cvc = options.card.cvc;
                    params.card = cardData;
                }

                paymentMethod = await this.stripe.paymentMethods.create(params);
            }

            // Attach to customer
            await this.stripe.paymentMethods.attach(paymentMethod.id, {
                customer: options.customerId,
            });

            this.log('Payment method added', { id: paymentMethod.id });
            return paymentMethod;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Set default payment method for customer
     */
    async setDefaultPaymentMethod(
        customerId: string,
        paymentMethodId: string
    ): Promise<Stripe.Customer> {
        try {
            this.log('Setting default payment method', { customerId, paymentMethodId });

            return await this.stripe.customers.update(customerId, {
                invoice_settings: {
                    default_payment_method: paymentMethodId,
                },
            });
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * List customer payment methods
     */
    async listPaymentMethods(
        customerId: string,
        type: 'card' | 'us_bank_account' = 'card'
    ): Promise<Stripe.ApiList<Stripe.PaymentMethod>> {
        try {
            return await this.stripe.paymentMethods.list({
                customer: customerId,
                type,
            });
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Detach payment method from customer
     */
    async detachPaymentMethod(paymentMethodId: string): Promise<Stripe.PaymentMethod> {
        try {
            this.log('Detaching payment method', { paymentMethodId });
            return await this.stripe.paymentMethods.detach(paymentMethodId);
        } catch (error) {
            this.handleError(error);
        }
    }

    // ==================== SUBSCRIPTION METHODS ====================

    /**
     * Create a subscription
     */
    async createSubscription(
        options: CreateSubscriptionOptions
    ): Promise<Stripe.Subscription> {
        try {
            this.log('Creating subscription', options);

            const params: Stripe.SubscriptionCreateParams = {
                customer: options.customerId,
                items: [{ price: options.priceId }],
                metadata: options.metadata,
                proration_behavior: options.prorationBehavior,
                collection_method: options.collectionMethod,
            };

            if (options.trialDays) {
                params.trial_period_days = options.trialDays;
            }

            if (options.coupon) {
                params.coupon = options.coupon;
            }

            if (options.defaultPaymentMethod) {
                params.default_payment_method = options.defaultPaymentMethod;
            }

            if (options.daysUntilDue) {
                params.days_until_due = options.daysUntilDue;
            }

            const subscription = await this.stripe.subscriptions.create(params);
            this.log('Subscription created', { id: subscription.id });

            return subscription;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Get subscription by ID
     */
    async getSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
        try {
            return await this.stripe.subscriptions.retrieve(subscriptionId);
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Update subscription
     */
    async updateSubscription(
        subscriptionId: string,
        options: UpdateSubscriptionOptions
    ): Promise<Stripe.Subscription> {
        try {
            this.log('Updating subscription', { subscriptionId, options });

            const params: Stripe.SubscriptionUpdateParams = {
                metadata: options.metadata,
                proration_behavior: options.prorationBehavior,
                cancel_at_period_end: options.cancelAtPeriodEnd,
                default_payment_method: options.defaultPaymentMethod,
            };

            if (options.priceId) {
                const subscription = await this.stripe.subscriptions.retrieve(subscriptionId);
                params.items = [
                    {
                        id: subscription.items.data[0].id,
                        price: options.priceId,
                    },
                ];
            }

            const subscription = await this.stripe.subscriptions.update(subscriptionId, params);
            this.log('Subscription updated', { id: subscription.id });

            return subscription;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Cancel subscription
     */
    async cancelSubscription(
        subscriptionId: string,
        options?: CancelSubscriptionOptions
    ): Promise<Stripe.Subscription> {
        try {
            this.log('Canceling subscription', { subscriptionId, options });

            if (options?.cancelAtPeriodEnd) {
                return await this.stripe.subscriptions.update(subscriptionId, {
                    cancel_at_period_end: true,
                });
            }

            const params: Stripe.SubscriptionCancelParams = {
                prorate: options?.prorate,
                invoice_now: options?.invoiceNow,
            };

            const subscription = await this.stripe.subscriptions.cancel(subscriptionId, params);
            this.log('Subscription canceled', { id: subscription.id });

            return subscription;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Pause subscription
     */
    async pauseSubscription(
        subscriptionId: string,
        options?: PauseSubscriptionOptions
    ): Promise<Stripe.Subscription> {
        try {
            this.log('Pausing subscription', { subscriptionId, options });

            const pauseCollection: any = {
                behavior: options?.behavior || 'mark_uncollectible',
            };

            if (options?.resumeAt) {
                pauseCollection.resumes_at = options.resumeAt;
            }

            const params: Stripe.SubscriptionUpdateParams = {
                pause_collection: pauseCollection,
            };

            return await this.stripe.subscriptions.update(subscriptionId, params);
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Resume paused subscription
     */
    async resumeSubscription(subscriptionId: string): Promise<Stripe.Subscription> {
        try {
            this.log('Resuming subscription', { subscriptionId });

            return await this.stripe.subscriptions.update(subscriptionId, {
                pause_collection: null as any,
            });
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * List customer subscriptions
     */
    async listSubscriptions(
        customerId: string,
        options?: ListOptions
    ): Promise<Stripe.ApiList<Stripe.Subscription>> {
        try {
            return await this.stripe.subscriptions.list({
                customer: customerId,
                limit: options?.limit || 10,
                starting_after: options?.startingAfter,
                ending_before: options?.endingBefore,
            });
        } catch (error) {
            this.handleError(error);
        }
    }

    // ==================== INVOICE METHODS ====================

    /**
     * Create invoice
     */
    async createInvoice(options: CreateInvoiceOptions): Promise<Stripe.Invoice> {
        try {
            this.log('Creating invoice', options);

            // Create invoice items
            for (const item of options.items) {
                await this.stripe.invoiceItems.create({
                    customer: options.customerId,
                    price: item.priceId,
                    quantity: item.quantity,
                    description: item.description,
                });
            }

            // Create invoice
            const params: Stripe.InvoiceCreateParams = {
                customer: options.customerId,
                auto_advance: options.autoAdvance,
                collection_method: options.collectionMethod,
                description: options.description,
                metadata: options.metadata,
            };

            if (options.daysUntilDue) {
                params.days_until_due = options.daysUntilDue;
            }

            const invoice = await this.stripe.invoices.create(params);
            this.log('Invoice created', { id: invoice.id });

            return invoice;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Send invoice to customer
     */
    async sendInvoice(invoiceId: string): Promise<Stripe.Invoice> {
        try {
            this.log('Sending invoice', { invoiceId });
            return await this.stripe.invoices.sendInvoice(invoiceId);
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Get invoice PDF URL
     */
    async getInvoicePdf(invoiceId: string): Promise<string | null> {
        try {
            const invoice = await this.stripe.invoices.retrieve(invoiceId);
            return invoice.invoice_pdf || null;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Finalize invoice
     */
    async finalizeInvoice(invoiceId: string): Promise<Stripe.Invoice> {
        try {
            this.log('Finalizing invoice', { invoiceId });
            return await this.stripe.invoices.finalizeInvoice(invoiceId);
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Pay invoice
     */
    async payInvoice(invoiceId: string): Promise<Stripe.Invoice> {
        try {
            this.log('Paying invoice', { invoiceId });
            return await this.stripe.invoices.pay(invoiceId);
        } catch (error) {
            this.handleError(error);
        }
    }

    // ==================== CHECKOUT METHODS ====================

    /**
     * Create checkout session
     */
    async createCheckoutSession(
        options: CreateCheckoutSessionOptions
    ): Promise<Stripe.Checkout.Session> {
        try {
            this.log('Creating checkout session', options);

            const params: Stripe.Checkout.SessionCreateParams = {
                line_items: [
                    {
                        price: options.priceId,
                        quantity: options.quantity || 1,
                    },
                ],
                mode: options.mode || 'payment',
                success_url: options.successUrl,
                cancel_url: options.cancelUrl,
                metadata: options.metadata,
                allow_promotion_codes: options.allowPromotionCodes,
            };

            if (options.customerId) {
                params.customer = options.customerId;
            } else if (options.customerEmail) {
                params.customer_email = options.customerEmail;
            }

            if (options.mode === 'subscription' && options.trialDays) {
                params.subscription_data = {
                    trial_period_days: options.trialDays,
                };
            }

            const session = await this.stripe.checkout.sessions.create(params);
            this.log('Checkout session created', { id: session.id });

            return session;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Create payment link
     */
    async createPaymentLink(options: CreatePaymentLinkOptions): Promise<Stripe.PaymentLink> {
        try {
            this.log('Creating payment link', options);

            const params: Stripe.PaymentLinkCreateParams = {
                line_items: [
                    {
                        price: options.priceId,
                        quantity: options.quantity || 1,
                    },
                ],
                metadata: options.metadata,
                after_completion: options.afterCompletion,
            };

            const link = await this.stripe.paymentLinks.create(params);
            this.log('Payment link created', { id: link.id });

            return link;
        } catch (error) {
            this.handleError(error);
        }
    }

    // ==================== WEBHOOK METHODS ====================

    /**
     * Handle webhook event
     */
    async handleWebhook(payload: string | Buffer, signature: string): Promise<Stripe.Event> {
        try {
            if (!this.webhookSecret) {
                throw new StripePaymentError(
                    'Webhook secret not configured',
                    'invalid_request_error',
                    'missing_webhook_secret'
                );
            }

            const event = this.stripe.webhooks.constructEvent(payload, signature, this.webhookSecret);
            this.log('Webhook event received', { type: event.type, id: event.id });

            // Call registered handlers
            const handlers = this.eventHandlers.get(event.type) || [];
            for (const handler of handlers) {
                await handler(event);
            }

            return event;
        } catch (error) {
            this.handleError(error);
        }
    }

    /**
     * Register event handler
     */
    on(eventType: string, handler: WebhookEventHandler): void {
        if (!this.eventHandlers.has(eventType)) {
            this.eventHandlers.set(eventType, []);
        }
        this.eventHandlers.get(eventType)!.push(handler);
        this.log('Event handler registered', { eventType });
    }

    /**
     * Remove event handler
     */
    off(eventType: string, handler: WebhookEventHandler): void {
        const handlers = this.eventHandlers.get(eventType);
        if (handlers) {
            const index = handlers.indexOf(handler);
            if (index > -1) {
                handlers.splice(index, 1);
            }
        }
    }

    /**
     * Create webhook handler middleware for Express
     */
    webhookHandler(): (req: any, res: any) => Promise<void> {
        return async (req: any, res: any) => {
            try {
                const signature = req.headers['stripe-signature'];
                await this.handleWebhook(req.body, signature);
                res.json({ received: true });
            } catch (error: any) {
                this.log('Webhook error', error);
                res.status(400).send(`Webhook Error: ${error.message}`);
            }
        };
    }

    // ==================== UTILITY METHODS ====================

    /**
     * Get Stripe instance for advanced usage
     */
    getStripeInstance(): Stripe {
        return this.stripe;
    }
}

import Stripe from 'stripe';

/**
 * Configuration options for StripePayment
 */
export interface StripePaymentConfig {
    /** Stripe secret key (required) */
    secretKey: string;
    /** Webhook secret for signature verification */
    webhookSecret?: string;
    /** Stripe API version */
    apiVersion?: string;
    /** Maximum number of retries for failed requests */
    maxRetries?: number;
    /** Request timeout in milliseconds */
    timeout?: number;
    /** Enable debug logging */
    enableLogging?: boolean;
    /** Test mode flag */
    testMode?: boolean;
}

/**
 * Payment creation options
 */
export interface CreatePaymentOptions {
    /** Amount in cents */
    amount: number;
    /** Currency code (e.g., 'usd') */
    currency: string;
    /** Customer email */
    customerEmail?: string;
    /** Customer ID (if existing customer) */
    customerId?: string;
    /** Payment description */
    description?: string;
    /** Metadata object */
    metadata?: Record<string, string>;
    /** Email to send receipt to */
    receiptEmail?: string;
    /** Payment method ID */
    paymentMethodId?: string;
    /** Capture method: 'automatic' or 'manual' */
    captureMethod?: 'automatic' | 'manual';
    /** Confirmation method */
    confirmationMethod?: 'automatic' | 'manual';
    /** Return URL for redirect-based payments */
    returnUrl?: string;
}

/**
 * Subscription creation options
 */
export interface CreateSubscriptionOptions {
    /** Customer ID */
    customerId: string;
    /** Price ID */
    priceId: string;
    /** Trial period in days */
    trialDays?: number;
    /** Coupon code */
    coupon?: string;
    /** Metadata object */
    metadata?: Record<string, string>;
    /** Default payment method */
    defaultPaymentMethod?: string;
    /** Proration behavior */
    prorationBehavior?: 'create_prorations' | 'none' | 'always_invoice';
    /** Collection method */
    collectionMethod?: 'charge_automatically' | 'send_invoice';
    /** Days until due (for invoices) */
    daysUntilDue?: number;
}

/**
 * Subscription update options
 */
export interface UpdateSubscriptionOptions {
    /** New price ID */
    priceId?: string;
    /** Proration behavior */
    prorationBehavior?: 'create_prorations' | 'none' | 'always_invoice';
    /** Metadata updates */
    metadata?: Record<string, string>;
    /** Cancel at period end */
    cancelAtPeriodEnd?: boolean;
    /** Default payment method */
    defaultPaymentMethod?: string;
}

/**
 * Subscription cancellation options
 */
export interface CancelSubscriptionOptions {
    /** Cancel at period end or immediately */
    cancelAtPeriodEnd?: boolean;
    /** Prorate if canceling immediately */
    prorate?: boolean;
    /** Invoice now */
    invoiceNow?: boolean;
}

/**
 * Customer creation options
 */
export interface CreateCustomerOptions {
    /** Customer email */
    email: string;
    /** Customer name */
    name?: string;
    /** Customer phone */
    phone?: string;
    /** Metadata object */
    metadata?: Record<string, string>;
    /** Default payment method */
    paymentMethod?: string;
    /** Shipping address */
    shipping?: Stripe.CustomerCreateParams.Shipping;
    /** Billing address */
    address?: Stripe.AddressParam;
}

/**
 * Payment method options
 */
export interface AddPaymentMethodOptions {
    /** Customer ID */
    customerId: string;
    /** Payment method type */
    type: 'card' | 'us_bank_account' | 'sepa_debit';
    /** Card details (if type is 'card') */
    card?: {
        token?: string;
        number?: string;
        expMonth?: number;
        expYear?: number;
        cvc?: string;
    };
    /** Bank account details (if type is 'us_bank_account') */
    usBankAccount?: {
        accountNumber: string;
        routingNumber: string;
        accountHolderType: 'individual' | 'company';
    };
}

/**
 * Refund options
 */
export interface RefundOptions {
    /** Amount to refund (optional, defaults to full amount) */
    amount?: number;
    /** Reason for refund */
    reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
    /** Metadata */
    metadata?: Record<string, string>;
}

/**
 * Capture payment options
 */
export interface CapturePaymentOptions {
    /** Amount to capture (optional, defaults to full amount) */
    amount?: number;
}

/**
 * Invoice creation options
 */
export interface CreateInvoiceOptions {
    /** Customer ID */
    customerId: string;
    /** Invoice items */
    items: Array<{
        priceId: string;
        quantity: number;
        description?: string;
    }>;
    /** Days until due */
    daysUntilDue?: number;
    /** Auto-advance */
    autoAdvance?: boolean;
    /** Collection method */
    collectionMethod?: 'charge_automatically' | 'send_invoice';
    /** Description */
    description?: string;
    /** Metadata */
    metadata?: Record<string, string>;
}

/**
 * Checkout session options
 */
export interface CreateCheckoutSessionOptions {
    /** Price ID */
    priceId: string;
    /** Success URL */
    successUrl: string;
    /** Cancel URL */
    cancelUrl: string;
    /** Customer email */
    customerEmail?: string;
    /** Customer ID */
    customerId?: string;
    /** Mode: 'payment' or 'subscription' */
    mode?: 'payment' | 'subscription' | 'setup';
    /** Trial period in days (for subscriptions) */
    trialDays?: number;
    /** Quantity */
    quantity?: number;
    /** Metadata */
    metadata?: Record<string, string>;
    /** Allow promotion codes */
    allowPromotionCodes?: boolean;
}

/**
 * Payment link options
 */
export interface CreatePaymentLinkOptions {
    /** Price ID */
    priceId: string;
    /** Quantity */
    quantity?: number;
    /** Metadata */
    metadata?: Record<string, string>;
    /** After completion behavior */
    afterCompletion?: {
        type: 'redirect' | 'hosted_confirmation';
        redirect?: { url: string };
    };
}

/**
 * Pause subscription options
 */
export interface PauseSubscriptionOptions {
    /** Resume at timestamp */
    resumeAt?: number;
    /** Behavior: 'mark_uncollectible' | 'keep_as_draft' | 'void' */
    behavior?: 'mark_uncollectible' | 'keep_as_draft' | 'void';
}

/**
 * List options for pagination
 */
export interface ListOptions {
    /** Number of items to return */
    limit?: number;
    /** Starting after object ID */
    startingAfter?: string;
    /** Ending before object ID */
    endingBefore?: string;
}

/**
 * Webhook event handler function
 */
export type WebhookEventHandler = (event: Stripe.Event) => Promise<void> | void;

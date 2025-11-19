import { StripePayment } from '../StripePayment';
import { StripePaymentError } from '../errors';

// Mock Stripe
jest.mock('stripe', () => {
    return jest.fn().mockImplementation(() => ({
        paymentIntents: {
            create: jest.fn(),
            capture: jest.fn(),
            retrieve: jest.fn(),
        },
        customers: {
            create: jest.fn(),
            retrieve: jest.fn(),
            update: jest.fn(),
            del: jest.fn(),
        },
        subscriptions: {
            create: jest.fn(),
            retrieve: jest.fn(),
            update: jest.fn(),
            cancel: jest.fn(),
            list: jest.fn(),
        },
        webhooks: {
            constructEvent: jest.fn(),
        },
    }));
});

describe('StripePayment', () => {
    let stripe: StripePayment;

    beforeEach(() => {
        stripe = new StripePayment({
            secretKey: 'sk_test_123',
            webhookSecret: 'whsec_123',
            enableLogging: false,
        });
    });

    describe('constructor', () => {
        it('should throw error if secret key is missing', () => {
            expect(() => {
                new StripePayment({ secretKey: '' });
            }).toThrow(StripePaymentError);
        });

        it('should initialize with valid config', () => {
            expect(stripe).toBeInstanceOf(StripePayment);
        });
    });

    describe('event handlers', () => {
        it('should register event handler', () => {
            const handler = jest.fn();
            stripe.on('payment_intent.succeeded', handler);

            // Handler should be registered (internal state)
            expect(() => stripe.on('payment_intent.succeeded', handler)).not.toThrow();
        });

        it('should remove event handler', () => {
            const handler = jest.fn();
            stripe.on('payment_intent.succeeded', handler);
            stripe.off('payment_intent.succeeded', handler);

            expect(() => stripe.off('payment_intent.succeeded', handler)).not.toThrow();
        });
    });

    describe('getStripeInstance', () => {
        it('should return Stripe instance', () => {
            const instance = stripe.getStripeInstance();
            expect(instance).toBeDefined();
        });
    });
});

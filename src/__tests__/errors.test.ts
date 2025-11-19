import { StripePaymentError } from '../errors';

describe('StripePaymentError', () => {
    describe('constructor', () => {
        it('should create error with message and type', () => {
            const error = new StripePaymentError('Test error', 'test_error');

            expect(error.message).toBe('Test error');
            expect(error.type).toBe('test_error');
            expect(error.name).toBe('StripePaymentError');
        });

        it('should create error with all parameters', () => {
            const error = new StripePaymentError(
                'Test error',
                'card_error',
                'card_declined',
                402,
                { raw: 'data' }
            );

            expect(error.message).toBe('Test error');
            expect(error.type).toBe('card_error');
            expect(error.code).toBe('card_declined');
            expect(error.statusCode).toBe(402);
            expect(error.raw).toEqual({ raw: 'data' });
        });
    });

    describe('fromStripeError', () => {
        it('should create error from Stripe error object', () => {
            const stripeError = {
                message: 'Card declined',
                type: 'card_error',
                code: 'card_declined',
                statusCode: 402,
                raw: { test: 'data' }
            };

            const error = StripePaymentError.fromStripeError(stripeError);

            expect(error.message).toBe('Card declined');
            expect(error.type).toBe('card_error');
            expect(error.code).toBe('card_declined');
            expect(error.statusCode).toBe(402);
        });

        it('should handle minimal Stripe error', () => {
            const stripeError = {};
            const error = StripePaymentError.fromStripeError(stripeError);

            expect(error.message).toBe('An unknown Stripe error occurred');
            expect(error.type).toBe('stripe_error');
        });
    });

    describe('error type checks', () => {
        it('should identify card errors', () => {
            const error = new StripePaymentError('Test', 'card_error');
            expect(error.isCardError()).toBe(true);
            expect(error.isInvalidRequestError()).toBe(false);
        });

        it('should identify invalid request errors', () => {
            const error = new StripePaymentError('Test', 'invalid_request_error');
            expect(error.isInvalidRequestError()).toBe(true);
            expect(error.isCardError()).toBe(false);
        });

        it('should identify API errors', () => {
            const error = new StripePaymentError('Test', 'api_error');
            expect(error.isAPIError()).toBe(true);
        });

        it('should identify authentication errors', () => {
            const error = new StripePaymentError('Test', 'authentication_error');
            expect(error.isAuthenticationError()).toBe(true);
        });

        it('should identify rate limit errors', () => {
            const error = new StripePaymentError('Test', 'rate_limit_error');
            expect(error.isRateLimitError()).toBe(true);
        });
    });

    describe('getUserMessage', () => {
        it('should return user-friendly message for card_declined', () => {
            const error = new StripePaymentError('', 'card_error', 'card_declined');
            expect(error.getUserMessage()).toContain('card was declined');
        });

        it('should return user-friendly message for insufficient_funds', () => {
            const error = new StripePaymentError('', 'card_error', 'insufficient_funds');
            expect(error.getUserMessage()).toContain('insufficient funds');
        });

        it('should return user-friendly message for expired_card', () => {
            const error = new StripePaymentError('', 'card_error', 'expired_card');
            expect(error.getUserMessage()).toContain('expired');
        });

        it('should return user-friendly message for incorrect_cvc', () => {
            const error = new StripePaymentError('', 'card_error', 'incorrect_cvc');
            expect(error.getUserMessage()).toContain('security code');
        });

        it('should return user-friendly message for rate limit', () => {
            const error = new StripePaymentError('', 'rate_limit_error');
            expect(error.getUserMessage()).toContain('Too many requests');
        });

        it('should return user-friendly message for invalid request', () => {
            const error = new StripePaymentError('', 'invalid_request_error');
            expect(error.getUserMessage()).toContain('Invalid payment information');
        });

        it('should return generic message for unknown errors', () => {
            const error = new StripePaymentError('', 'unknown_error');
            expect(error.getUserMessage()).toContain('error occurred');
        });
    });
});

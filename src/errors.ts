/**
 * Custom error class for Stripe Payment Wrapper
 */
export class StripePaymentError extends Error {
    public readonly type: string;
    public readonly code?: string;
    public readonly statusCode?: number;
    public readonly raw?: unknown;

    constructor(
        message: string,
        type: string = 'stripe_error',
        code?: string,
        statusCode?: number,
        raw?: unknown
    ) {
        super(message);
        this.name = 'StripePaymentError';
        this.type = type;
        this.code = code;
        this.statusCode = statusCode;
        this.raw = raw;

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, StripePaymentError);
        }
    }

    /**
     * Create error from Stripe error object
     */
    static fromStripeError(error: any): StripePaymentError {
        return new StripePaymentError(
            error.message || 'An unknown Stripe error occurred',
            error.type || 'stripe_error',
            error.code,
            error.statusCode,
            error.raw
        );
    }

    /**
     * Check if error is a card error
     */
    isCardError(): boolean {
        return this.type === 'card_error';
    }

    /**
     * Check if error is an invalid request error
     */
    isInvalidRequestError(): boolean {
        return this.type === 'invalid_request_error';
    }

    /**
     * Check if error is an API error
     */
    isAPIError(): boolean {
        return this.type === 'api_error';
    }

    /**
     * Check if error is an authentication error
     */
    isAuthenticationError(): boolean {
        return this.type === 'authentication_error';
    }

    /**
     * Check if error is a rate limit error
     */
    isRateLimitError(): boolean {
        return this.type === 'rate_limit_error';
    }

    /**
     * Get user-friendly error message
     */
    getUserMessage(): string {
        if (this.isCardError()) {
            switch (this.code) {
                case 'card_declined':
                    return 'Your card was declined. Please try a different payment method.';
                case 'insufficient_funds':
                    return 'Your card has insufficient funds.';
                case 'expired_card':
                    return 'Your card has expired.';
                case 'incorrect_cvc':
                    return 'The security code is incorrect.';
                case 'processing_error':
                    return 'An error occurred while processing your card. Please try again.';
                default:
                    return 'There was an issue with your card. Please try a different payment method.';
            }
        }

        if (this.isRateLimitError()) {
            return 'Too many requests. Please try again in a moment.';
        }

        if (this.isInvalidRequestError()) {
            return 'Invalid payment information. Please check your details and try again.';
        }

        return 'An error occurred while processing your payment. Please try again.';
    }
}

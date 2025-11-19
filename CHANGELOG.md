# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2024-01-XX

### Added
- Initial release of Stripe Payment Wrapper
- Core payment functionality
  - Create payment intents
  - Capture payments
  - Refund payments (full and partial)
- Customer management
  - Create, update, delete customers
  - Get customer payment history
- Payment method management
  - Add payment methods (card, ACH, SEPA)
  - Set default payment method
  - List and detach payment methods
- Subscription management
  - Create subscriptions with trials
  - Update subscriptions (change plans)
  - Cancel subscriptions (immediate or at period end)
  - Pause and resume subscriptions
  - List customer subscriptions
- Invoice management
  - Create invoices
  - Send invoices
  - Get invoice PDFs
  - Finalize and pay invoices
- Checkout functionality
  - Create checkout sessions
  - Create payment links
- Webhook handling
  - Built-in webhook verification
  - Event handler registration
  - Express middleware support
- Error handling
  - Custom StripePaymentError class
  - User-friendly error messages
  - Comprehensive error types
- TypeScript support
  - Full type definitions
  - Type-safe API
- Examples
  - One-time payment
  - Subscription management
  - Webhook server
  - Customer portal
  - Usage-based billing
- Documentation
  - Comprehensive README
  - API documentation
  - Contributing guidelines
  - MIT License

### Security
- Webhook signature verification
- Secure API key handling

## [Unreleased]

### Planned
- Support for more payment methods (Klarna, Afterpay, etc.)
- Dispute management
- Payout management
- Connect (marketplace) support
- Tax calculation integration
- Fraud detection helpers
- Batch operations
- Caching layer
- Rate limiting helpers
- More examples and tutorials

---

[1.0.0]: https://github.com/yourusername/stripe-payment-wrapper/releases/tag/v1.0.0

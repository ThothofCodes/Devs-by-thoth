# MPESA STK Push Integration Guide

This document explains how to set up and use the IntaSend MPESA STK Push integration in the Devs-by-thoth application.

## Overview

The application integrates with IntaSend's API to facilitate MPESA payments using the STK Push method. When users submit service requests that require payment, they'll be prompted to complete the payment via their MPESA mobile app.

## Prerequisites

1. An IntaSend account with sandbox and/or production credentials
2. A Kenyan phone number for testing (if using sandbox)

## Setup

### 1. Obtain IntaSend Credentials

1. Sign up at [IntaSend](https://intasend.com/)
2. Navigate to your dashboard to get your:
   - Publishable Key
   - Secret Key

### 2. Configure Environment Variables

Add the following to your `.env` files:

```env
INTASEND_PUBLISHABLE_KEY=your_publishable_key_here
INTASEND_SECRET_KEY=your_secret_key_here
HOST_URL=http://localhost:3000 # Your website URL
```

### 3. Database Models

The integration uses the following MongoDB collections (via Mongoose in `apps/web/lib/models/`):

- `payments`: Stores payment transaction records with statuses
- `serviceRequests`: Extended with payment-related fields

## How It Works

### 1. Service Request Flow

1. User fills out service request form
2. On submission, the system determines if payment is required based on service type
3. If payment is required, a payment record is created in 'pending' status
4. User is presented with payment modal to enter phone number and other details
5. Upon payment initiation, IntaSend's STK Push is triggered
6. User receives prompt on their MPESA app to confirm payment
7. Payment status is updated based on callback from IntaSend

### 2. API Endpoints

All endpoints are Next.js Route Handlers in `apps/web/app/api/`:

- `POST /api/service-requests/:id/initiate-payment`: Initiates STK Push payment
- `POST /api/payments/callback`: Receives payment status updates from IntaSend
- `GET /api/admin/service-requests/:id/payments`: Lists payments for a service request (owner-only)

## Components

### 1. Payment Modal
The `MpesaPaymentModal` component handles the payment form and submission.

### 2. Payment Utilities
The `lib/payment.ts` file contains helper functions for initiating payments and checking status.

### 3. Data Models
- `apps/web/lib/models/payment.ts`: Payment database model
- `apps/web/lib/schemas/payment.ts`: Payment validation schemas

## Testing

### Sandbox Testing

1. Use IntaSend's sandbox environment with test credentials
2. Use a valid Safaricom test number (often provided by IntaSend)
3. The test number will receive STK push notifications during testing

### Setting Payment Amounts

Currently, payment amounts are hardcoded in the service request form. You should update this logic based on your actual pricing strategy:

```typescript
switch(values.serviceType) {
  case "business-registration":
    amount = 5000; // Adjust according to your pricing
    break;
  // ... other cases
}
```

## Security Considerations

1. The payment callback endpoint verifies transactions by matching API reference
2. Internal API communication is secured with the `INTERNAL_API_SECRET`
3. Phone numbers are validated before sending to IntaSend
4. All inputs are sanitized to prevent injection attacks

## Troubleshooting

### Common Issues

1. **Invalid phone number**: Ensure phone numbers are in international format (2547...)
2. **Authentication errors**: Verify your IntaSend credentials are correct
3. **Callback not received**: Ensure your callback URL is accessible from the internet
4. **Payment status not updating**: Check server logs for callback processing errors

### Debugging

Check server logs for errors during payment processing:

```bash
# For development
npm run dev

# For production logs
# Implementation depends on your hosting solution
```

## Production Deployment

Before deploying to production:

1. Switch to production IntaSend credentials
2. Ensure callback URLs are properly configured
3. Update HOST_URL to your production domain
4. Test the complete payment flow
5. Monitor payment callbacks for successful transaction processing
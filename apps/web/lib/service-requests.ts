interface ServiceRequestData {
  serviceType: string;
  name: string;
  email: string;
  phone?: string;
  details: string;
  attachmentNote?: string;
}

interface ServiceRequestResponse {
  success: boolean;
  message?: string;
  serviceRequestId?: string;
  requiresPayment?: boolean;
  paymentAmount?: number;
}

/**
 * Creates a service request via the Next.js Route Handler (BFF layer).
 * The Route Handler adds the internal secret when forwarding to the
 * backend API — the browser never sees it.
 */
export async function createServiceRequest(data: ServiceRequestData): Promise<ServiceRequestResponse> {
  try {
    const response = await fetch('/api/service-requests', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result.message || result.error || `HTTP error! status: ${response.status}`,
      };
    }

    return {
      success: true,
      serviceRequestId: result.id,
      requiresPayment: result.requiresPayment || false,
      paymentAmount: result.paymentAmount,
      message: 'Service request created successfully',
    };
  } catch (error) {
    console.error('Service request creation error:', error);
    return {
      success: false,
      message: error instanceof Error ? error.message : 'Unknown error occurred',
    };
  }
}

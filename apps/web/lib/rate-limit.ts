// Simple in-memory rate limiter for demo purposes
// In production, use Redis or similar for distributed rate limiting
const rateLimits = new Map<string, { count: number; resetTime: number }>();

export function checkRateLimit(key: string, maxAttempts: number, windowMs: number): boolean {
  const now = Date.now();
  const record = rateLimits.get(key);

  if (!record || now > record.resetTime) {
    // New window or expired record
    rateLimits.set(key, { count: 1, resetTime: now + windowMs });
    return true;
  }

  if (record.count >= maxAttempts) {
    return false; // Rate limit exceeded
  }

  // Increment count
  rateLimits.set(key, { count: record.count + 1, resetTime: record.resetTime });
  return true;
}

export function getClientIp(request: Request): string {
  // In a Next.js middleware/route handler context
  // This is a simplified implementation.
  // In production, you'd extract from headers like X-Forwarded-For, etc.
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
         request.headers.get('x-real-ip') || 
         'unknown';
}
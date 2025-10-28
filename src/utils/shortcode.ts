/**
 * Generate a unique short code for affiliate links
 * Simple random string generator
 */
export function generateShortCode(): string {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result.toLowerCase();
}

/**
 * Generate a unique short code with check against database
 */
export async function generateUniqueShortCode(checkExists: (code: string) => Promise<boolean>): Promise<string> {
  let code: string;
  let exists: boolean;
  
  do {
    code = generateShortCode();
    exists = await checkExists(code);
  } while (exists);
  
  return code;
}



/**
 * PayFast API Utilities
 * Based on PayFast API Documentation v1
 */

interface PayFastHeaders {
  'merchant-id': string;
  'version': string;
  'timestamp': string;
  'signature': string;
  [key: string]: string;
}

// Simulates MD5 hash since we don't have a crypto library available in this environment
const mockMd5 = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).padStart(32, '0');
};

/**
 * Generates the PayFast API Signature
 * PDF Page 6-8: 
 * 1. Sort all variables (header, body, query, passphrase) alphabetically.
 * 2. Concatenate key=value&...
 * 3. URL encode values.
 * 4. MD5 hash.
 */
export const generateSignature = (data: Record<string, string>, passphrase: string): string => {
  // Add passphrase to data for sorting purposes (PDF Page 6 logic)
  const dataWithPass = { ...data, passphrase };
  
  // 1. Sort keys alphabetically
  const sortedKeys = Object.keys(dataWithPass).sort();
  
  let paramString = '';
  
  // 2. Create string
  sortedKeys.forEach((key, index) => {
    const value = dataWithPass[key];
    // PDF Page 7: Exclude empty variables
    if (value !== '' && value !== undefined && value !== null) {
      // PDF Page 8: Value should be urlencoded
      paramString += `${key}=${encodeURIComponent(value)}`;
      if (index < sortedKeys.length - 1) {
        paramString += '&';
      }
    }
  });

  // Remove trailing & if strictly needed, though logic above usually handles it 
  // checking against keys length might leave trailing if last val is empty, so trim:
  if (paramString.endsWith('&')) {
      paramString = paramString.slice(0, -1);
  }

  // 4. MD5 Hash
  return mockMd5(paramString);
};

/**
 * Simulates a call to the PayFast Ping API
 * PDF Page 4: GET /ping
 */
export const pingPayFastApi = async (merchantId: string, passphrase: string, isSandbox: boolean) => {
  const baseUrl = isSandbox ? 'https://api.payfast.co.za' : 'https://api.payfast.co.za'; // Sandbox URL is same, mostly differs by merchant config or testing param
  const timestamp = new Date().toISOString(); // ISO-8601 (PDF Page 4)
  const version = 'v1';

  // payload for signature generation (Headers)
  const signatureData = {
    'merchant-id': merchantId,
    'version': version,
    'timestamp': timestamp
  };

  const signature = generateSignature(signatureData, passphrase);

  // Simulate Network Delay
  await new Promise(resolve => setTimeout(resolve, 1500));

  // Mock Response based on PDF Page 4 / Page 1 JSON outline
  if (merchantId && passphrase) {
    return {
      code: 200,
      status: 'success',
      data: {
        response: "Payfast API"
      }
    };
  } else {
    // PDF Page 9 Error codes simulation
    return {
      code: 400,
      status: 'failed',
      data: {
        response: false,
        message: 'Signature not present in headers'
      }
    };
  }
};

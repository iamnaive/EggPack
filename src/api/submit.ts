export interface SubmitRequest {
  address: string;
  score: number;
  seed: string;
  sig: string;
  nonce: string;
}

export async function submitScore(request: SubmitRequest): Promise<{ success: boolean; message?: string }> {
  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, message: error.message || 'Submission failed' };
    }

    const data = await response.json();
    return { success: true, message: data.message };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : 'Network error' };
  }
}

export function generateNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function createMessage(seed: string, score: number, nonce: string): string {
  return `${seed}|${score}|${nonce}`;
}

// Note: Actual wallet signing should be implemented using a Web3 library
// This is a placeholder for the signature generation
export async function signMessage(_message: string, _address: string): Promise<string> {
  // TODO: Implement actual wallet signing
  // Example with ethers.js:
  // const provider = new ethers.BrowserProvider(window.ethereum);
  // const signer = await provider.getSigner();
  // const signature = await signer.signMessage(message);
  // return signature;
  
  throw new Error('Wallet signing not implemented. Please connect a wallet library.');
}

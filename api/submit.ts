// Vercel serverless function example
// This is a placeholder structure for the API endpoint

import type { VercelRequest, VercelResponse } from '@vercel/node';

// This would need to be implemented with actual signature verification
// and database/Redis storage

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  const { address, score, seed, sig, nonce } = req.body;

  // Validate input
  if (!address || typeof score !== 'number' || !seed || !sig || !nonce) {
    return res.status(400).json({ message: 'Invalid request' });
  }

  // TODO: Implement signature verification
  // const message = `${seed}|${score}|${nonce}`;
  // const recoveredAddress = recoverAddress(sig, message);
  // if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
  //   return res.status(401).json({ message: 'Invalid signature' });
  // }

  // TODO: Validate seed matches current day
  // const daySeed = getDaySeed();
  // if (seed !== daySeed) {
  //   return res.status(400).json({ message: 'Invalid seed' });
  // }

  // TODO: Check theoretical cap
  // const cap = calculateTheoreticalCap(seed);
  // if (score > cap) {
  //   return res.status(400).json({ message: 'Score exceeds theoretical cap' });
  // }

  // TODO: Rate limiting and storage
  // Store in Redis/DB with address+seed as key
  // Only store if score is higher than existing

  res.status(200).json({ success: true, message: 'Score submitted' });
}

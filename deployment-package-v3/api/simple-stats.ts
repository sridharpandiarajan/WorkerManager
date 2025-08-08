import { VercelRequest, VercelResponse } from '@vercel/node';

export default function handler(req: VercelRequest, res: VercelResponse) {
  // Set headers immediately
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Return simple mock data to test if basic API works
  const mockStats = {
    totalWorkers: 50,
    activeCourses: 25,
    totalCertifications: 100,
    expiringSoon: 5
  };

  return res.status(200).json(mockStats);
}
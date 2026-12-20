import { getStats } from '../services/statsService.js';

export async function get(_req, res) {
  res.json(await getStats());
}

import { SEVERITIES, STATUSES } from '../config/constants.js';
import { Incident } from '../models/Incident.js';

const ACTIVE = { status: { $ne: 'resolved' } };

/** Turns [{ _id: 'open', count: 2 }] into { open: 2, investigating: 0, ... }. */
function toCounts(keys, groups) {
  const found = Object.fromEntries(groups.map((group) => [group._id, group.count]));
  return Object.fromEntries(keys.map((key) => [key, found[key] ?? 0]));
}

/** All dashboard numbers, calculated by MongoDB in a single query. */
export async function getStats() {
  const [result] = await Incident.aggregate([
    {
      $facet: {
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        activeBySeverity: [
          { $match: ACTIVE },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ],
        activeByService: [
          { $match: ACTIVE },
          { $group: { _id: '$service', count: { $sum: 1 } } },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 5 },
          { $lookup: { from: 'services', localField: '_id', foreignField: '_id', as: 'service' } },
          { $unwind: '$service' },
          { $project: { _id: 0, id: '$_id', name: '$service.name', count: 1 } },
        ],
        unassigned: [{ $match: { ...ACTIVE, assignee: null } }, { $count: 'count' }],
        resolution: [
          { $match: { status: 'resolved' } },
          {
            $group: {
              _id: null,
              averageMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } },
            },
          },
        ],
      },
    },
  ]);

  return {
    byStatus: toCounts(STATUSES, result.byStatus),
    activeBySeverity: toCounts(SEVERITIES, result.activeBySeverity),
    activeByService: result.activeByService,
    unassigned: result.unassigned[0]?.count ?? 0,
    averageResolutionMs: result.resolution[0]?.averageMs ?? null,
  };
}

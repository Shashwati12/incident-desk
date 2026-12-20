import { STATUS_TRANSITIONS } from '../config/constants.js';
import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { User } from '../models/User.js';
import { AppError } from '../utils/AppError.js';
import { toCsv } from '../utils/csv.js';

const SUMMARY_FIELDS = [
  { path: 'service', select: 'name' },
  { path: 'assignee', select: 'name' },
  { path: 'reporter', select: 'name' },
];
const DETAIL_FIELDS = [...SUMMARY_FIELDS, { path: 'timeline.author', select: 'name' }];
const NEWEST_FIRST = { createdAt: -1, _id: -1 };

// An unassigned incident has no assignee after populate, so names are read with ?.
const EXPORT_COLUMNS = [
  { header: 'ID', value: (incident) => incident.id },
  { header: 'Title', value: (incident) => incident.title },
  { header: 'Status', value: (incident) => incident.status },
  { header: 'Severity', value: (incident) => incident.severity },
  { header: 'Service', value: (incident) => incident.service?.name },
  { header: 'Assignee', value: (incident) => incident.assignee?.name },
  { header: 'Reporter', value: (incident) => incident.reporter?.name },
  { header: 'Created', value: (incident) => incident.createdAt?.toISOString() },
  { header: 'Resolved', value: (incident) => incident.resolvedAt?.toISOString() },
  { header: 'Description', value: (incident) => incident.description },
];

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findServiceOrFail(id) {
  const service = await Service.findById(id);
  if (!service) {
    throw new AppError(400, 'That service does not exist', { service: 'Choose an existing service' });
  }
  return service;
}

async function findAssigneeOrFail(id) {
  const user = await User.findById(id);
  if (!user) {
    throw new AppError(400, 'That user does not exist', { assignee: 'Choose an existing user' });
  }
  return user;
}

async function findIncidentOrFail(id) {
  const incident = await Incident.findById(id);
  if (!incident) throw new AppError(404, 'Incident not found');
  return incident;
}

function buildListQuery({ search, ...filters }) {
  // Drop filters that were not sent, then add the title search.
  const query = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined),
  );
  if (query.status === 'unresolved') query.status = { $ne: 'resolved' };
  if (search) query.title = { $regex: escapeRegex(search), $options: 'i' };
  return query;
}

export async function listIncidents({ page, limit, ...filters }) {
  const query = buildListQuery(filters);

  const [incidents, total] = await Promise.all([
    Incident.find(query)
      .select('-timeline -description')
      .sort(NEWEST_FIRST)
      .skip((page - 1) * limit)
      .limit(limit)
      .populate(SUMMARY_FIELDS),
    Incident.countDocuments(query),
  ]);

  return { incidents, total, page, pages: Math.max(1, Math.ceil(total / limit)) };
}

/** Every incident that matches the filters, as a CSV file. */
export async function exportIncidents(filters) {
  const incidents = await Incident.find(buildListQuery(filters))
    .select('-timeline')
    .sort(NEWEST_FIRST)
    .populate(SUMMARY_FIELDS);
  return toCsv(EXPORT_COLUMNS, incidents);
}

export async function getIncident(id) {
  const incident = await findIncidentOrFail(id);
  return incident.populate(DETAIL_FIELDS);
}

export async function createIncident(data, user) {
  await findServiceOrFail(data.service);
  if (data.assignee) await findAssigneeOrFail(data.assignee);

  const incident = await Incident.create({
    ...data,
    reporter: user.id,
    timeline: [{ type: 'created', message: 'Reported the incident', author: user.id }],
  });
  return incident.populate(DETAIL_FIELDS);
}

/** Describes what an edit changes, in words, for the timeline. */
async function describeChanges(incident, changes) {
  const messages = [];

  if (changes.title !== undefined && changes.title !== incident.title) {
    messages.push(`Renamed to "${changes.title}"`);
  }
  if (changes.description !== undefined && changes.description !== incident.description) {
    messages.push('Edited the description');
  }
  if (changes.severity !== undefined && changes.severity !== incident.severity) {
    messages.push(`Changed severity from ${incident.severity} to ${changes.severity}`);
  }
  if (changes.service !== undefined && changes.service !== String(incident.service)) {
    const service = await findServiceOrFail(changes.service);
    messages.push(`Moved to service ${service.name}`);
  }
  if (changes.assignee !== undefined) {
    const current = incident.assignee ? String(incident.assignee) : null;
    if (changes.assignee !== current) {
      const assignee = changes.assignee && (await findAssigneeOrFail(changes.assignee));
      messages.push(assignee ? `Assigned to ${assignee.name}` : 'Removed the assignee');
    }
  }
  return messages;
}

export async function updateIncident(id, changes, user) {
  const incident = await findIncidentOrFail(id);
  const messages = await describeChanges(incident, changes);

  if (messages.length > 0) {
    await Incident.updateOne(
      { _id: id },
      {
        $set: changes,
        $push: { timeline: { type: 'edit', message: messages.join('. '), author: user.id } },
      },
      { runValidators: true },
    );
  }
  return getIncident(id);
}

export async function changeStatus(id, { status, note }, user) {
  const incident = await findIncidentOrFail(id);
  const from = incident.status;

  if (!STATUS_TRANSITIONS[from].includes(status)) {
    throw new AppError(409, `An incident cannot go from ${from} to ${status}`);
  }

  // Including the old status in the filter means that if two people act at
  // once, only the first change is applied and the second gets an error.
  const result = await Incident.updateOne(
    { _id: id, status: from },
    {
      $set: { status, resolvedAt: status === 'resolved' ? new Date() : null },
      $push: {
        timeline: {
          type: 'status',
          message: note || `Changed status to ${status}`,
          fromStatus: from,
          toStatus: status,
          author: user.id,
        },
      },
    },
    { runValidators: true },
  );
  if (result.modifiedCount === 0) {
    throw new AppError(409, 'Someone else just changed this incident. Refresh and try again.');
  }
  return getIncident(id);
}

export async function addUpdate(id, message, user) {
  const result = await Incident.updateOne(
    { _id: id },
    { $push: { timeline: { type: 'comment', message, author: user.id } } },
    { runValidators: true },
  );
  if (result.matchedCount === 0) throw new AppError(404, 'Incident not found');
  return getIncident(id);
}

export async function deleteIncident(id) {
  const deleted = await Incident.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'Incident not found');
}

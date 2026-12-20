import { Incident } from '../models/Incident.js';
import { Service } from '../models/Service.js';
import { User } from '../models/User.js';
import { hashPassword } from '../services/authService.js';
import { INCIDENTS, SERVICES, USERS } from './sampleData.js';

const HOUR = 60 * 60 * 1000;

function buildIncident(sample, users, services) {
  const createdAt = new Date(Date.now() - sample.hoursAgo * HOUR);
  const reporter = users[sample.reporter].id;
  const assignee = sample.assignee === null ? null : users[sample.assignee].id;

  const timeline = [
    { type: 'created', message: 'Reported the incident', author: reporter, at: createdAt },
  ];
  let status = 'open';
  let resolvedAt = null;

  for (const [hoursLater, step, message] of sample.steps) {
    const entry = {
      message,
      author: assignee ?? reporter,
      at: new Date(createdAt.getTime() + hoursLater * HOUR),
    };
    if (step === 'comment') {
      timeline.push({ ...entry, type: 'comment' });
    } else {
      timeline.push({ ...entry, type: 'status', fromStatus: status, toStatus: step });
      status = step;
      resolvedAt = step === 'resolved' ? entry.at : null;
    }
  }

  return {
    title: sample.title,
    description: sample.description,
    service: services[sample.service].id,
    severity: sample.severity,
    status,
    reporter,
    assignee,
    resolvedAt,
    timeline,
    createdAt,
  };
}

/** Deletes all data and loads the samples. */
export async function seedDatabase() {
  await Promise.all([User.deleteMany(), Service.deleteMany(), Incident.deleteMany()]);

  const accounts = await Promise.all(
    USERS.map(async ({ password, ...user }) => ({
      ...user,
      passwordHash: await hashPassword(password),
    })),
  );
  const users = await User.insertMany(accounts);
  const services = await Service.insertMany(SERVICES);
  await Incident.insertMany(INCIDENTS.map((sample) => buildIncident(sample, users, services)));
}

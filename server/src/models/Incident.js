import mongoose from 'mongoose';
import { SEVERITIES, STATUSES, TIMELINE_TYPES } from '../config/constants.js';

const { ObjectId } = mongoose.Schema.Types;

// Timeline entries live inside the incident because they are always read with
// it and have no meaning on their own.
const timelineEntrySchema = new mongoose.Schema({
  type: { type: String, enum: TIMELINE_TYPES, required: true },
  message: { type: String, required: true, trim: true, maxlength: 2000 },
  fromStatus: { type: String, enum: STATUSES },
  toStatus: { type: String, enum: STATUSES },
  author: { type: ObjectId, ref: 'User', required: true },
  at: { type: Date, default: Date.now },
});

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    service: { type: ObjectId, ref: 'Service', required: true },
    severity: { type: String, enum: SEVERITIES, required: true },
    status: { type: String, enum: STATUSES, default: 'open' },
    reporter: { type: ObjectId, ref: 'User', required: true },
    assignee: { type: ObjectId, ref: 'User', default: null },
    resolvedAt: { type: Date, default: null },
    timeline: [timelineEntrySchema],
  },
  { timestamps: true },
);

// Supports the list page: filter by status, newest first.
incidentSchema.index({ status: 1, createdAt: -1 });
// Supports the service filter and the check before deleting a service.
incidentSchema.index({ service: 1, createdAt: -1 });

export const Incident = mongoose.model('Incident', incidentSchema);

import { ZodError } from 'zod';
import { AppError } from '../utils/AppError.js';

const MONGO_DUPLICATE_KEY = 11000;

export function notFound(req, _res, next) {
  next(new AppError(404, `No route for ${req.method} ${req.originalUrl.split('?')[0]}`));
}

/** Turns known library errors into AppErrors. Returns undefined for real bugs. */
function toAppError(error) {
  if (error instanceof AppError) return error;

  if (error instanceof ZodError) {
    const fields = {};
    for (const issue of error.issues) {
      const key = issue.path.join('.') || 'form';
      fields[key] ??= issue.message;
    }
    return new AppError(400, 'Some of the information is not valid', fields);
  }

  if (error.code === MONGO_DUPLICATE_KEY) {
    const field = Object.keys(error.keyPattern ?? {})[0] ?? 'value';
    const message = `That ${field} is already in use`;
    return new AppError(409, message, { [field]: message });
  }

  if (error.type === 'entity.parse.failed') {
    return new AppError(400, 'Request body is not valid JSON');
  }
  if (error.type === 'entity.too.large') return new AppError(413, 'Request body is too large');

  return undefined;
}

// Express recognises error handlers by their four parameters.
export function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);

  const known = toAppError(error);
  if (!known) console.error(error);

  return res.status(known?.statusCode ?? 500).json({
    error: {
      message: known?.message ?? 'Something went wrong on our side. Please try again.',
      ...(known?.fields && { fields: known.fields }),
    },
  });
}

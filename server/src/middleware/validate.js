/**
 * Checks parts of the request against Zod schemas. Controllers read the clean
 * result from req.valid, so unvalidated input never reaches a database query.
 */
export function validate(schemas) {
  return (req, _res, next) => {
    req.valid = {};
    for (const [part, schema] of Object.entries(schemas)) {
      req.valid[part] = schema.parse(req[part] ?? {});
    }
    next();
  };
}

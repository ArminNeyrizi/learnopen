export class Problem extends Error {
  constructor(code, status = 400) {
    super(code);
    this.code = code;
    this.status = status;
  }
}
export function requireThat(condition, code, status = 400) {
  if (!condition) throw new Problem(code, status);
}
export function textValue(value, limit, required = true) {
  requireThat(typeof value === 'string' || (!required && value == null), 'invalid_fields');
  const result = (value || '').trim();
  requireThat(result.length <= limit && (!required || result.length > 0), 'invalid_fields');
  return result;
}

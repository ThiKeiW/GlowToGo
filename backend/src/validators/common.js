import { httpError } from "../middlewares/error.js";

export function requiredFields(body, fields) {
  for (const f of fields) {
    if (body[f] === undefined || body[f] === null || body[f] === "") {
      throw httpError(400, `Missing field: ${f}`);
    }
  }
}

export function toInt(value, name) {
  const n = Number(value);
  if (!Number.isInteger(n)) throw httpError(400, `Invalid integer: ${name}`);
  return n;
}

export function toPositiveInt(value, name) {
  const n = toInt(value, name);
  if (n < 0) throw httpError(400, `Invalid value: ${name}`);
  return n;
}

export function toBool(value) {
  return value === true || value === 1 || value === "1" ? 1 : 0;
}

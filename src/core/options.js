/**
 * Parses an explicit HTML boolean value.
 *
 * @param {string} value
 * @returns {boolean}
 */
export function parseBoolean(value) {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  throw new TypeError(`Expected "true" or "false", received "${value}".`);
}

/**
 * Parses a finite HTML number value.
 *
 * @param {string} value
 * @returns {number}
 */
export function parseNumber(value) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed)) {
    throw new TypeError(`Expected a finite number, received "${value}".`);
  }

  return parsed;
}

/**
 * Resolves defaults, data attributes, and JavaScript options in that order.
 *
 * @param {Element} element
 * @param {Record<string, unknown>} defaults
 * @param {Record<string, unknown>} provided
 * @param {Record<string, { dataKey?: string, parse?: (value: string) => unknown, validate: (value: unknown) => boolean }>} schema
 * @returns {Record<string, unknown>}
 */
export function resolveOptions(element, defaults, provided, schema) {
  if (provided === null || typeof provided !== "object" || Array.isArray(provided)) {
    throw new TypeError("options must be an object.");
  }

  for (const name of Object.keys(provided)) {
    if (!Object.hasOwn(schema, name)) {
      throw new TypeError(`Unknown option "${name}".`);
    }
  }

  const resolved = { ...defaults };

  for (const [name, definition] of Object.entries(schema)) {
    const dataValue = definition.dataKey ? element.dataset[definition.dataKey] : undefined;

    if (dataValue !== undefined) {
      resolved[name] = definition.parse(dataValue);
    }

    if (Object.hasOwn(provided, name)) {
      resolved[name] = provided[name];
    }

    if (!definition.validate(resolved[name])) {
      throw new TypeError(`Invalid value for option "${name}".`);
    }
  }

  return resolved;
}

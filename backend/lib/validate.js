'use strict';

// Rules for what a keyboard product is allowed to look like.
// Keep these in sync with the <select> options in frontend/admin.html.
const SWITCH_TYPES = ['linear', 'tactile', 'clicky'];
const LAYOUTS = ['40%', '60%', '65%', '75%', '96%', 'TKL', 'Full'];
const LIMITS = { name: 80, switchLabel: 60, maxPrice: 100000, description: 300, specsLines: 10, specsLineLength: 100 };

// Trim, collapse whitespace and drop control characters.
function clean(value) {
  return String(value ?? '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Like clean(), but keeps line breaks: one "Label: value" spec per line.
// Empty lines are dropped, each line is trimmed, and extra lines/characters are cut off by the caller's check.
function cleanLines(value) {
  return String(value ?? '')
    .split(/\r?\n/)
    .map((line) => line.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

// Accepts 199, "199" or "199.50". Rejects "abc", "-5", "1e3", "0x10", "" ...
function parsePrice(value) {
  if (typeof value === 'number') return value;
  const text = clean(value);
  return /^\d{1,6}(\.\d{1,2})?$/.test(text) ? Number(text) : NaN;
}

/**
 * Validate the fields of a product.
 *   partial: false -> every field is required (creating a product)
 *   partial: true  -> only the fields that are present are checked (editing)
 * Returns { value } on success or { errors: [...] } on failure.
 */
function validateProduct(body, { partial = false } = {}) {
  const input = body && typeof body === 'object' ? body : {};
  const errors = [];
  const value = {};
  const wants = (key) => !partial || input[key] !== undefined;

  if (wants('name')) {
    const name = clean(input.name);
    if (!name || name.length > LIMITS.name) errors.push(`name is required (max ${LIMITS.name} characters)`);
    else value.name = name;
  }

  if (wants('layout')) {
    const layout = clean(input.layout);
    if (!LAYOUTS.includes(layout)) errors.push(`layout must be one of: ${LAYOUTS.join(', ')}`);
    else value.layout = layout;
  }

  if (wants('switchType')) {
    const switchType = clean(input.switchType);
    if (!SWITCH_TYPES.includes(switchType)) errors.push(`switchType must be one of: ${SWITCH_TYPES.join(', ')}`);
    else value.switchType = switchType;
  }

  if (wants('switchLabel')) {
    const switchLabel = clean(input.switchLabel);
    if (!switchLabel || switchLabel.length > LIMITS.switchLabel) {
      errors.push(`switchLabel is required (max ${LIMITS.switchLabel} characters)`);
    } else value.switchLabel = switchLabel;
  }

  if (wants('price')) {
    const price = parsePrice(input.price);
    if (!Number.isFinite(price) || price < 0 || price > LIMITS.maxPrice) {
      errors.push(`price must be a number between 0 and ${LIMITS.maxPrice}`);
    } else value.price = Math.round(price * 100) / 100;
  }

  // Optional extras: a short description and a list of specs ("Label: value" per line).
  // They are only added when the request actually contains them, so older clients keep working.
  if (input.description !== undefined) {
    const description = clean(input.description);
    if (description.length > LIMITS.description) errors.push(`description is too long (max ${LIMITS.description} characters)`);
    else value.description = description;
  }

  if (input.specs !== undefined) {
    const lines = cleanLines(input.specs);
    if (lines.length > LIMITS.specsLines) {
      errors.push(`specs can have at most ${LIMITS.specsLines} lines`);
    } else if (lines.some((line) => line.length > LIMITS.specsLineLength)) {
      errors.push(`each spec line can be at most ${LIMITS.specsLineLength} characters`);
    } else value.specs = lines.join('\n');
  }

  return errors.length ? { errors } : { value };
}

// Look at the first bytes of a file to see whether it really is an image.
// (A file called "photo.png" that is actually a script would fail this.)
function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  const head = buffer.toString('latin1', 0, 12);
  if (head.startsWith('GIF87a') || head.startsWith('GIF89a')) return 'gif';
  if (head.startsWith('RIFF') && head.slice(8, 12) === 'WEBP') return 'webp';
  return null;
}

module.exports = { SWITCH_TYPES, LAYOUTS, LIMITS, validateProduct, detectImageType };

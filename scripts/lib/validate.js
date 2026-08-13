'use strict';

const TYPEOF_PRIMITIVES = ['string', 'number', 'integer', 'boolean', 'object', 'array', 'null'];

function isType(value, typeKeyword) {
  switch (typeKeyword) {
    case 'string': return typeof value === 'string';
    case 'number': return typeof value === 'number' && Number.isFinite(value);
    case 'integer': return typeof value === 'number' && Number.isInteger(value);
    case 'boolean': return typeof value === 'boolean';
    case 'object': return typeof value === 'object' && value !== null && !Array.isArray(value);
    case 'array': return Array.isArray(value);
    case 'null': return value === null;
    default: return false;
  }
}

function resolveRef(ref, root) {
  if (!ref || typeof ref !== 'string' || !ref.startsWith('#/')) {
    throw new Error(`Unsupported $ref format: ${ref}`);
  }
  const parts = ref.slice(2).split('/');
  let cursor = root;
  for (const part of parts) {
    if (cursor == null || !(part in cursor)) {
      throw new Error(`$ref segment '${part}' not found in path '${ref}'.`);
    }
    cursor = cursor[part];
  }
  return cursor;
}

function validateValue(value, schema, root, pathTrace) {
  const errors = [];
  if (schema == null) {
    return errors;
  }
  if (schema.$ref) {
    const resolved = resolveRef(schema.$ref, root);
    return validateValue(value, resolved, root, pathTrace);
  }

  if (Array.isArray(schema.allOf)) {
    for (const sub of schema.allOf) {
      errors.push(...validateValue(value, sub, root, pathTrace));
    }
    return errors;
  }
  if (Array.isArray(schema.anyOf)) {
    const anyPass = schema.anyOf.some((sub) => validateValue(value, sub, root, pathTrace).length === 0);
    if (!anyPass) errors.push(`${pathTrace}: no anyOf branch matched.`);
    return errors;
  }
  if (Array.isArray(schema.oneOf)) {
    const matches = schema.oneOf.filter((sub) => validateValue(value, sub, root, pathTrace).length === 0).length;
    if (matches !== 1) errors.push(`${pathTrace}: oneOf matched ${matches} branches, expected 1.`);
    return errors;
  }

  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    let matched = false;
    for (const t of types) {
      if (TYPEOF_PRIMITIVES.indexOf(t) === -1) {
        errors.push(`${pathTrace}: unsupported schema type '${t}'.`);
        return errors;
      }
      if (isType(value, t)) {
        matched = true;
        break;
      }
    }
    if (!matched) {
      errors.push(`${pathTrace}: expected type ${JSON.stringify(schema.type)} but got ${Array.isArray(value) ? 'array' : typeof value}.`);
      return errors;
    }
  }

  if (typeof value === 'string') {
    if (schema.minLength !== undefined && value.length < schema.minLength) {
      errors.push(`${pathTrace}: string length ${value.length} < minLength ${schema.minLength}.`);
    }
    if (schema.maxLength !== undefined && value.length > schema.maxLength) {
      errors.push(`${pathTrace}: string length ${value.length} > maxLength ${schema.maxLength}.`);
    }
    if (schema.pattern !== undefined) {
      const re = new RegExp(schema.pattern);
      if (!re.test(value)) {
        errors.push(`${pathTrace}: string '${value}' does not match pattern ${schema.pattern}.`);
      }
    }
    if (schema.enum !== undefined && schema.enum.indexOf(value) === -1) {
      errors.push(`${pathTrace}: value '${value}' not in enum ${JSON.stringify(schema.enum)}.`);
    }
    if (schema.const !== undefined && value !== schema.const) {
      errors.push(`${pathTrace}: value '${value}' !== const ${schema.const}.`);
    }
  }

  if (typeof value === 'number') {
    const minCheck = schema.minimum !== undefined ? (schema.exclusiveMinimum ? value > schema.minimum : value >= schema.minimum) : true;
    const maxCheck = schema.maximum !== undefined ? (schema.exclusiveMaximum ? value < schema.maximum : value <= schema.maximum) : true;
    if (!minCheck) errors.push(`${pathTrace}: number ${value} out of minimum bound ${schema.minimum} (exclusive ${!!schema.exclusiveMinimum}).`);
    if (!maxCheck) errors.push(`${pathTrace}: number ${value} out of maximum bound ${schema.maximum} (exclusive ${!!schema.exclusiveMaximum}).`);
    if (schema.multipleOf !== undefined && value % schema.multipleOf !== 0) {
      errors.push(`${pathTrace}: number ${value} not multiple of ${schema.multipleOf}.`);
    }
    if (schema.enum !== undefined && schema.enum.indexOf(value) === -1) {
      errors.push(`${pathTrace}: value ${value} not in enum ${JSON.stringify(schema.enum)}.`);
    }
  }

  if (Array.isArray(value)) {
    if (schema.minItems !== undefined && value.length < schema.minItems) {
      errors.push(`${pathTrace}: array length ${value.length} < minItems ${schema.minItems}.`);
    }
    if (schema.maxItems !== undefined && value.length > schema.maxItems) {
      errors.push(`${pathTrace}: array length ${value.length} > maxItems ${schema.maxItems}.`);
    }
    if (schema.uniqueItems === true) {
      const seen = new Set();
      for (const item of value) {
        const key = JSON.stringify(item);
        if (seen.has(key)) {
          errors.push(`${pathTrace}: array item duplicate detected.`);
        }
        seen.add(key);
      }
    }
    if (schema.items !== undefined) {
      for (let i = 0; i < value.length; i += 1) {
        errors.push(...validateValue(value[i], schema.items, root, `${pathTrace}[${i}]`));
      }
    }
    if (Array.isArray(schema.contains)) {
      for (const sub of schema.contains) {
        const matched = value.some((item) => validateValue(item, sub, root, `${pathTrace}#contains`).length === 0);
        if (!matched) errors.push(`${pathTrace}: contains constraint not satisfied.`);
      }
    }
  }

  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    if (schema.required !== undefined) {
      for (const req of schema.required) {
        if (!(req in value)) {
          errors.push(`${pathTrace}: missing required property '${req}'.`);
        }
      }
    }
    const presentKeys = Object.keys(value);
    if (schema.additionalProperties === false) {
      const allowed = new Set([
        ...(schema.properties ? Object.keys(schema.properties) : []),
        ...(schema.patternProperties ? Object.keys(schema.patternProperties) : [])
      ]);
      for (const k of presentKeys) {
        if (!allowed.has(k)) {
          errors.push(`${pathTrace}: additional property '${k}' not allowed.`);
        }
      }
    }
    if (schema.minProperties !== undefined && presentKeys.length < schema.minProperties) {
      errors.push(`${pathTrace}: object has ${presentKeys.length} properties, minProperties ${schema.minProperties}.`);
    }
    if (schema.maxProperties !== undefined && presentKeys.length > schema.maxProperties) {
      errors.push(`${pathTrace}: object has ${presentKeys.length} properties, maxProperties ${schema.maxProperties}.`);
    }
    if (schema.properties !== undefined) {
      for (const k of Object.keys(schema.properties)) {
        if (k in value) {
          errors.push(...validateValue(value[k], schema.properties[k], root, `${pathTrace}.${k}`));
        }
      }
    }
    if (schema.patternProperties !== undefined) {
      for (const pattern of Object.keys(schema.patternProperties)) {
        const re = new RegExp(pattern);
        const sub = schema.patternProperties[pattern];
        for (const k of presentKeys) {
          if (re.test(k)) {
            errors.push(...validateValue(value[k], sub, root, `${pathTrace}.${k}`));
          }
        }
      }
    }
    if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
      const allowed = new Set(schema.properties ? Object.keys(schema.properties) : []);
      for (const k of presentKeys) {
        if (!allowed.has(k)) {
          errors.push(...validateValue(value[k], schema.additionalProperties, root, `${pathTrace}.${k}`));
        }
      }
    }
  }

  return errors;
}

function validateAgainstDefinition(data, definition, rootDoc) {
  const root = rootDoc || { definitions: {} };
  if (definition.$ref) {
    const resolved = resolveRef(definition.$ref, root);
    return validateAgainstDefinition(data, resolved, root);
  }
  const errors = validateValue(data, definition, root, '$');
  if (errors.length === 0) {
    return { ok: true, errors: [] };
  }
  return { ok: false, errors };
}

function assertValidAgainstDefinition(data, definition, rootDoc, label) {
  const result = validateAgainstDefinition(data, definition, rootDoc);
  if (!result.ok) {
    const tag = label ? `[${label}] ` : '';
    throw new Error(`${tag}Validation failed: ${result.errors.join('; ')}`);
  }
  return data;
}

module.exports = {
  validateValue,
  validateAgainstDefinition,
  assertValidAgainstDefinition,
  resolveRef
};

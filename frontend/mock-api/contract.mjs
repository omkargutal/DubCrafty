/** Loads ../contracts/openapi.yaml and checks responses against it (JSON Schema 2020-12, which OpenAPI 3.1 uses). */
import { readFileSync } from "node:fs";
import YAML from "yaml";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";

const doc = YAML.parse(readFileSync(new URL("../../contracts/openapi.yaml", import.meta.url), "utf8"));
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
ajv.addFormat("binary", true);
ajv.addSchema(doc, "contract");

const METHODS = ["get", "post", "put", "patch", "delete"];
export const contract = doc;

/** Every operation in the contract: { operationId, method, path, status } */
export function operations() {
  const list = [];
  for (const [path, item] of Object.entries(doc.paths)) {
    for (const method of METHODS) {
      const op = item[method];
      if (op) list.push({ operationId: op.operationId, method, path, status: op["x-status"], op });
    }
  }
  return list;
}

const matchers = operations().map((o) => ({
  ...o,
  regex: new RegExp(
    `^${o.path.replace(/\{[^}]+\}/g, "[^/]+").replace(/\//g, "\\/")}$`.replace(
      "\\/media\\/[^/]+\\/[^/]+",
      "\\/media\\/[^/]+\\/.+",
    ),
  ),
}));

export function findOperation(method, pathname) {
  return matchers.find((m) => m.method === method.toLowerCase() && m.regex.test(pathname));
}

const cache = new Map();
const resolveRef = (ref) =>
  ref
    .replace(/^#\//, "")
    .split("/")
    .reduce((o, k) => o[k], doc);
// Inline schemas keep refs like "#/components/schemas/X"; point them at the registered contract document.
const rewrite = (schema) => JSON.parse(JSON.stringify(schema).replaceAll('"#/', '"contract#/'));

function validatorFor(path, method, status) {
  const key = `${method} ${path} ${status}`;
  if (cache.has(key)) return cache.get(key);
  let response = doc.paths[path][method].responses[status];
  if (response?.$ref) response = resolveRef(response.$ref);
  const schema = response?.content?.["application/json"]?.schema;
  const result = { declared: Boolean(response), validate: schema ? ajv.compile(rewrite(schema)) : null };
  cache.set(key, result);
  return result;
}

/** Returns a list of problems (empty when the response matches the contract). */
export function checkResponse(method, pathname, status, body) {
  const op = findOperation(method, pathname);
  if (!op) return [`${method} ${pathname} is not in the contract`];
  const { declared, validate } = validatorFor(op.path, op.method, String(status));
  if (!declared) return [`${op.operationId}: status ${status} is not documented in the contract`];
  if (!validate) return [];
  if (validate(body)) return [];
  return validate.errors.map(
    (e) => `${op.operationId} ${status}: ${e.instancePath || "(root)"} ${e.message}`,
  );
}

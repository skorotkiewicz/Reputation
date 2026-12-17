import { json } from '@sveltejs/kit';

/** @param {unknown} data @param {number} [status] @param {Record<string, string>} [headers] */
export function apiJson(data, status = 200, headers = {}) {
  return json(data, { status, headers: { 'cache-control': 'no-store', ...headers } });
}

/** @param {number} status @param {string} code @param {string} message */
export function apiError(status, code, message) {
  return apiJson({ error: code, message }, status);
}

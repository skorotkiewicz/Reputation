import { createSecureContext } from 'node:tls';

/**
 * @param {string} connectionString
 * @param {string | undefined} caValue
 * @returns {import('pg').PoolConfig}
 */
export function postgresConnectionOptions(connectionString, caValue) {
  const ca = caValue?.replace(/(?:\\r)?\\n/g, '\n').trim();
  if (!ca) return { connectionString };

  try {
    if (
      !ca.startsWith('-----BEGIN CERTIFICATE-----') ||
      !ca.endsWith('-----END CERTIFICATE-----')
    ) {
      throw new Error('Expected PEM certificate');
    }
    createSecureContext({ ca });
  } catch {
    throw new Error('DATABASE_CA_CERT must contain a PEM-encoded PostgreSQL CA certificate.');
  }

  const url = new URL(connectionString);
  for (const option of ['sslrootcert', 'sslcert', 'sslkey']) {
    if (url.searchParams.has(option)) {
      throw new Error(`Remove ${option} from DATABASE_URL when using DATABASE_CA_CERT.`);
    }
  }

  // node-postgres gives TLS options from the URL precedence over the explicit ssl object.
  url.searchParams.delete('ssl');
  url.searchParams.delete('sslmode');
  const sslnegotiation = url.searchParams.get('sslnegotiation') === 'direct' ? 'direct' : undefined;
  if (sslnegotiation) url.searchParams.delete('sslnegotiation');

  return { connectionString: url.href, sslnegotiation, ssl: { ca, rejectUnauthorized: true } };
}

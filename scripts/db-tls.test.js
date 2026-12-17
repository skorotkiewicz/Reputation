import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { rootCertificates } from 'node:tls';
import pg from 'pg';
import { postgresConnectionOptions } from '../src/lib/server/db-tls.js';

const databaseUrl = 'postgresql://demo:password@db.example.com/mydb?schema=reputation';
const ca = rootCertificates[0];

test('leaves existing connection options alone without a custom CA', () => {
  const connectionString = `${databaseUrl}&sslmode=require`;
  assert.deepEqual(postgresConnectionOptions(connectionString), { connectionString });
});

test('node-postgres preserves the trusted CA and strict verification even with URL TLS flags', () => {
  for (const suffix of ['&sslmode=require', '&ssl=no-verify', '&sslnegotiation=direct']) {
    const options = postgresConnectionOptions(databaseUrl + suffix, ca.replace(/\n/g, '\\n'));
    const client = new pg.Client(options);
    assert.deepEqual(client.ssl, { ca: ca.trim(), rejectUnauthorized: true });
    assert.equal(new URL(options.connectionString).searchParams.get('schema'), 'reputation');
    if (suffix === '&sslnegotiation=direct') assert.equal(options.sslnegotiation, 'direct');
  }
});

test('rejects invalid PEM and conflicting URL certificate paths', () => {
  assert.throws(() => postgresConnectionOptions(databaseUrl, 'not a PEM'), /DATABASE_CA_CERT/);
  assert.throws(
    () => postgresConnectionOptions(`${databaseUrl}&sslrootcert=ca.pem`, ca),
    /sslrootcert/,
  );
});

export interface DatabaseTargetInfo {
  isLocalhost: boolean;
  host: string;
  port: string;
  database: string;
  source: 'DATABASE_URL' | 'LOCAL_DATABASE_URL' | 'PGHOST/DB_HOST' | 'UNCONFIGURED';
  banner: string;
}

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '::1']);

function normalizeHost(rawHost: string): string {
  return rawHost
    .trim()
    .replace(/^\[|\]$/g, '')
    .toLowerCase();
}

function isLocalHostOrSocket(normalizedHost: string): boolean {
  if (!normalizedHost) return false;
  return LOCAL_HOSTS.has(normalizedHost) || normalizedHost.startsWith('/');
}

/**
 * Resolves and classifies the active PostgreSQL target from environment variables
 * without exposing credentials, usernames, passwords, or raw connection strings.
 */
export function describeDatabaseTarget(
  env: Record<string, string | undefined> = process.env,
): DatabaseTargetInfo {
  const databaseUrl = env.DATABASE_URL?.trim();
  const localDatabaseUrl = env.LOCAL_DATABASE_URL?.trim();
  const connectionString = databaseUrl || localDatabaseUrl;

  let host = '';
  let port = env.PGPORT?.trim() || env.DB_PORT?.trim() || '5432';
  let database = env.PGDATABASE?.trim() || env.DB_NAME?.trim() || '(default)';
  let source: DatabaseTargetInfo['source'] = 'UNCONFIGURED';

  if (connectionString) {
    source = databaseUrl ? 'DATABASE_URL' : 'LOCAL_DATABASE_URL';
    try {
      let parsed: URL;
      let usedPlaceholderHost = false;
      try {
        parsed = new URL(connectionString);
      } catch {
        const sanitizedSocketUrl = connectionString.replace(
          /^((?:postgres|postgresql):\/\/(?:[^@/]*@)?)\//i,
          '$1__unix_socket_placeholder__/',
        );
        parsed = new URL(sanitizedSocketUrl);
        usedPlaceholderHost = true;
      }
      const queryHost = parsed.searchParams.get('host')?.trim() || '';
      const rawHost = usedPlaceholderHost
        ? queryHost
        : parsed.hostname || queryHost;
      host = normalizeHost(rawHost);
      if (parsed.port) {
        port = parsed.port;
      }
      const pathDb = parsed.pathname.replace(/^\/+/, '');
      if (pathDb) {
        database = decodeURIComponent(pathDb);
      }
    } catch {
      // Fall back to discrete variables without ever exposing the raw URL.
      host = normalizeHost(env.PGHOST || env.DB_HOST || '');
    }
  } else if (env.PGHOST?.trim() || env.DB_HOST?.trim()) {
    source = 'PGHOST/DB_HOST';
    host = normalizeHost(env.PGHOST || env.DB_HOST || '');
  }

  const displayHost = host || 'unknown';
  const isLocalhost = isLocalHostOrSocket(host);
  const formattedHost = displayHost.includes(':')
    ? `[${displayHost}]`
    : displayHost;

  const banner = isLocalhost
    ? `[DB TARGET: LOCALHOST] host=${formattedHost}:${port} db=${database} (local database)`
    : `[DB TARGET: REMOTE — NOT LOCALHOST] host=${formattedHost}:${port} db=${database} (WARNING: connected to a non-local database)`;

  return {
    isLocalhost,
    host: displayHost,
    port,
    database,
    source,
    banner,
  };
}

/**
 * Prints a high-visibility, credential-safe database target indicator at startup.
 */
export function logDatabaseTarget(
  env: Record<string, string | undefined> = process.env,
): DatabaseTargetInfo {
  const info = describeDatabaseTarget(env);
  const divider = '='.repeat(Math.min(info.banner.length, 88));
  const logFn = info.isLocalhost ? console.log : console.warn;

  logFn(divider);
  logFn(info.banner);
  logFn(divider);

  return info;
}

import { describeDatabaseTarget, logDatabaseTarget } from './database-target';

describe('describeDatabaseTarget', () => {
  it('classifies localhost, 127.0.0.1, [::1], and unix socket paths as LOCALHOST', () => {
    const localhostResult = describeDatabaseTarget({
      DATABASE_URL: 'postgres://user:secret@localhost:5432/mydb',
    });
    expect(localhostResult.isLocalhost).toBe(true);
    expect(localhostResult.host).toBe('localhost');
    expect(localhostResult.port).toBe('5432');
    expect(localhostResult.database).toBe('mydb');
    expect(localhostResult.banner).toBe(
      '[DB TARGET: LOCALHOST] host=localhost:5432 db=mydb (local database)',
    );

    const ipv4Result = describeDatabaseTarget({
      DATABASE_URL: 'postgres://user:secret@127.0.0.1:5433/local_agap',
    });
    expect(ipv4Result.isLocalhost).toBe(true);
    expect(ipv4Result.host).toBe('127.0.0.1');
    expect(ipv4Result.banner).toBe(
      '[DB TARGET: LOCALHOST] host=127.0.0.1:5433 db=local_agap (local database)',
    );

    const ipv6Result = describeDatabaseTarget({
      DATABASE_URL: 'postgres://user:secret@[::1]:5432/mydb',
    });
    expect(ipv6Result.isLocalhost).toBe(true);
    expect(ipv6Result.host).toBe('::1');
    expect(ipv6Result.banner).toBe(
      '[DB TARGET: LOCALHOST] host=[::1]:5432 db=mydb (local database)',
    );

    const socketResult = describeDatabaseTarget({
      DATABASE_URL: 'postgres://user:secret@/mydb?host=/var/run/postgresql',
    });
    expect(socketResult.isLocalhost).toBe(true);
    expect(socketResult.host).toBe('/var/run/postgresql');
    expect(socketResult.banner).toContain('[DB TARGET: LOCALHOST]');
  });

  it('classifies remote hostnames as REMOTE — NOT LOCALHOST with warning', () => {
    const remoteResult = describeDatabaseTarget({
      DATABASE_URL:
        'postgresql://admin_user:TopSecretPass99!@agap-prod-db.postgres.database.azure.com:5432/agap_prod?sslmode=require',
    });

    expect(remoteResult.isLocalhost).toBe(false);
    expect(remoteResult.host).toBe('agap-prod-db.postgres.database.azure.com');
    expect(remoteResult.port).toBe('5432');
    expect(remoteResult.database).toBe('agap_prod');
    expect(remoteResult.banner).toBe(
      '[DB TARGET: REMOTE — NOT LOCALHOST] host=agap-prod-db.postgres.database.azure.com:5432 db=agap_prod (WARNING: connected to a non-local database)',
    );
  });

  it('falls back to discrete PGHOST/DB_HOST variables when DATABASE_URL is unset', () => {
    const pgHostLocal = describeDatabaseTarget({
      PGHOST: 'localhost',
      PGPORT: '5432',
      PGDATABASE: 'agap_dev',
    });
    expect(pgHostLocal.isLocalhost).toBe(true);
    expect(pgHostLocal.source).toBe('PGHOST/DB_HOST');
    expect(pgHostLocal.banner).toBe(
      '[DB TARGET: LOCALHOST] host=localhost:5432 db=agap_dev (local database)',
    );

    const dbHostRemote = describeDatabaseTarget({
      DB_HOST: 'staging.db.internal',
      DB_PORT: '5434',
      DB_NAME: 'agap_staging',
    });
    expect(dbHostRemote.isLocalhost).toBe(false);
    expect(dbHostRemote.source).toBe('PGHOST/DB_HOST');
    expect(dbHostRemote.banner).toBe(
      '[DB TARGET: REMOTE — NOT LOCALHOST] host=staging.db.internal:5434 db=agap_staging (WARNING: connected to a non-local database)',
    );
  });

  it('strictly strips usernames, passwords, and query tokens from formatted output', () => {
    const result = describeDatabaseTarget({
      DATABASE_URL:
        'postgres://sensitive_user:SuperSecretPassword123@staging.postgres.example.com:5432/appdb?password=leak&token=xyz',
    });

    expect(result.banner).not.toContain('sensitive_user');
    expect(result.banner).not.toContain('SuperSecretPassword123');
    expect(result.banner).not.toContain('password=leak');
    expect(result.banner).not.toContain('token=xyz');
    expect(result.host).toBe('staging.postgres.example.com');
    expect(result.database).toBe('appdb');
  });

  it('logs via console.log for localhost and console.warn for remote', () => {
    const logSpy = jest
      .spyOn(console, 'log')
      .mockImplementation(() => undefined);
    const warnSpy = jest
      .spyOn(console, 'warn')
      .mockImplementation(() => undefined);

    try {
      logDatabaseTarget({
        DATABASE_URL: 'postgres://u:p@localhost:5432/local_db',
      });
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('[DB TARGET: LOCALHOST]'),
      );
      expect(warnSpy).not.toHaveBeenCalled();

      logSpy.mockClear();
      warnSpy.mockClear();

      logDatabaseTarget({
        DATABASE_URL: 'postgres://u:p@remote.example.com:5432/prod_db',
      });
      expect(warnSpy).toHaveBeenCalledWith(
        expect.stringContaining('[DB TARGET: REMOTE — NOT LOCALHOST]'),
      );
      expect(logSpy).not.toHaveBeenCalled();
    } finally {
      logSpy.mockRestore();
      warnSpy.mockRestore();
    }
  });
});

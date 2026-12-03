import { runSchemaMigrations } from './database-migrations';

describe('runSchemaMigrations', () => {
  it('guards idx_reclass_gc_item_no with table and column existence checks and runs idempotently without warnings', async () => {
    const query = jest.fn<Promise<{ rows: unknown[] }>, [string]>(() =>
      Promise.resolve({ rows: [] }),
    );
    const client = { query };
    const errorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const logSpy = jest
      .spyOn(console, 'log')
      .mockImplementation(() => undefined);

    try {
      await runSchemaMigrations(client);
      await runSchemaMigrations(client);

      expect(errorSpy).not.toHaveBeenCalled();

      const reclassGcMigrationSql = query.mock.calls
        .map((call) => String(call[0]))
        .find((sql) => sql.includes('CREATE TABLE IF NOT EXISTS reclass_gc'));

      expect(reclassGcMigrationSql).toBeDefined();
      expect(reclassGcMigrationSql).toContain(
        "to_regclass('public.reclass_gc') IS NOT NULL",
      );
      expect(reclassGcMigrationSql).toContain("table_name = 'reclass_gc'");
      expect(reclassGcMigrationSql).toContain("column_name = 'item_no'");
      expect(reclassGcMigrationSql).toContain(
        'CREATE INDEX IF NOT EXISTS idx_reclass_gc_item_no ON reclass_gc(item_no);',
      );
      expect(reclassGcMigrationSql).toContain(
        "column_name = 'initial_reclass_psi_cd'",
      );
      expect(reclassGcMigrationSql).toContain(
        'CREATE INDEX IF NOT EXISTS idx_reclass_gc_initial_reclass_psi_cd ON reclass_gc(initial_reclass_psi_cd);',
      );
    } finally {
      errorSpy.mockRestore();
      logSpy.mockRestore();
    }
  });
});

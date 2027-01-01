type Row = Record<string, unknown>;
type FakeDbError = { code: string; message: string };
type Result = { data: Row | Row[] | null; error: FakeDbError | null; status: number };

const tables = new Map<string, Row[]>();
let failure: { error: FakeDbError; status: number } | null = null;
let nextId = 0;

export const rowsOf = (table: string): Row[] => tables.get(table) ?? [];

export function seed(table: string, rows: Row[]) {
  tables.set(
    table,
    rows.map((row) => ({ archived_at: null, ...row })),
  );
}

/** Makes the next request fail. Status 0 is how supabase-js reports a network failure. */
export function failNextRequest(status = 500, code = 'XX000') {
  failure = { error: { code, message: 'fake failure' }, status };
}

export function resetFakeDatabase() {
  tables.clear();
  failure = null;
  nextId = 0;
}

// Mirrors the unique index on active category names.
const isDuplicate = (table: string, candidate: Row) =>
  table === 'categories' &&
  rowsOf(table).some(
    (row) =>
      row.id !== candidate.id &&
      row.archived_at === null &&
      row.kind === candidate.kind &&
      String(row.name).toLowerCase() === String(candidate.name).toLowerCase(),
  );

const DUPLICATE: Result = {
  data: null,
  error: { code: '23505', message: 'duplicate key' },
  status: 409,
};

export function from(table: string) {
  let action: { type: 'select' } | { type: 'insert' | 'update'; values: Row } = { type: 'select' };
  const filters: [string, unknown][] = [];
  let sortBy: string | null = null;
  let single = false;

  const matches = (row: Row) => filters.every(([column, value]) => row[column] === value);
  const one = (rows: Row[]): Result => {
    const [row] = rows;
    return row
      ? { data: row, error: null, status: 200 }
      : { data: null, error: { code: 'PGRST116', message: 'no rows' }, status: 406 };
  };

  const run = (): Result => {
    if (failure) {
      const { error, status } = failure;
      failure = null;
      return { data: null, error, status };
    }
    if (action.type === 'insert') {
      nextId += 1;
      const row = { id: `new-${nextId}`, archived_at: null, ...action.values };
      if (isDuplicate(table, row)) return DUPLICATE;
      tables.set(table, [...rowsOf(table), row]);
      return one([row]);
    }
    if (action.type === 'update') {
      const { values } = action;
      const changed = rowsOf(table)
        .filter(matches)
        .map((row) => ({ ...row, ...values }));
      if (changed.some((row) => isDuplicate(table, row))) return DUPLICATE;
      tables.set(
        table,
        rowsOf(table).map((row) => changed.find((next) => next.id === row.id) ?? row),
      );
      return one(changed);
    }
    const rows = rowsOf(table).filter(matches);
    if (sortBy) {
      const column = sortBy;
      rows.sort((a, b) => String(a[column]).localeCompare(String(b[column])));
    }
    return single ? one(rows) : { data: rows, error: null, status: 200 };
  };

  const builder = {
    select: (_columns: string) => builder,
    insert: (values: Row) => {
      action = { type: 'insert', values };
      return builder;
    },
    update: (values: Row) => {
      action = { type: 'update', values };
      return builder;
    },
    eq: (column: string, value: unknown) => {
      filters.push([column, value]);
      return builder;
    },
    is: (column: string, value: null) => builder.eq(column, value),
    order: (column: string) => {
      sortBy = column;
      return builder;
    },
    single: () => {
      single = true;
      return builder;
    },
    then: <T>(resolve: (result: Result) => T, reject?: (reason: unknown) => T) =>
      Promise.resolve().then(run).then(resolve, reject),
  };
  return builder;
}

type Row = Record<string, unknown>;
type FakeDbError = { code: string; message: string };
type Result = { data: Row | Row[] | null; error: FakeDbError | null; status: number };

const tables = new Map<string, Row[]>();
let failure: { target: string; error: FakeDbError; status: number } | null = null;
let nextId = 0;

export const rowsOf = (table: string): Row[] => tables.get(table) ?? [];

export function seed(table: string, rows: Row[]) {
  tables.set(
    table,
    rows.map((row) => ({ archived_at: null, ...row })),
  );
}

/**
 * Makes the next request to a table or function fail. Status 0 is how supabase-js reports a
 * network failure.
 */
export function failNextRequest(target: string, status = 500, code = 'XX000') {
  failure = { target, error: { code, message: 'fake failure' }, status };
}

function takeFailure(target: string) {
  if (failure?.target !== target) return null;
  const { error, status } = failure;
  failure = null;
  return { data: null, error, status };
}

type RpcHandler = (args: Row) => Row[];

const procedures = new Map<string, RpcHandler>();
let calls: [string, Row][] = [];

export const setRpc = (name: string, handler: RpcHandler) => procedures.set(name, handler);
export const rpcCalls = () => calls;

export async function rpc(name: string, args: Row) {
  calls.push([name, args]);
  return (
    takeFailure(name) ?? { data: procedures.get(name)?.(args) ?? [], error: null, status: 200 }
  );
}

export function resetFakeDatabase() {
  procedures.clear();
  calls = [];
  tables.clear();
  failure = null;
  nextId = 0;
}

// Mirrors the unique index on active category names.
const isDuplicate = (table: string, candidate: Row) =>
  (table === 'budgets' &&
    rowsOf(table).some(
      (row) =>
        row.id !== candidate.id &&
        row.category_id === candidate.category_id &&
        row.month === candidate.month,
    )) ||
  (table === 'categories' &&
    rowsOf(table).some(
      (row) =>
        row.id !== candidate.id &&
        row.archived_at === null &&
        row.kind === candidate.kind &&
        String(row.name).toLowerCase() === String(candidate.name).toLowerCase(),
    ));

const DUPLICATE: Result = {
  data: null,
  error: { code: '23505', message: 'duplicate key' },
  status: 409,
};

type Predicate = (row: Row) => boolean;

// Splits "a,and(b,c)" on the commas that are outside parentheses and quotes.
const splitTerms = (text: string) => text.match(/(?:and\([^)]*\)|"[^"]*"|[^,])+/g) ?? [];

// Enough of PostgREST's filter syntax for the keyset pagination used by the app.
function condition(term: string): Predicate {
  if (term.startsWith('and(')) {
    const parts = splitTerms(term.slice(4, -1)).map(condition);
    return (row) => parts.every((part) => part(row));
  }
  const [column = '', operator = '', ...rest] = term.split('.');
  const value = rest.join('.').replace(/^"|"$/g, '');
  return (row) => (operator === 'lt' ? String(row[column]) < value : String(row[column]) === value);
}

const find = (table: string, id: unknown) => rowsOf(table).find((row) => row.id === id) ?? null;

// Mirrors the embedded resources of a select such as "id, accounts(name)".
const embed = (columns: string) => (row: Row) => ({
  ...row,
  ...(columns.includes('accounts(') && { accounts: find('accounts', row.account_id) }),
  ...(columns.includes('categories(') && { categories: find('categories', row.category_id) }),
});

export function from(table: string) {
  let action: { type: 'select' | 'delete' } | { type: 'insert' | 'update'; values: Row } = {
    type: 'select',
  };
  const filters: [string, unknown][] = [];
  const sorting: [string, number][] = [];
  let alternatives: Predicate[] = [];
  let max = Number.POSITIVE_INFINITY;
  let selected = '';
  let single = false;

  const ranges: Predicate[] = [];

  const matches = (row: Row) =>
    filters.every(([column, value]) => row[column] === value) &&
    ranges.every((test) => test(row)) &&
    (alternatives.length === 0 || alternatives.some((test) => test(row)));
  const one = (rows: Row[]): Result => {
    const [row] = rows;
    return row
      ? { data: row, error: null, status: 200 }
      : { data: null, error: { code: 'PGRST116', message: 'no rows' }, status: 406 };
  };

  const run = (): Result => {
    const failed = takeFailure(table);
    if (failed) return failed;
    if (action.type === 'insert') {
      nextId += 1;
      // The database fills these columns by default.
      const defaults = { archived_at: null, created_at: new Date().toISOString() };
      const row = { id: `new-${nextId}`, ...defaults, ...action.values };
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
    if (action.type === 'delete') {
      const removed = rowsOf(table).filter(matches);
      tables.set(
        table,
        rowsOf(table).filter((row) => !removed.includes(row)),
      );
      return one(removed);
    }
    const rows = rowsOf(table)
      .filter(matches)
      .sort((a, b) => {
        for (const [column, direction] of sorting) {
          const difference = String(a[column]).localeCompare(String(b[column]));
          if (difference !== 0) return difference * direction;
        }
        return 0;
      })
      .slice(0, max)
      .map(embed(selected));
    return single ? one(rows) : { data: rows, error: null, status: 200 };
  };

  const builder = {
    select: (columns: string) => {
      selected = columns;
      return builder;
    },
    delete: () => {
      action = { type: 'delete' };
      return builder;
    },
    gte: (column: string, value: string) => {
      ranges.push((row) => String(row[column]) >= value);
      return builder;
    },
    lt: (column: string, value: string) => {
      ranges.push((row) => String(row[column]) < value);
      return builder;
    },
    or: (filter: string) => {
      alternatives = splitTerms(filter).map(condition);
      return builder;
    },
    limit: (count: number) => {
      max = count;
      return builder;
    },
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
    order: (column: string, options?: { ascending: boolean }) => {
      sorting.push([column, options?.ascending === false ? -1 : 1]);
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

// Helpers for building safe WHERE and ORDER BY clauses.
//
// Values always go in as $1, $2... parameters, never pasted into the SQL.
// Column names cannot be parameters, so sorting only accepts names from a whitelist.

// Escape % and _ so a search for "50%" matches the literal text.
const escapeLike = (s) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/**
 * @param filters    e.g. { name: 'abc', role: 'ADMIN' }
 * @param columnMap  e.g. { name: { column: 'u.name' }, role: { column: 'u.role', exact: true } }
 * @param offset     how many $n parameters the query already uses before these
 * @returns { where: 'WHERE ...' or '', params: [...] }
 */
export function buildFilters(filters, columnMap, offset = 0) {
  const clauses = [];
  const params = [];
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '' || !columnMap[key]) continue;
    const { column, exact } = columnMap[key];
    params.push(exact ? value : `%${escapeLike(String(value))}%`);
    const placeholder = `$${offset + params.length}`;
    clauses.push(exact ? `${column} = ${placeholder}` : `${column} ILIKE ${placeholder}`);
  }
  return { where: clauses.length ? `WHERE ${clauses.join(' AND ')}` : '', params };
}

/**
 * @param sortMap     whitelist, e.g. { name: 's.name', rating: 'agg.avg_rating' }
 * @param tieBreaker  column that keeps the order stable when values are equal
 */
export function buildOrderBy(sortBy, order, sortMap, defaultKey, tieBreaker = 'id') {
  const column = sortMap[sortBy] || sortMap[defaultKey];
  const direction = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  // Unrated stores (NULL rating) always go to the bottom.
  return `ORDER BY ${column} ${direction} NULLS LAST, ${tieBreaker} ASC`;
}

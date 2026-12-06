// Generic table. Each column: { key, label, sortable?, render?(row), className? }.
// Sorting is done on the server; this component only shows and reports the click.

export default function SortableTable({ columns, rows, sort, onSort, loading, empty = 'No records found', rowKey = 'id' }) {
  return (
    <div className="table-wrap">
      <table className={loading ? 'is-loading' : ''}>
        <thead>
          <tr>
            {columns.map((col) => {
              const active = sort?.sortBy === col.key;
              const ariaSort = active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none';
              return (
                <th key={col.key} className={col.className} aria-sort={col.sortable ? ariaSort : undefined}>
                  {col.sortable ? (
                    <button type="button" className="sort-btn" onClick={() => onSort(col.key)}>
                      {col.label}
                      <span className={`sort-icon ${active ? 'active' : ''}`} aria-hidden="true">
                        {active ? (sort.order === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows?.length ? (
            rows.map((row) => (
              <tr key={row[rowKey]}>
                {columns.map((col) => (
                  <td key={col.key} className={col.className} data-label={col.label}>
                    {col.render ? col.render(row) : row[col.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="empty">
                {loading ? 'Loading…' : empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

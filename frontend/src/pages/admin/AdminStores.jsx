import { useState } from 'react';
import { Link } from 'react-router-dom';
import SortableTable from '../../components/SortableTable';
import { StarDisplay } from '../../components/Stars';
import { useDebounce, useList, useSort } from '../../hooks/useList';

const pickStores = (res) => res.stores;
const EMPTY_FILTERS = { name: '', email: '', address: '' };

const columns = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true, className: 'wrap' },
  { key: 'rating', label: 'Rating', sortable: true, render: (s) => <StarDisplay value={s.rating} count={s.ratingCount} /> },
  {
    key: 'owner',
    label: 'Owner',
    render: (s) => (s.ownerId ? <Link to={`/admin/users/${s.ownerId}`}>{s.ownerName}</Link> : <span className="muted">Unassigned</span>),
  },
];

export default function AdminStores() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, toggleSort] = useSort('name');
  const debounced = useDebounce(filters);
  const { data, loading, error } = useList('/admin/stores', { ...debounced, ...sort }, pickStores);

  const onFilter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Stores</h1>
          <p className="page-sub">All registered stores with their average rating.</p>
        </div>
        <Link to="/admin/stores/new" className="btn btn-primary">Add store</Link>
      </div>

      <div className="filters card">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={onFilter} aria-label="Filter by name" />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={onFilter} aria-label="Filter by email" />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={onFilter} aria-label="Filter by address" />
        <button type="button" className="btn btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>Clear</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      <SortableTable columns={columns} rows={data} sort={sort} onSort={toggleSort} loading={loading} empty="No stores match these filters" />
    </section>
  );
}

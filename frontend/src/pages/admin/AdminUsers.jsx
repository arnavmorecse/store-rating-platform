import { useState } from 'react';
import { Link } from 'react-router-dom';
import SortableTable from '../../components/SortableTable';
import { useDebounce, useList, useSort } from '../../hooks/useList';

const pickUsers = (res) => res.users;
const ROLE_LABEL = { ADMIN: 'Admin', USER: 'User', OWNER: 'Store Owner' };
const EMPTY_FILTERS = { name: '', email: '', address: '', role: '' };

const columns = [
  { key: 'name', label: 'Name', sortable: true, render: (u) => <Link to={`/admin/users/${u.id}`}>{u.name}</Link> },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'address', label: 'Address', sortable: true, className: 'wrap' },
  { key: 'role', label: 'Role', sortable: true, render: (u) => <span className={`badge badge-${u.role.toLowerCase()}`}>{ROLE_LABEL[u.role]}</span> },
];

export default function AdminUsers() {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, toggleSort] = useSort('name');
  const debounced = useDebounce(filters);
  const { data, loading, error } = useList('/admin/users', { ...debounced, ...sort }, pickUsers);

  const onFilter = (e) => setFilters((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Users</h1>
          <p className="page-sub">Everyone on the platform: normal users, store owners and administrators.</p>
        </div>
        <Link to="/admin/users/new" className="btn btn-primary">Add user</Link>
      </div>

      <div className="filters card">
        <input name="name" placeholder="Filter by name" value={filters.name} onChange={onFilter} aria-label="Filter by name" />
        <input name="email" placeholder="Filter by email" value={filters.email} onChange={onFilter} aria-label="Filter by email" />
        <input name="address" placeholder="Filter by address" value={filters.address} onChange={onFilter} aria-label="Filter by address" />
        <select name="role" value={filters.role} onChange={onFilter} aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="OWNER">Store Owner</option>
        </select>
        <button type="button" className="btn btn-ghost" onClick={() => setFilters(EMPTY_FILTERS)}>Clear</button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      <SortableTable columns={columns} rows={data} sort={sort} onSort={toggleSort} loading={loading} empty="No users match these filters" />
    </section>
  );
}

import { IconStar, IconUsers } from '../../components/Icons';
import SortableTable from '../../components/SortableTable';
import { StarDisplay } from '../../components/Stars';
import { useList, useSort } from '../../hooks/useList';

const pickAll = (res) => res;
const dateFmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

const columns = [
  { key: 'name', label: 'User', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'rating', label: 'Rating', sortable: true, render: (r) => <strong>{r.rating} / 5</strong> },
  { key: 'updatedAt', label: 'Last updated', sortable: true, render: (r) => dateFmt.format(new Date(r.updatedAt)) },
];

export default function OwnerDashboard() {
  const [sort, toggleSort] = useSort('updatedAt', 'desc');
  const { data, loading, error } = useList('/owner/dashboard', sort, pickAll);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!data) return <p className="muted">Loading…</p>;
  if (!data.store) {
    return (
      <section className="narrow card empty-state">
        <h1>No store yet</h1>
        <p className="muted">An administrator hasn't assigned a store to your account.</p>
      </section>
    );
  }

  const { store, raters } = data;
  return (
    <section>
      <div className="page-head">
        <div>
          <h1>{store.name}</h1>
          <p className="page-sub wrap">{store.address}</p>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Average rating</span>
            <span className="stat-icon"><IconStar /></span>
          </div>
          <span className="stat-value">{store.averageRating !== null ? store.averageRating.toFixed(1) : '–'}</span>
          <StarDisplay value={store.averageRating} />
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Ratings received</span>
            <span className="stat-icon"><IconUsers /></span>
          </div>
          <span className="stat-value">{store.ratingCount}</span>
        </div>
      </div>
      <h2>Who rated your store</h2>
      <SortableTable columns={columns} rows={raters} sort={sort} onSort={toggleSort} loading={loading} empty="No ratings yet" />
    </section>
  );
}

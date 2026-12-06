import { useState } from 'react';
import { api } from '../../api/client';
import SortableTable from '../../components/SortableTable';
import { StarDisplay, StarPicker } from '../../components/Stars';
import { useDebounce, useList, useSort } from '../../hooks/useList';

const pickStores = (res) => res.stores;

// Pick stars, then Submit (first time) or Update (already rated).
function RatingAction({ store, onSaved }) {
  const [selected, setSelected] = useState(store.myRating);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const hasRated = store.myRating !== null;
  const unchanged = selected === store.myRating;

  const save = async () => {
    setSaving(true);
    setError('');
    try {
      const res = await api(`/stores/${store.id}/rating`, { method: 'PUT', body: { rating: selected } });
      onSaved(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rating-action">
      <StarPicker name={`rate-${store.id}`} value={selected} onChange={setSelected} disabled={saving} />
      <button type="button" className="btn btn-small btn-primary" onClick={save} disabled={!selected || unchanged || saving}>
        {saving ? 'Saving…' : hasRated ? 'Update' : 'Submit'}
      </button>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

export default function StoreList() {
  const [search, setSearch] = useState({ name: '', address: '' });
  const [sort, toggleSort] = useSort('name');
  const debounced = useDebounce(search);
  const { data, loading, error, setData } = useList('/stores', { ...debounced, ...sort }, pickStores);

  // Update one row in place with the new average and the user's rating.
  const onSaved = ({ storeId, myRating, rating, ratingCount }) =>
    setData((rows) => rows.map((s) => (s.id === storeId ? { ...s, myRating, rating, ratingCount } : s)));

  const columns = [
    { key: 'name', label: 'Store', sortable: true },
    { key: 'address', label: 'Address', sortable: true, className: 'wrap' },
    { key: 'rating', label: 'Overall rating', sortable: true, render: (s) => <StarDisplay value={s.rating} count={s.ratingCount} /> },
    {
      key: 'myRating',
      label: 'Your rating',
      sortable: true,
      render: (s) => (s.myRating ? <strong>{s.myRating} / 5</strong> : <span className="muted">Not rated</span>),
    },
    {
      key: 'action',
      label: 'Rate',
      // key includes myRating so the picker resets after a successful save
      render: (s) => <RatingAction key={`${s.id}-${s.myRating}`} store={s} onSaved={onSaved} />,
    },
  ];

  const onSearch = (e) => setSearch((f) => ({ ...f, [e.target.name]: e.target.value }));

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Browse stores</h1>
          <p className="page-sub">Pick a star rating and press Submit. You can change it any time.</p>
        </div>
      </div>
      <div className="filters card">
        <input name="name" placeholder="Search by store name" value={search.name} onChange={onSearch} aria-label="Search by store name" />
        <input name="address" placeholder="Search by address" value={search.address} onChange={onSearch} aria-label="Search by address" />
        <button type="button" className="btn btn-ghost" onClick={() => setSearch({ name: '', address: '' })}>Clear</button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <SortableTable columns={columns} rows={data} sort={sort} onSort={toggleSort} loading={loading} empty="No stores found" />
    </section>
  );
}

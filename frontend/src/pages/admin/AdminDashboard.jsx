import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import { IconPlus, IconStar, IconStore, IconUsers } from '../../components/Icons';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/admin/dashboard').then(setStats).catch((e) => setError(e.message));
  }, []);

  const cards = [
    { label: 'Total users', value: stats?.totalUsers, to: '/admin/users', icon: IconUsers, cta: 'View users' },
    { label: 'Total stores', value: stats?.totalStores, to: '/admin/stores', icon: IconStore, cta: 'View stores' },
    { label: 'Ratings submitted', value: stats?.totalRatings, icon: IconStar },
  ];

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Overview</h1>
          <p className="page-sub">Platform activity at a glance.</p>
        </div>
        <div className="actions">
          <Link to="/admin/users/new" className="btn btn-secondary"><IconPlus width={16} height={16} /> Add user</Link>
          <Link to="/admin/stores/new" className="btn btn-primary"><IconPlus width={16} height={16} /> Add store</Link>
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="stat-grid">
        {cards.map(({ label, value, to, icon: Icon, cta }) => (
          <div key={label} className="stat-card">
            <div className="stat-top">
              <span className="stat-label">{label}</span>
              <span className="stat-icon"><Icon /></span>
            </div>
            <span className="stat-value">{stats ? value : '–'}</span>
            {to && <Link to={to} className="stat-link">{cta} →</Link>}
          </div>
        ))}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../../api/client';
import { StarDisplay } from '../../components/Stars';

const ROLE_LABEL = { ADMIN: 'Admin', USER: 'User', OWNER: 'Store Owner' };

export default function AdminUserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/admin/users/${id}`)
      .then((res) => setUser(res.user))
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <section className="narrow">
      <Link to="/admin/users" className="back-link">← All users</Link>
      {error && <div className="alert alert-error">{error}</div>}
      {!user && !error && <p className="muted">Loading…</p>}
      {user && (
        <div className="card">
          <h1>{user.name}</h1>
          <dl className="details">
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Address</dt>
            <dd className="wrap">{user.address}</dd>
            <dt>Role</dt>
            <dd><span className={`badge badge-${user.role.toLowerCase()}`}>{ROLE_LABEL[user.role]}</span></dd>
            {user.role === 'OWNER' && (
              <>
                <dt>Store</dt>
                <dd>{user.store ? user.store.name : <span className="muted">No store assigned</span>}</dd>
                <dt>Rating</dt>
                <dd>{user.store ? <StarDisplay value={user.rating} count={user.store.ratingCount} /> : '—'}</dd>
              </>
            )}
          </dl>
        </div>
      )}
    </section>
  );
}

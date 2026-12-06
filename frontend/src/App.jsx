import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { GuestRoute, HomeRedirect, ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import ChangePassword from './pages/ChangePassword';
import Login from './pages/Login';
import Signup from './pages/Signup';
import AddStore from './pages/admin/AddStore';
import AddUser from './pages/admin/AddUser';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStores from './pages/admin/AdminStores';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AdminUsers from './pages/admin/AdminUsers';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import StoreList from './pages/user/StoreList';

function NotFound() {
  return (
    <div className="not-found">
      <p className="nf-code">404</p>
      <h1>Page not found</h1>
      <p className="page-sub">The page you're looking for doesn't exist.</p>
      <Link to="/" className="btn btn-primary">Go home</Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/password" element={<ChangePassword />} />

              <Route element={<ProtectedRoute roles={['ADMIN']} />}>
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<AdminUsers />} />
                <Route path="/admin/users/new" element={<AddUser />} />
                <Route path="/admin/users/:id" element={<AdminUserDetail />} />
                <Route path="/admin/stores" element={<AdminStores />} />
                <Route path="/admin/stores/new" element={<AddStore />} />
              </Route>

              <Route element={<ProtectedRoute roles={['USER']} />}>
                <Route path="/stores" element={<StoreList />} />
              </Route>

              <Route element={<ProtectedRoute roles={['OWNER']} />}>
                <Route path="/owner" element={<OwnerDashboard />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

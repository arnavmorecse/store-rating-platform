// End-to-end API check. Needs the server running (npm start) and npm run db:init done.
// Usage: npm run test:api
const BASE = process.env.API_URL || 'http://localhost:5000/api';
let pass = 0, fail = 0;
const check = (cond, label, extra) => {
  if (cond) { pass++; console.log('  ok  ', label); }
  else { fail++; console.log('  FAIL', label, extra !== undefined ? JSON.stringify(extra) : ''); }
};
async function call(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null; try { data = await res.json(); } catch {}
  return { status: res.status, data };
}
const uniq = Date.now();

// --- admin login
let r = await call('POST', '/auth/login', { body: { email: 'ADMIN@example.com', password: 'Admin@123' } });
check(r.status === 200 && r.data.user.role === 'ADMIN', 'admin login (case-insensitive email)', r);
const admin = r.data.token;
r = await call('POST', '/auth/login', { body: { email: 'admin@example.com', password: 'wrong' } });
check(r.status === 401, 'wrong password -> 401');
r = await call('POST', '/auth/login', { body: { email: 'nobody@example.com', password: 'x' } });
check(r.status === 401, 'unknown email -> 401');

// --- signup validation
r = await call('POST', '/auth/signup', { body: { name: 'Short', email: 'bad', address: '', password: 'abc' } });
check(r.status === 400 && r.data.fields.name && r.data.fields.email && r.data.fields.address && r.data.fields.password, 'signup validation errors per field', r.data);
r = await call('POST', '/auth/signup', { body: { name: 'A'.repeat(20), email: `x${uniq}@t.com`, address: 'a'.repeat(401), password: 'Abcdefg!' } });
check(r.status === 400 && r.data.fields.address, 'address > 400 rejected');
r = await call('POST', '/auth/signup', { body: { name: 'A'.repeat(61), email: `x${uniq}@t.com`, address: 'x', password: 'Abcdefg!' } });
check(r.status === 400 && r.data.fields.name, 'name > 60 rejected');
r = await call('POST', '/auth/signup', { body: { name: 'A'.repeat(20), email: `x${uniq}@t.com`, address: 'x', password: 'abcdefg!' } });
check(r.status === 400 && /uppercase/.test(r.data.fields.password), 'password without uppercase rejected');
r = await call('POST', '/auth/signup', { body: { name: 'A'.repeat(20), email: `x${uniq}@t.com`, address: 'x', password: 'Abcdefgh' } });
check(r.status === 400 && /special/.test(r.data.fields.password), 'password without special char rejected');
r = await call('POST', '/auth/signup', { body: { name: 'A'.repeat(20), email: `x${uniq}@t.com`, address: 'x', password: 'Abcdefgh!12345678' } });
check(r.status === 400, 'password > 16 rejected');

// --- signup ok (role forced to USER)
r = await call('POST', '/auth/signup', { body: { name: 'Normal User Number One', email: `User1.${uniq}@Test.com`, address: 'Pune', password: 'Passw0rd!', role: 'ADMIN' } });
check(r.status === 201 && r.data.user.role === 'USER' && r.data.user.email === `user1.${uniq}@test.com`, 'signup creates USER, ignores role, lowercases email', r.data);
check(!('password_hash' in r.data.user), 'no password hash in response');
const user1 = r.data.token;
r = await call('POST', '/auth/signup', { body: { name: 'Normal User Number One', email: `USER1.${uniq}@test.com`, address: 'Pune', password: 'Passw0rd!' } });
check(r.status === 409 && r.data.fields.email, 'duplicate email (any case) -> 409', r.data);
r = await call('POST', '/auth/signup', { body: { name: 'Normal User Number Two', email: `user2.${uniq}@test.com`, address: 'Mumbai', password: 'Passw0rd!' } });
const user2 = r.data.token;

// --- role guards
r = await call('GET', '/admin/dashboard', { token: user1 });
check(r.status === 403, 'user cannot access admin');
r = await call('GET', '/admin/dashboard');
check(r.status === 401, 'no token -> 401');
r = await call('GET', '/admin/dashboard', { token: 'garbage' });
check(r.status === 401, 'bad token -> 401');
r = await call('GET', '/stores', { token: admin });
check(r.status === 403, 'admin cannot use user store listing');

// --- admin creates owner + store
r = await call('POST', '/admin/users', { token: admin, body: { name: 'Store Owner Person One', email: `owner.${uniq}@test.com`, address: 'Nashik', password: 'Owner@123', role: 'OWNER' } });
check(r.status === 201 && r.data.user.role === 'OWNER', 'admin creates OWNER', r.data);
const ownerId = r.data.user.id;
r = await call('POST', '/admin/users', { token: admin, body: { name: 'Second Admin Account Here', email: `admin2.${uniq}@test.com`, address: 'Delhi', password: 'Admin@456', role: 'ADMIN' } });
check(r.status === 201 && r.data.user.role === 'ADMIN', 'admin creates ADMIN');
r = await call('POST', '/admin/users', { token: admin, body: { name: 'Bad Role Person Account', email: `bad.${uniq}@test.com`, address: 'x', password: 'Admin@456', role: 'GOD' } });
check(r.status === 400 && r.data.fields.role, 'invalid role rejected');

r = await call('GET', '/admin/owners/available', { token: admin });
check(r.status === 200 && r.data.owners.some((o) => o.id === ownerId), 'owner appears in available owners');
r = await call('POST', '/admin/stores', { token: admin, body: { name: `Corner Coffee House ${uniq}`.slice(0, 60), email: `store.${uniq}@test.com`, address: 'FC Road, Pune', ownerId } });
check(r.status === 201, 'admin creates store with owner', r.data);
const storeId = r.data.store.id;
r = await call('POST', '/admin/stores', { token: admin, body: { name: `Another Store With Owner ${uniq}`, email: `store2.${uniq}@test.com`, address: 'x', ownerId } });
check(r.status === 409 && r.data.fields.ownerId, 'same owner twice -> 409', r.data);
r = await call('POST', '/admin/stores', { token: admin, body: { name: `Zebra Books And Stationery ${uniq}`.slice(0,60), email: `store3.${uniq}@test.com`, address: 'Camp, Pune' } });
check(r.status === 201, 'store without owner allowed');
const store3 = r.data.store.id;
r = await call('POST', '/admin/stores', { token: admin, body: { name: `Bad Owner Store Name ${uniq}`, email: `store4.${uniq}@test.com`, address: 'x', ownerId: 1 } });
check(r.status === 400 && r.data.fields.ownerId, 'non-owner as owner rejected');

// --- ratings
r = await call('PUT', `/stores/${storeId}/rating`, { token: user1, body: { rating: 6 } });
check(r.status === 400, 'rating 6 rejected');
r = await call('PUT', `/stores/${storeId}/rating`, { token: user1, body: { rating: 2.5 } });
check(r.status === 400, 'rating 2.5 rejected');
r = await call('PUT', `/stores/999999/rating`, { token: user1, body: { rating: 3 } });
check(r.status === 404, 'rating missing store -> 404');
r = await call('PUT', `/stores/${storeId}/rating`, { token: user1, body: { rating: 4 } });
check(r.status === 201 && r.data.created === true && r.data.rating === 4, 'first rating -> 201', r.data);
r = await call('PUT', `/stores/${storeId}/rating`, { token: user1, body: { rating: 5 } });
check(r.status === 200 && r.data.created === false && r.data.myRating === 5, 'modify rating -> 200', r.data);
r = await call('PUT', `/stores/${storeId}/rating`, { token: user2, body: { rating: 2 } });
check(r.data.rating === 3.5 && r.data.ratingCount === 2, 'average 3.5 over 2 ratings', r.data);

r = await call('GET', `/stores?name=corner coffee`, { token: user1 });
const s = r.data.stores.find((x) => x.id === storeId);
check(s && s.rating === 3.5 && s.myRating === 5, 'user listing shows overall + my rating', r.data);
r = await call('GET', `/stores?address=camp`, { token: user1 });
check(r.data.stores.some((x) => x.id === store3) && !r.data.stores.some((x) => x.id === storeId), 'search by address');
r = await call('GET', `/stores?name=%25`, { token: user1 });
check(r.status === 200 && r.data.stores.length === 0, 'LIKE wildcard escaped (search "%")', r.data.stores.length);
r = await call('GET', `/stores?sortBy=rating&order=desc`, { token: user1 });
const ratings = r.data.stores.map((x) => x.rating);
const firstNull = ratings.indexOf(null);
check(firstNull === -1 || ratings.slice(firstNull).every((v) => v === null), 'unrated stores sorted last', ratings);
r = await call('GET', `/stores?sortBy=name;DROP TABLE users`, { token: user1 });
check(r.status === 400, 'injection in sortBy rejected');

// --- owner dashboard
r = await call('POST', '/auth/login', { body: { email: `owner.${uniq}@test.com`, password: 'Owner@123' } });
const owner = r.data.token;
r = await call('GET', '/owner/dashboard?sortBy=rating&order=desc', { token: owner });
check(r.status === 200 && r.data.store.averageRating === 3.5 && r.data.raters.length === 2 && r.data.raters[0].rating === 5, 'owner dashboard avg + raters sorted', r.data);
r = await call('PUT', `/stores/${storeId}/rating`, { token: owner, body: { rating: 5 } });
check(r.status === 403, 'owner cannot rate');

// --- admin views
r = await call('GET', '/admin/dashboard', { token: admin });
check(r.status === 200 && r.data.totalUsers >= 5 && r.data.totalStores >= 2 && r.data.totalRatings >= 2, 'admin stats', r.data);
r = await call('GET', `/admin/users?role=OWNER&email=${uniq}`, { token: admin });
check(r.data.users.length === 1 && r.data.users[0].id === ownerId, 'filter users by role + email');
r = await call('GET', `/admin/users?sortBy=email&order=desc`, { token: admin });
const emails = r.data.users.map((u) => u.email);
check(JSON.stringify(emails) === JSON.stringify([...emails].sort().reverse()), 'users sorted by email desc');
r = await call('GET', `/admin/users/${ownerId}`, { token: admin });
check(r.data.user.rating === 3.5 && r.data.user.store.id === storeId, 'owner details include rating', r.data);
r = await call('GET', `/admin/users/abc`, { token: admin });
check(r.status === 400, 'bad id -> 400');
r = await call('GET', `/admin/users/999999`, { token: admin });
check(r.status === 404, 'missing user -> 404');
r = await call('GET', `/admin/stores?sortBy=rating&order=desc&email=${uniq}`, { token: admin });
check(r.data.stores[0].id === storeId && r.data.stores[0].rating === 3.5 && r.data.stores[0].ownerName, 'admin store list with rating/owner', r.data);

// --- password change
r = await call('PATCH', '/auth/password', { token: user1, body: { currentPassword: 'nope', newPassword: 'NewPass#1' } });
check(r.status === 400 && r.data.fields.currentPassword, 'wrong current password');
r = await call('PATCH', '/auth/password', { token: user1, body: { currentPassword: 'Passw0rd!', newPassword: 'weak' } });
check(r.status === 400 && r.data.fields.newPassword, 'weak new password');
r = await call('PATCH', '/auth/password', { token: user1, body: { currentPassword: 'Passw0rd!', newPassword: 'NewPass#1' } });
check(r.status === 200, 'password updated');
r = await call('POST', '/auth/login', { body: { email: `user1.${uniq}@test.com`, password: 'NewPass#1' } });
check(r.status === 200, 'login with new password');
r = await call('PATCH', '/auth/password', { token: owner, body: { currentPassword: 'Owner@123', newPassword: 'Owner@456' } });
check(r.status === 200, 'owner can change password');

r = await call('GET', '/auth/me', { token: user2 });
check(r.status === 200 && r.data.user.role === 'USER', '/me works');
r = await fetch(BASE + '/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
check(r.status === 400, 'malformed JSON -> 400');

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);

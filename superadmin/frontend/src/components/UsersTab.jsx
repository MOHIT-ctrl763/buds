import React, { useState } from 'react';
import { useAdmin } from '../context/AdminContext';
import { Search, Ban, CheckCircle2, Plus, Trash2, X } from 'lucide-react';

const ROLE_BADGE = {
  superadmin: 'bg-red-50 text-[#e11d1d] border-red-200',
  admin: 'bg-purple-50 text-purple-700 border-purple-200',
  customer: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

const UsersTab = () => {
  const { users, createUser, updateUserRole, toggleUserStatus, deleteUser } = useAdmin();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'customer', city: 'Mumbai' });
  const [createError, setCreateError] = useState('');

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setCreateError('');
    try {
      await createUser(newUser);
      setCreateOpen(false);
      setNewUser({ name: '', email: '', password: '', role: 'customer', city: 'Mumbai' });
    } catch (err) {
      setCreateError(err.message || 'Failed to create user');
    }
  };

  const filtered = users.filter((u) => {
    const matchesRole = roleFilter === 'All' || u.role === roleFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.id.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-bold tracking-[0.22em] text-[#e11d1d] uppercase">
            Accounts & Access Control
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111113] mt-0.5">
            All Users & Customers ({users.length})
          </h1>
        </div>
        <button
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add User / Admin</span>
        </button>
      </div>

      {/* Filters */}
      <div className="admin-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {['All', 'superadmin', 'admin', 'customer'].map((role) => (
            <button
              key={role}
              onClick={() => setRoleFilter(role)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                roleFilter === role
                  ? 'bg-[#e11d1d] text-white'
                  : 'bg-[#f6f6f7] text-zinc-600 hover:text-[#111113] border border-zinc-200'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, ID..."
            className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl pl-9 pr-3 py-2 text-xs text-[#111113] focus:outline-none focus:border-[#e11d1d]"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="admin-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#f6f6f7] border-b border-zinc-200 text-zinc-500 uppercase text-[10.5px] tracking-wider">
                <th className="py-3.5 px-4 font-semibold">User</th>
                <th className="py-3.5 px-4 font-semibold">Location</th>
                <th className="py-3.5 px-4 font-semibold">Orders</th>
                <th className="py-3.5 px-4 font-semibold">Total Spent</th>
                <th className="py-3.5 px-4 font-semibold">Role</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filtered.map((user) => (
                <tr key={user.id} className="hover:bg-zinc-50/70">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#111113] text-white flex items-center justify-center font-bold text-xs shrink-0">
                        {user.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div>
                        <span className="font-bold text-[#111113] block">{user.name}</span>
                        <span className="text-[11px] text-zinc-400">{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-zinc-600">
                    <span>{user.city}</span>
                    <span className="block text-[10px] text-zinc-400">Joined {user.joinedAt}</span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#111113] price-nums">
                    {user.ordersCount}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#111113] price-nums">
                    ₹{user.totalSpent.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={user.role}
                      onChange={(e) => updateUserRole(user.id, e.target.value)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold capitalize border cursor-pointer focus:outline-none ${
                        ROLE_BADGE[user.role] || 'bg-zinc-100 text-zinc-700'
                      }`}
                    >
                      <option value="customer">customer</option>
                      <option value="admin">admin</option>
                      <option value="superadmin">superadmin</option>
                    </select>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                        user.status === 'active'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}
                    >
                      {user.status === 'active' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Ban className="w-3 h-3" />
                      )}
                      <span>{user.status}</span>
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => toggleUserStatus(user.id)}
                        disabled={user.role === 'superadmin'}
                        className="px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-[#111113] disabled:opacity-40 text-xs font-semibold text-[#111113] cursor-pointer"
                      >
                        {user.status === 'active' ? 'Suspend' : 'Activate'}
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete user ${user.email}?`)) {
                            deleteUser(user.id);
                          }
                        }}
                        disabled={user.role === 'superadmin'}
                        className="p-1.5 rounded-lg border border-zinc-200 hover:border-red-400 disabled:opacity-40 text-zinc-500 hover:text-[#e11d1d] cursor-pointer"
                        title="Delete user"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-zinc-200 max-w-md w-full p-6 shadow-2xl text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-200 mb-4">
              <h2 className="text-base font-bold text-[#111113]">Create User / Admin Account</h2>
              <button onClick={() => setCreateOpen(false)} className="p-1 text-zinc-500 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateUser} className="space-y-3">
              <input
                required
                type="text"
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <input
                required
                minLength={6}
                type="password"
                placeholder="Password (min 6 chars)"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="w-full bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
                >
                  <option value="customer">customer</option>
                  <option value="admin">admin</option>
                  <option value="superadmin">superadmin</option>
                </select>
                <input
                  type="text"
                  placeholder="City"
                  value={newUser.city}
                  onChange={(e) => setNewUser({ ...newUser, city: e.target.value })}
                  className="bg-[#f6f6f7] border border-zinc-200 rounded-xl px-3 py-2"
                />
              </div>
              {createError && <p className="text-[#e11d1d] font-semibold">{createError}</p>}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#111113] hover:bg-[#e11d1d] text-white font-bold uppercase tracking-wider cursor-pointer"
              >
                Create Account
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsersTab;

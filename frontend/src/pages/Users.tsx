import { useEffect, useState, useCallback } from 'react';
import { userApi } from '../api/client';
import { useT } from '../theme';
import { Btn, Input, Sel, Modal, Badge, ConfirmModal, SearchBar, TableWrap, THead, TH, TR, TD, Empty, ICONS, Ico, SectionTitle } from '../components/ui';

const ROLES = ['admin', 'manager', 'staff', 'viewer'];
const DEPTS = ['Management', 'Sales', 'Finance', 'Purchasing', 'Warehouse', 'IT', 'HR', 'Operations'];
const defaultForm = { name: '', email: '', username: '', password: '', role: 'staff', department: '', phone: '' };

const roleColor = (role: string, t: any) => ({ admin: t.red, manager: t.amber, staff: t.teal, viewer: t.text3 }[role] || t.text2);

export default function Users() {
  const t = useT();
  const [users, setUsers]   = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRF] = useState('');
  const [modal, setModal]   = useState(false);
  const [editItem, setEdit] = useState<any>(null);
  const [form, setForm]     = useState({ ...defaultForm });
  const [delId, setDelId]   = useState<number | null>(null);

  const load = useCallback(async () => {
    const p: Record<string, string> = {};
    if (search) p.search = search;
    if (roleFilter) p.role = roleFilter;
    try { setUsers(await userApi.list(p)); } catch {}
  }, [search, roleFilter]);

  useEffect(() => { load(); }, [load]);

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }));

  const openEdit = (u: any) => {
    setEdit(u);
    setForm({ name: u.name, email: u.email, username: u.username || '', password: '', role: u.role, department: u.department || '', phone: u.phone || '' });
    setModal(true);
  };

  const submit = async () => {
    try {
      if (editItem) await userApi.update(editItem.id, form);
      else await userApi.create(form);
      setModal(false); setEdit(null); setForm({ ...defaultForm }); load();
    } catch (e: any) { alert(e.message); }
  };

  const stats = {
    total:    users.length,
    active:   users.filter(u => u.is_active).length,
    inactive: users.filter(u => !u.is_active).length,
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <SectionTitle>User Management</SectionTitle>
        <Btn onClick={() => { setEdit(null); setForm({ ...defaultForm }); setModal(true); }}>
          <Ico d={ICONS.plus} size={14} color={t.bg} /> Add User
        </Btn>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, username, or email…" />
        <select value={roleFilter} onChange={e => setRF(e.target.value)} style={{ padding: '9px 12px', background: t.s1, border: `1px solid ${t.border}`, borderRadius: 6, color: t.text, fontSize: 13, fontFamily: t.font }}>
          <option value="">All Roles</option>
          {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
        </select>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {[
          { label: `${stats.total} total`, color: t.text2 },
          { label: `${stats.active} active`, color: t.green },
          { label: `${stats.inactive} inactive`, color: t.text3 },
        ].map(c => <span key={c.label} style={{ fontSize: 12, color: c.color, padding: '3px 10px', background: `${c.color}12`, borderRadius: 20, border: `1px solid ${c.color}28` }}>{c.label}</span>)}
      </div>

      <TableWrap>
        <THead>
          <TH>User</TH><TH>Username</TH><TH>Email</TH><TH>Role</TH><TH>Department</TH><TH>Status</TH><TH>Actions</TH>
        </THead>
        <tbody>
          {users.map(u => (
            <TR key={u.id}>
              <TD>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: `${roleColor(u.role, t)}18`, border: `1px solid ${roleColor(u.role, t)}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, fontWeight: 700, color: roleColor(u.role, t) }}>
                    {u.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                  </div>
                  <span style={{ fontWeight: 500 }}>{u.name}</span>
                </div>
              </TD>
              <TD style={{ color: t.text2, fontFamily: t.mono, fontSize: 12 }}>{u.username}</TD>
              <TD style={{ color: t.text2 }}>{u.email}</TD>
              <TD><Badge color={roleColor(u.role, t)}>{u.role}</Badge></TD>
              <TD style={{ color: t.text2 }}>{u.department || '—'}</TD>
              <TD><Badge color={u.is_active ? t.green : t.text3}>{u.is_active ? 'Active' : 'Inactive'}</Badge></TD>
              <TD>
                <div style={{ display: 'flex', gap: 4 }}>
                  <Btn variant="ghost" small onClick={() => openEdit(u)}><Ico d={ICONS.edit} size={12} color={t.text2} /></Btn>
                  <Btn variant="ghost" small onClick={() => userApi.toggle(u.id).then(load)}>
                    {u.is_active ? 'Deactivate' : 'Activate'}
                  </Btn>
                  <Btn variant="ghost" small onClick={() => setDelId(u.id)}><Ico d={ICONS.trash} size={12} color={t.red} /></Btn>
                </div>
              </TD>
            </TR>
          ))}
        </tbody>
      </TableWrap>
      {users.length === 0 && <Empty message="No users found" />}

      <Modal open={modal} onClose={() => { setModal(false); setEdit(null); }} title={editItem ? 'Edit User' : 'Add User'}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
          <Input label="Full Name *" value={form.name}  onChange={e => f('name', e.target.value)} />
          <Input label="Email *" type="email" value={form.email} onChange={e => f('email', e.target.value)} />
          <Input label="Username *" value={form.username} onChange={e => f('username', e.target.value.toLowerCase().replace(/\s+/g, ''))} />
          <Input label={editItem ? 'New Password (leave blank to keep)' : 'Password *'} type="password" value={form.password} onChange={e => f('password', e.target.value)} />
          <Sel label="Role" value={form.role} onChange={e => f('role', e.target.value)}>
            {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </Sel>
          <Sel label="Department" value={form.department} onChange={e => f('department', e.target.value)}>
            <option value="">Select…</option>
            {DEPTS.map(d => <option key={d}>{d}</option>)}
          </Sel>
          <Input label="Phone" value={form.phone} onChange={e => f('phone', e.target.value)} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
          <Btn variant="ghost" onClick={() => { setModal(false); setEdit(null); }}>Cancel</Btn>
          <Btn onClick={submit} disabled={!form.name || !form.email || !form.username || (!editItem && !form.password)}>{editItem ? 'Save' : 'Create User'}</Btn>
        </div>
      </Modal>

      <ConfirmModal open={!!delId} onClose={() => setDelId(null)} onConfirm={async () => { if (delId) { await userApi.delete(delId); setDelId(null); load(); }}} message="Delete this user?" />
    </div>
  );
}

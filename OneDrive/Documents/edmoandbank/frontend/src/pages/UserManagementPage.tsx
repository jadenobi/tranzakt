import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { FiSearch, FiEdit2, FiTrash2, FiLock, FiUnlock, FiRefreshCw, FiPlus, FiUsers, FiShield, FiX, FiCheck, FiEye, FiAlertCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import api from '../utils/api';
import { PremiumCard, PremiumButton, PremiumInput } from '../components';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: 'active' | 'inactive' | 'blocked' | 'suspended';
  createdAt: string;
  lastLogin?: string;
  role?: string;
  kycStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
}

const UserManagementPage: React.FC = () => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<'users' | 'kyc'>(
    location.pathname.includes('verification') ? 'kyc' : 'users'
  );
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);
  const [selectedUsers, setSelectedUsers] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<'view' | 'edit' | 'block' | 'delete'>('view');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedUserDetails, setSelectedUserDetails] = useState<any>(null);
  const [userDetailsLoading, setUserDetailsLoading] = useState(false);
  const [selectedKyc, setSelectedKyc] = useState<any>(null);
  const [showKycModal, setShowKycModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [kycSubmissions, setKycSubmissions] = useState<any[]>([]);
  const [kycLoading, setKycLoading] = useState(false);
  const [kycActionLoading, setKycActionLoading] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, [currentPage, pageSize, statusFilter]);

  useEffect(() => {
    if (activeTab === 'kyc') fetchKYCSubmissions();
  }, [activeTab]);

  const fetchKYCSubmissions = async () => {
    setKycLoading(true);
    try {
      const res = await api.get('/kyc/admin/pending');
      setKycSubmissions(res.data.submissions || []);
    } catch (err: any) {
      toast.error('Failed to load KYC submissions');
    } finally {
      setKycLoading(false);
    }
  };

  const handleKYCAction = async (kycId: string, action: 'approve' | 'reject', reason?: string) => {
    setKycActionLoading(kycId);
    try {
      if (action === 'approve') {
        await api.post('/kyc/admin/approve', { kycId });
        toast.success('KYC Approved ✅', { description: 'User now has full banking access.' });
      } else {
        await api.post('/kyc/admin/reject', { kycId, rejectionReason: reason || 'Documents could not be verified.' });
        toast.error('KYC Rejected', { description: 'User has been notified to resubmit.' });
      }
      setSelectedKyc(null);
      setShowKycModal(false);
      setShowModal(false);
      fetchKYCSubmissions();
      fetchUsers();
    } catch (err: any) {
      toast.error('Action failed', { description: err.message });
    } finally {
      setKycActionLoading(null);
    }
  };

  useEffect(() => {
    filterUsers();
  }, [searchTerm, users]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get('/admin/users', {
        params: { page: currentPage, limit: pageSize, status: statusFilter !== 'all' ? statusFilter : undefined },
      });
      if (response.data.success) {
        setUsers(response.data.data || []);
        setTotalUsers(response.data.pagination?.total || response.data.data.length || 0);
      }
    } catch (err: any) {
      toast.error('Sync Failed', { description: err.message || 'Failed to map user registry' });
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;
    if (searchTerm) {
      filtered = filtered.filter(
        (user) =>
          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.lastName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredUsers(filtered);
  };

  const handleStatusChange = async (userId: string, newStatus: string) => {
    try {
      const response = await api.patch(`/admin/users/${userId}/status`, { status: newStatus });
      if (response.data.success) {
        toast.success('Matrix Overridden', { description: `Node status shifted to ${newStatus.toUpperCase()}` });
        fetchUsers();
        setShowModal(false);
      }
    } catch (err: any) {
      toast.error('Signal Reject', { description: err.message || 'Privilege insufficient' });
    }
  };

  const handleResetPassword = async (userId: string) => {
    try {
      const response = await api.post(`/admin/users/${userId}/reset-password`, { newPassword: 'TempPassword123!' });
      if (response.data.success) {
        toast.success('Keys Rotated', { description: 'Hash reset to: TempPassword123!' });
        setShowModal(false);
      }
    } catch (err: any) {
      toast.error('Cryptographic Failure', { description: err.message || 'Cannot overwrite keys' });
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const response = await api.delete(`/admin/users/${userId}`);
      if (response.data.success) {
        toast.success('Node Terminated', { description: 'User permanently scrubbed from registry.' });
        fetchUsers();
        setShowModal(false);
      }
    } catch (err: any) {
      toast.error('Termination Failed', { description: err.message || 'Ghost connection remained active' });
    }
  };

  const toggleUserSelection = (userId: string) => {
    const newSelected = new Set(selectedUsers);
    if (newSelected.has(userId)) newSelected.delete(userId);
    else newSelected.add(userId);
    setSelectedUsers(newSelected);
  };

  const toggleAllSelection = () => {
    if (selectedUsers.size === filteredUsers.length) setSelectedUsers(new Set());
    else setSelectedUsers(new Set(filteredUsers.map((u) => u.id)));
  };

  const openModal = async (type: 'view' | 'edit' | 'block' | 'delete', user: User) => {
    setModalType(type);
    setSelectedUser(user);
    setSelectedUserDetails(null);
    setShowModal(true);

    if (type === 'view') {
      setUserDetailsLoading(true);
      try {
        const response = await api.get(`/admin/users/${user.id}`);
        if (response.data.success) {
          setSelectedUserDetails(response.data.data);
        }
      } catch (err: any) {
        toast.error('Failed to load user detailed report', { description: err.message });
      } finally {
        setUserDetailsLoading(false);
      }
    }
  };

  const getStatusBadge = (status: string) => {
    const colorMap: Record<string, string> = {
      active: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20',
      inactive: 'bg-slate-500/20 text-slate-400 border border-slate-500/20',
      blocked: 'bg-rose-500/20 text-rose-400 border border-rose-500/20',
      suspended: 'bg-amber-500/20 text-amber-400 border border-amber-500/20',
    };
    return colorMap[status] || colorMap.inactive;
  };

  const getKycStatusBadge = (status: string) => {
    const colorMap: Record<string, string> = {
      verified: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20',
      pending: 'bg-amber-500/20 text-amber-400 border border-amber-500/20 animate-pulse',
      rejected: 'bg-rose-500/20 text-rose-400 border border-rose-500/20',
      unverified: 'bg-slate-500/20 text-slate-400 border border-slate-500/20',
    };
    return colorMap[status] || 'bg-slate-500/20 text-slate-400 border border-slate-500/20';
  };

  const totalPages = Math.ceil(totalUsers / pageSize);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 relative min-h-screen">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-4">
        <div>
          <h1 className="font-display text-3xl font-bold mb-2">User Management</h1>
          <p className="text-slate-400 text-sm">Manage users and access across the platform.</p>
        </div>
        <div className="flex gap-3">
          <PremiumButton onClick={() => activeTab === 'kyc' ? fetchKYCSubmissions() : fetchUsers()} variant="secondary" className="whitespace-nowrap" disabled={loading || kycLoading}>
            <FiRefreshCw className={loading || kycLoading ? 'animate-spin' : ''} /> Refresh
          </PremiumButton>
          {activeTab === 'users' && (
            <PremiumButton className="whitespace-nowrap flex-1">
              <FiPlus /> Instantiate
            </PremiumButton>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-white/3 rounded-2xl border border-white/5 w-fit">
        {([['users', 'Users', <FiUsers />], ['kyc', 'KYC Review', <FiShield />]] as any[]).map(([id, label, icon]) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === id ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'text-slate-500 hover:text-white'
            }`}
          >
            {icon} {label}
            {id === 'kyc' && kycSubmissions.length > 0 && (
              <span className="ml-1 bg-amber-500 text-black text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                {kycSubmissions.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* KYC Review Tab */}
      <AnimatePresence mode="wait">
        {activeTab === 'kyc' && (
          <motion.div key="kyc" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {kycLoading ? (
              <div className="text-center py-24 text-slate-500">
                <FiRefreshCw className="animate-spin text-3xl mx-auto mb-4" />
                <p className="text-sm">Loading submissions...</p>
              </div>
            ) : kycSubmissions.length === 0 ? (
              <PremiumCard className="p-12 text-center">
                <FiCheck className="text-4xl text-emerald-500 mx-auto mb-4" />
                <h2 className="font-bold text-xl mb-2">All Clear</h2>
                <p className="text-slate-400 text-sm">No pending KYC submissions to review.</p>
              </PremiumCard>
            ) : (
              <div className="space-y-4">
                {kycSubmissions.map((sub: any) => (
                  <PremiumCard key={sub.id} className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
                          <FiAlertCircle size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-white">{sub.firstName} {sub.lastName}</p>
                          <p className="text-xs text-slate-400 font-mono">{sub.userId}</p>
                          <div className="flex gap-4 mt-1">
                            <span className="text-[10px] text-slate-500">📍 {sub.city}, {sub.country}</span>
                            <span className="text-[10px] text-slate-500">📅 {new Date(sub.submittedAt || sub.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <PremiumButton
                          onClick={() => {
                            setSelectedKyc(sub);
                            setShowRejectInput(false);
                            setRejectionReason('');
                            setShowKycModal(true);
                          }}
                          className="shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center gap-2"
                        >
                          <FiEye /> Review Portfolio
                        </PremiumButton>
                      </div>
                    </div>
                  </PremiumCard>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <PremiumCard className="relative overflow-hidden z-10 bg-[#0f1629]/80 border-white/5 backdrop-blur-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Search Users</label>
            <PremiumInput
              icon={<FiSearch size={18} />}
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-black uppercase text-slate-500 tracking-widest ml-1 mb-2 block">Filter by Status</label>
            <select
              value={statusFilter}
              onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
              className="w-full bg-slate-900 border border-white/10 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-blue-500 transition-colors h-[46px]"
            >
              <option value="all">All Users</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="blocked">Blocked</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
      </PremiumCard>

      <PremiumCard noPadding className="relative overflow-hidden z-10 bg-[#0f1629]/80 border-white/5 backdrop-blur-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-white/5 border-b border-white/5 text-xs uppercase tracking-widest font-black text-slate-400">
              <tr>
                <th className="px-6 py-4 rounded-tl-xl w-14">
                  <div className="flex items-center justify-center">
                    <input
                      type="checkbox"
                      checked={selectedUsers.size === filteredUsers.length && filteredUsers.length > 0}
                      onChange={toggleAllSelection}
                      className="w-4 h-4 rounded border-white/10 bg-black/20 text-blue-500 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>
                </th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Email Address</th>
                <th className="px-6 py-4">KYC Status</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined Date</th>
                <th className="px-6 py-4 rounded-tr-xl text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AnimatePresence mode="popLayout">
                {loading && users.length === 0 ? (
                  <motion.tr key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td colSpan={7} className="px-6 py-24 text-center">
                      <FiRefreshCw className="animate-spin text-3xl mx-auto text-blue-500 mb-4" />
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loading users...</p>
                    </td>
                  </motion.tr>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user, i) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05 }}
                      className="hover:bg-white/5 transition-colors group cursor-pointer"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center">
                          <input
                            type="checkbox"
                            checked={selectedUsers.has(user.id)}
                            onChange={() => toggleUserSelection(user.id)}
                            className="w-4 h-4 rounded border-white/10 bg-black/20 text-blue-500 focus:ring-blue-500 cursor-pointer transition-colors"
                          />
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                              {user.firstName[0]}{user.lastName[0]}
                           </div>
                           <span className="font-bold text-white group-hover:text-blue-400 transition-colors">
                              {`${user.firstName} ${user.lastName}`}
                           </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-400 font-mono text-xs">{user.email}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${getKycStatusBadge(user.kycStatus || 'unverified')}`}>
                          {user.kycStatus || 'unverified'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${getStatusBadge(user.status)}`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 text-xs font-mono">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex gap-2 justify-end opacity-50 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openModal('view', user)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-blue-400 transition-colors" title="User Details">
                            <FiSearch size={14} />
                          </button>
                          {user.status === 'active' ? (
                            <button onClick={() => openModal('block', user)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center text-amber-500 transition-colors" title="Block">
                              <FiLock size={14} />
                            </button>
                          ) : (
                            <button onClick={() => handleStatusChange(user.id, 'active')} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-emerald-500/20 flex items-center justify-center text-emerald-400 transition-colors" title="Activate">
                              <FiUnlock size={14} />
                            </button>
                          )}
                          <button onClick={() => openModal('delete', user)} className="w-8 h-8 rounded-lg bg-white/5 hover:bg-rose-500/20 flex items-center justify-center text-rose-400 transition-colors" title="Delete">
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                ) : (
                  <motion.tr key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <td colSpan={7} className="px-6 py-24 text-center">
                      <FiUsers className="mx-auto text-4xl text-slate-500 mb-4" />
                      <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No users found.</p>
                    </td>
                  </motion.tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
        
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-white/5 bg-black/20 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-xs font-black uppercase text-slate-500 tracking-widest">
              Indexing {(currentPage - 1) * pageSize + 1} &rarr; {Math.min(currentPage * pageSize, totalUsers)} of {totalUsers}
            </div>
            <div className="flex gap-2">
              <PremiumButton variant="secondary" onClick={() => setCurrentPage(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="!py-2 !px-3 text-xs">
                Prev
              </PremiumButton>
              <PremiumButton variant="secondary" onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="!py-2 !px-3 text-xs">
                Next
              </PremiumButton>
            </div>
          </div>
        )}
      </PremiumCard>

      <AnimatePresence>
        {showModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowModal(false)} />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              className={`relative w-full transition-all duration-300 ${modalType === 'view' ? 'max-w-4xl' : 'max-w-md'}`}
            >
              <PremiumCard className="overflow-hidden border-white/10 shadow-2xl bg-slate-950">
                <div className="flex justify-between items-center mb-6">
                   <h2 className="font-display font-bold text-xl flex items-center gap-2">
                     {modalType === 'view' ? <><FiSearch className="text-blue-400" /> User Details</> : 
                      modalType === 'delete' ? <><FiTrash2 className="text-rose-400" /> Confirm Deletion</> : 
                      <><FiLock className="text-amber-500" /> Block User</>}
                   </h2>
                   <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors">
                     <FiX size={24} />
                   </button>
                </div>

                {modalType === 'view' && (
                  <div className="space-y-6">
                    {/* Basic Info Header */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5">
                      <div className="flex items-center gap-4">
                         <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center text-2xl font-bold tracking-tighter">
                            {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                         </div>
                         <div>
                            <p className="font-bold text-lg text-white">{`${selectedUser.firstName} ${selectedUser.lastName}`}</p>
                            <p className="text-slate-400 text-sm font-mono">{selectedUser.email}</p>
                            <p className="text-[10px] text-slate-500 font-mono mt-0.5">ID: {selectedUser.id}</p>
                         </div>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider ${getStatusBadge(selectedUser.status)}`}>{selectedUser.status}</span>
                        <span className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase bg-white/5 border border-white/5 text-slate-400">KYC: {selectedUser.role || 'user'}</span>
                      </div>
                    </div>

                    {userDetailsLoading ? (
                      <div className="py-12 text-center text-slate-500">
                        <FiRefreshCw className="animate-spin text-3xl mx-auto mb-4 text-blue-500" />
                        <p className="text-sm font-semibold">Loading user accounts...</p>
                      </div>
                    ) : selectedUserDetails ? (
                      <div className="space-y-6">
                        {/* Manual Verification Code Override Banner */}
                        {!selectedUserDetails.emailVerified && selectedUserDetails.emailVerificationToken && (
                          <div className="p-4 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-indigo-300">
                              <FiAlertCircle className="shrink-0 animate-pulse text-xl" />
                              <div className="text-xs">
                                <p className="font-bold">Awaiting Email Authentication</p>
                                <p className="text-indigo-400">If automated SMTP signals failed, provide this PIN over a secure channel.</p>
                              </div>
                            </div>
                            <div className="bg-indigo-500/20 px-4 py-2 rounded-lg border border-indigo-500/30 font-mono text-2xl font-black tracking-widest text-white text-center">
                              {selectedUserDetails.emailVerificationToken}
                            </div>
                          </div>
                        )}

                        {/* Financial Summary cards & metadata */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">AGGREGATE BALANCE</p>
                            <p className="text-2xl font-mono font-bold text-emerald-400">
                              ${(selectedUserDetails.accounts || []).reduce((acc: number, curr: any) => acc + parseFloat(curr.balance || 0), 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </p>
                          </div>
                          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">TOTAL ACCOUNTS</p>
                            <p className="text-2xl font-mono font-bold text-white">
                              {(selectedUserDetails.accounts || []).length} Nodes
                            </p>
                          </div>
                          <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                            <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-1">MEMBER SINCE</p>
                            <p className="text-sm font-mono mt-2 text-slate-300">
                              {new Date(selectedUser.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                            </p>
                          </div>
                        </div>

                        {/* Identity & Verification Dossier */}
                        {selectedUserDetails.kyc && (
                          <div className="space-y-2">
                            <p className="text-xs font-black uppercase text-slate-400 tracking-widest flex items-center gap-1.5">
                              <FiShield className="text-amber-400" /> Identity & Verification Dossier
                            </p>
                            <div className="bg-white/3 border border-white/5 rounded-2xl p-5 space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Demographic Profile</p>
                                  <div className="space-y-1.5 text-xs text-slate-300">
                                    <div className="flex justify-between py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Designation:</span><span className="font-bold text-white">{selectedUserDetails.kyc.firstName} {selectedUserDetails.kyc.lastName}</span></div>
                                    <div className="flex justify-between py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Phone Vector:</span><span className="font-mono text-white">{selectedUserDetails.kyc.phone}</span></div>
                                    <div className="flex justify-between py-1 border-b border-white/3"><span className="text-slate-400 font-medium">National ID / SSN:</span><span className="font-mono text-white">{selectedUserDetails.kyc.ssn}</span></div>
                                    <div className="flex justify-between py-1"><span className="text-slate-400 font-medium">Genesis Date (DOB):</span><span className="font-mono text-white">{new Date(selectedUserDetails.kyc.dateOfBirth).toLocaleDateString()}</span></div>
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Residential & Income Vectors</p>
                                  <div className="space-y-1.5 text-xs text-slate-300">
                                    <div className="flex justify-between py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Residential:</span><span className="font-bold text-white max-w-[200px] truncate" title={`${selectedUserDetails.kyc.street}, ${selectedUserDetails.kyc.city}`}>{selectedUserDetails.kyc.street}, {selectedUserDetails.kyc.city}</span></div>
                                    <div className="flex justify-between py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Region:</span><span className="font-bold text-white">{selectedUserDetails.kyc.state}, {selectedUserDetails.kyc.zipCode}, {selectedUserDetails.kyc.country}</span></div>
                                    <div className="flex justify-between py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Corporation / Job:</span><span className="font-medium text-white">{selectedUserDetails.kyc.employer} ({selectedUserDetails.kyc.jobTitle})</span></div>
                                    <div className="flex justify-between py-1"><span className="text-slate-400 font-medium">Revenue (Income):</span><span className="font-mono font-bold text-emerald-400">${parseFloat(selectedUserDetails.kyc.income).toLocaleString()} / yr</span></div>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-2 pt-2 border-t border-white/5">
                                <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Verification Exhibits</p>
                                <div className="grid grid-cols-3 gap-3">
                                  <div className="bg-black/20 p-2.5 rounded-xl border border-white/5 flex flex-col items-center justify-between text-center min-h-[170px]" style={{contentVisibility: 'auto'}}>
                                    <p className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Liveness Scan</p>
                                    {selectedUserDetails.kyc.faceVerificationUrl ? (
                                      <img src={selectedUserDetails.kyc.faceVerificationUrl} className="w-16 h-16 rounded-full object-cover border border-white/10" alt="Face scan" />
                                    ) : (
                                      <span className="text-[9px] text-slate-600 font-semibold my-auto">No Scan</span>
                                    )}
                                    <span className={`text-[7px] font-black px-1.5 py-0.5 rounded ${selectedUserDetails.kyc.faceVerified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'}`}>
                                      {selectedUserDetails.kyc.faceVerified ? 'VERIFIED' : 'UNVERIFIED'}
                                    </span>
                                  </div>

                                  <div className="bg-black/20 p-2.5 rounded-xl border border-white/5 flex flex-col items-center justify-between text-center min-h-[170px]" style={{contentVisibility: 'auto'}}>
                                    <p className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Government ID</p>
                                    {selectedUserDetails.kyc.idDocumentUrl ? (
                                      <img src={selectedUserDetails.kyc.idDocumentUrl} className="w-20 h-12 object-contain rounded border border-white/10 cursor-zoom-in hover:scale-105 transition-transform" alt="ID Document" onClick={() => window.open(selectedUserDetails.kyc.idDocumentUrl, '_blank')} />
                                    ) : (
                                      <span className="text-[9px] text-slate-600 font-semibold my-auto">No Photo</span>
                                    )}
                                    <span className="text-[7px] font-black text-slate-500">EXHIBIT A</span>
                                  </div>

                                  <div className="bg-black/20 p-2.5 rounded-xl border border-white/5 flex flex-col items-center justify-between text-center min-h-[170px]" style={{contentVisibility: 'auto'}}>
                                    <p className="text-[8px] font-black uppercase text-slate-500 tracking-wider">Proof of Residence</p>
                                    {selectedUserDetails.kyc.addressProofUrl ? (
                                      <img src={selectedUserDetails.kyc.addressProofUrl} className="w-20 h-12 object-contain rounded border border-white/10 cursor-zoom-in hover:scale-105 transition-transform" alt="Address Proof" onClick={() => window.open(selectedUserDetails.kyc.addressProofUrl, '_blank')} />
                                    ) : (
                                      <span className="text-[9px] text-slate-600 font-semibold my-auto">No Photo</span>
                                    )}
                                    <span className="text-[7px] font-black text-slate-500">EXHIBIT B</span>
                                  </div>
                                </div>
                              </div>

                              {/* Approvals Banner inside User Inspect modal */}
                              {selectedUserDetails.kyc.status === 'pending' && (
                                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between gap-3 text-xs">
                                  <div className="flex items-center gap-2 text-amber-300">
                                    <FiAlertCircle className="shrink-0 animate-pulse" />
                                    <span>This dossier is currently <strong>awaiting compliant vetting</strong>.</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleKYCAction(selectedUserDetails.kyc.id, 'reject')}
                                      className="px-3 py-1.5 rounded-lg bg-rose-600/30 text-rose-300 hover:bg-rose-600/50 border border-rose-500/20 font-bold transition-all"
                                      disabled={kycActionLoading === selectedUserDetails.kyc.id}
                                    >
                                      Decline
                                    </button>
                                    <button
                                      onClick={() => handleKYCAction(selectedUserDetails.kyc.id, 'approve')}
                                      className="px-3 py-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 font-black transition-all"
                                      disabled={kycActionLoading === selectedUserDetails.kyc.id}
                                    >
                                      Approve
                                    </button>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Accounts Grid */}
                        <div className="space-y-2">
                          <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Active Accounts</p>
                          <div className="overflow-x-auto border border-white/5 rounded-xl bg-black/25">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-white/5 uppercase font-bold text-slate-500 text-[10px] tracking-wider">
                                <tr>
                                  <th className="px-4 py-3">Account Number</th>
                                  <th className="px-4 py-3">Type</th>
                                  <th className="px-4 py-3">Balance</th>
                                  <th className="px-4 py-3 text-right">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5 text-slate-300">
                                {(selectedUserDetails.accounts || []).length === 0 ? (
                                  <tr>
                                    <td colSpan={4} className="px-4 py-6 text-center text-slate-500 font-bold uppercase tracking-wider">No active accounts</td>
                                  </tr>
                                ) : (
                                  selectedUserDetails.accounts.map((acc: any) => (
                                    <tr key={acc.id} className="hover:bg-white/5 transition-colors">
                                      <td className="px-4 py-3 font-mono font-bold text-white">{acc.accountNumber}</td>
                                      <td className="px-4 py-3 uppercase tracking-wider text-[10px]">{acc.accountType}</td>
                                      <td className="px-4 py-3 font-mono font-bold text-emerald-400">${parseFloat(acc.balance).toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                                      <td className="px-4 py-3 text-right">
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${acc.status === 'active' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                          {acc.status}
                                        </span>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Recent Transactions Ledger */}
                        <div className="space-y-2">
                          <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Recent Transactions (Last 10 Logs)</p>
                          <div className="overflow-x-auto border border-white/5 rounded-xl bg-black/25">
                            <table className="w-full text-xs text-left">
                              <thead className="bg-white/5 uppercase font-bold text-slate-500 text-[10px] tracking-wider">
                                <tr>
                                  <th className="px-4 py-3">Reference / Desc</th>
                                  <th className="px-4 py-3">Type</th>
                                  <th className="px-4 py-3">Amount</th>
                                  <th className="px-4 py-3">Timestamp</th>
                                  <th className="px-4 py-3 text-right">Status</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5 text-slate-300">
                                {(selectedUserDetails.recentTransactions || []).length === 0 ? (
                                  <tr>
                                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500 font-bold uppercase tracking-wider">No transaction logs recorded</td>
                                  </tr>
                                ) : (
                                  selectedUserDetails.recentTransactions.map((tx: any) => (
                                    <tr key={tx.id} className="hover:bg-white/5 transition-colors">
                                      <td className="px-4 py-3 font-medium text-white max-w-[180px] truncate" title={tx.description}>{tx.description || tx.reference}</td>
                                      <td className="px-4 py-3 uppercase tracking-wider text-[10px]">{tx.type}</td>
                                      <td className={`px-4 py-3 font-mono font-bold ${tx.type === 'deposit' ? 'text-emerald-400' : 'text-slate-200'}`}>
                                        {tx.type === 'deposit' ? '+' : '-'}${parseFloat(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                      </td>
                                      <td className="px-4 py-3 font-mono text-[10px] text-slate-500">{new Date(tx.createdAt).toLocaleString()}</td>
                                      <td className="px-4 py-3 text-right">
                                        <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                                          tx.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                                          tx.status === 'pending' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'
                                        }`}>
                                          {tx.status}
                                        </span>
                                      </td>
                                    </tr>
                                  ))
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 text-center text-rose-400 text-sm font-semibold">
                         Could not fetch financial profile reports.
                      </div>
                    )}

                    <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row gap-3">
                      <PremiumButton onClick={() => setModalType('block')} variant="secondary" className="flex-1 text-amber-400 border-amber-500/20 hover:bg-amber-500/10 hover:border-amber-500/50">
                        <FiLock className="mr-2" /> Block User
                      </PremiumButton>
                      <PremiumButton onClick={() => setModalType('delete')} variant="secondary" className="flex-1 text-rose-400 border-rose-500/20 hover:bg-rose-500/10 hover:border-rose-500/50">
                        <FiTrash2 className="mr-2" /> Delete User
                      </PremiumButton>
                      <PremiumButton onClick={() => handleResetPassword(selectedUser.id)} variant="secondary" className="flex-1 text-blue-400 border-blue-500/20 hover:bg-blue-500/10 hover:border-blue-500/50">
                        <FiRefreshCw className="mr-2 animate-pulse" /> Reset Password
                      </PremiumButton>
                      <PremiumButton onClick={() => setShowModal(false)} variant="secondary" className="flex-1">
                        Close
                      </PremiumButton>
                    </div>
                  </div>
                )}

                {modalType === 'delete' && (
                  <div className="space-y-6 text-center">
                    <div className="w-20 h-20 rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20 flex items-center justify-center mx-auto mb-4">
                       <FiTrash2 size={32} />
                    </div>
                    <p className="text-slate-300 text-sm">
                      Executing this command will permanently delete <span className="font-bold text-white font-mono">{selectedUser.email}</span> from the database. 
                    </p>
                    <div className="flex gap-3 pt-4">
                      <PremiumButton onClick={() => setShowModal(false)} variant="secondary" className="flex-1">Cancel</PremiumButton>
                      <PremiumButton onClick={() => handleDeleteUser(selectedUser.id)} className="flex-1 !bg-rose-600 hover:!bg-rose-500">Confirm Delete</PremiumButton>
                    </div>
                  </div>
                )}

                {modalType === 'block' && (
                  <div className="space-y-6 text-center">
                    <div className="w-20 h-20 rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20 flex items-center justify-center mx-auto mb-4">
                       <FiLock size={32} />
                    </div>
                    <p className="text-slate-300 text-sm">
                      You are about to block <span className="font-bold text-white font-mono">{selectedUser.email}</span>. Their access tokens will be invalidated immediately.
                    </p>
                    <div className="flex gap-3 pt-4">
                      <PremiumButton onClick={() => setShowModal(false)} variant="secondary" className="flex-1">Cancel</PremiumButton>
                      <PremiumButton onClick={() => handleStatusChange(selectedUser.id, 'blocked')} className="flex-1 !bg-amber-600 hover:!bg-amber-500 !text-white">Confirm Block</PremiumButton>
                    </div>
                  </div>
                )}
              </PremiumCard>
            </motion.div>
          </div>
        )}

        {showKycModal && selectedKyc && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setShowKycModal(false)} />
            
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <PremiumCard className="overflow-hidden border-white/10 shadow-2xl bg-slate-950">
                <div className="flex justify-between items-center mb-6">
                   <h2 className="font-display font-bold text-xl flex items-center gap-2 text-amber-400">
                     <FiShield /> Review KYC Documents
                   </h2>
                   <button onClick={() => setShowKycModal(false)} className="text-slate-400 hover:text-white transition-colors">
                     <FiX size={24} />
                   </button>
                </div>

                <div className="space-y-6">
                  {/* Personal Demographics Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/3 p-5 rounded-2xl border border-white/5">
                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-3">Applicant Parameters</p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Designation:</span><span className="font-bold text-white">{selectedKyc.firstName} {selectedKyc.lastName}</span></div>
                        <div className="flex justify-between text-sm py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Phone Vector:</span><span className="font-mono text-white">{selectedKyc.phone}</span></div>
                        <div className="flex justify-between text-sm py-1 border-b border-white/3"><span className="text-slate-400 font-medium">National ID / SSN:</span><span className="font-mono text-white">{selectedKyc.ssn}</span></div>
                        <div className="flex justify-between text-sm py-1"><span className="text-slate-400 font-medium">Genesis Date (DOB):</span><span className="font-mono text-white">{new Date(selectedKyc.dateOfBirth).toLocaleDateString()}</span></div>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-3">Residential & Financial Vectors</p>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Residential Node:</span><span className="font-bold text-white max-w-[200px] truncate" title={`${selectedKyc.street}, ${selectedKyc.city}`}>{selectedKyc.street}, {selectedKyc.city}</span></div>
                        <div className="flex justify-between text-sm py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Region Status:</span><span className="font-bold text-white">{selectedKyc.state}, {selectedKyc.zipCode}, {selectedKyc.country}</span></div>
                        <div className="flex justify-between text-sm py-1 border-b border-white/3"><span className="text-slate-400 font-medium">Corporation / Employer:</span><span className="font-medium text-white">{selectedKyc.employer} ({selectedKyc.jobTitle})</span></div>
                        <div className="flex justify-between text-sm py-1"><span className="text-slate-400 font-medium">Declared Revenue (Income):</span><span className="font-mono font-bold text-emerald-400">${parseFloat(selectedKyc.income).toLocaleString()} / year</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Uploaded Documents Grid */}
                  <div className="space-y-4">
                    <p className="text-xs font-black uppercase text-slate-400 tracking-widest">Client Document Exhibits</p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      
                      {/* Face Scan Exhibition */}
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-between min-h-[300px]">
                        <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest mb-3">Facial Verification Frame</p>
                        {selectedKyc.faceVerificationUrl ? (
                          <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex items-center justify-center bg-slate-900 my-auto">
                            <img src={selectedKyc.faceVerificationUrl} className="w-full h-full object-cover scale-110" alt="Biometric Face Verification" />
                          </div>
                        ) : (
                          <div className="w-40 h-40 rounded-full bg-slate-900 border border-dashed border-white/10 flex items-center justify-center text-slate-500 my-auto text-xs font-semibold">No Biometric Render</div>
                        )}
                        <span className="mt-4 px-2 py-0.5 rounded text-[8px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">Liveness Checked</span>
                      </div>

                      {/* Government ID Exhibition */}
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-between min-h-[300px]">
                        <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest mb-3">Govt Issued Registration ID</p>
                        {selectedKyc.idDocumentUrl ? (
                          <div className="w-full h-40 rounded-xl overflow-hidden border border-white/5 bg-slate-900 my-auto flex items-center justify-center">
                            <img src={selectedKyc.idDocumentUrl} className="w-full h-full object-contain cursor-zoom-in hover:scale-105 transition-transform" alt="Government ID" onClick={() => window.open(selectedKyc.idDocumentUrl, '_blank')} />
                          </div>
                        ) : (
                          <div className="w-full h-40 rounded-xl bg-slate-900 border border-dashed border-white/10 flex items-center justify-center text-slate-500 my-auto text-xs font-semibold">No Document Copy</div>
                        )}
                        <span className="mt-4 text-[9px] text-slate-400 font-medium font-semibold">Click image to inspect source URL</span>
                      </div>

                      {/* Proof of Residency Exhibition */}
                      <div className="bg-black/30 border border-white/5 rounded-2xl p-4 flex flex-col items-center justify-between min-h-[300px]">
                        <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest mb-3">Proof of Residency (Utility)</p>
                        {selectedKyc.addressProofUrl ? (
                          <div className="w-full h-40 rounded-xl overflow-hidden border border-white/5 bg-slate-900 my-auto flex items-center justify-center">
                            <img src={selectedKyc.addressProofUrl} className="w-full h-full object-contain cursor-zoom-in hover:scale-105 transition-transform" alt="Address Proof" onClick={() => window.open(selectedKyc.addressProofUrl, '_blank')} />
                          </div>
                        ) : (
                          <div className="w-full h-40 rounded-xl bg-slate-900 border border-dashed border-white/10 flex items-center justify-center text-slate-500 my-auto text-xs font-semibold">No Proof Uploaded</div>
                        )}
                        <span className="mt-4 text-[9px] text-slate-400 font-medium font-semibold">Click image to inspect source URL</span>
                      </div>

                    </div>
                  </div>

                  {/* Rejection protocol inputs */}
                  {showRejectInput && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="bg-rose-950/20 border border-rose-500/20 p-5 rounded-2xl space-y-4">
                      <label className="text-xs font-black uppercase text-rose-455 tracking-widest ml-1 block">Declare Refusal Parameter (Rejection Reason)</label>
                      <input 
                        className="w-full bg-slate-900 border border-rose-500/30 text-white rounded-xl px-4 py-3 focus:outline-none focus:border-rose-500 transition-colors h-[46px]"
                        placeholder="State reasons for identification failure..."
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                      />
                      <div className="flex gap-3 justify-end">
                        <PremiumButton variant="secondary" onClick={() => setShowRejectInput(false)} className="!py-2 !px-4 text-xs font-semibold">Abort Refusal</PremiumButton>
                        <PremiumButton onClick={() => handleKYCAction(selectedKyc.id, 'reject', rejectionReason)} className="!bg-rose-650 hover:!bg-rose-550 !py-2 !px-4 text-xs text-white" disabled={!rejectionReason}>Confirm Refusal</PremiumButton>
                      </div>
                    </motion.div>
                  )}

                  {/* Central Control Hub */}
                  {!showRejectInput && (
                    <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row gap-4">
                      <PremiumButton
                        variant="secondary"
                        onClick={() => setShowRejectInput(true)}
                        className="flex-1 !text-rose-400 !border-rose-500/25 hover:!bg-rose-500/10 hover:!border-rose-500/40 font-semibold"
                        disabled={kycActionLoading === selectedKyc.id}
                      >
                        Decline Application
                      </PremiumButton>
                      <PremiumButton
                        onClick={() => handleKYCAction(selectedKyc.id, 'approve')}
                        className="flex-1 shadow-[0_0_20px_rgba(16,185,129,0.2)] bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                        disabled={kycActionLoading === selectedKyc.id}
                      >
                        Approve Credentials
                      </PremiumButton>
                    </div>
                  )}
                </div>
              </PremiumCard>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagementPage;

import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { UserCog, Plus, Trash2, Edit2, X, ShieldAlert, Check, Search, Filter, Eye } from 'lucide-react';

interface User {
    id: number;
    username: string;
    role: string;
    createdAt: string;
    loginAttempts: number;
}

export const SuperAdminDashboard: React.FC = () => {
    const { user } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [detailedUser, setDetailedUser] = useState<any>(null);
    const [isFetchingDetails, setIsFetchingDetails] = useState(false);

    // Search and Filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');

    // Form state
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('student');

    const fetchUsers = async () => {
        try {
            setIsLoading(true);
            const response = await api.get('/superadmin/users');
            setUsers(response.data);
            setError(null);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to fetch users');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'super_admin') {
            fetchUsers();
        }
    }, [user]);

    useEffect(() => {
        const fetchUserDetails = async () => {
            if (modalMode === 'view' && selectedUser) {
                try {
                    setIsFetchingDetails(true);
                    const response = await api.get(`/superadmin/users/${selectedUser.id}`);
                    setDetailedUser(response.data);
                } catch (err: any) {
                    console.error('Failed to fetch user details:', err);
                } finally {
                    setIsFetchingDetails(false);
                }
            } else {
                setDetailedUser(null);
            }
        };
        fetchUserDetails();
    }, [modalMode, selectedUser]);

    const openModal = (mode: 'create' | 'edit' | 'view', userToEdit?: User) => {
        setModalMode(mode);
        if ((mode === 'edit' || mode === 'view') && userToEdit) {
            setSelectedUser(userToEdit);
            setUsername(userToEdit.username);
            setPassword(''); // Don't show existing password
            setRole(userToEdit.role);
        } else {
            setSelectedUser(null);
            setUsername('');
            setPassword('');
            setRole('student');
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (modalMode === 'create') {
                await api.post('/superadmin/users', { username, password, role });
            } else if (modalMode === 'edit' && selectedUser) {
                const payload: any = { username, role };
                if (password) payload.password = password;
                await api.put(`/superadmin/users/${selectedUser.id}`, payload);
            }
            fetchUsers();
            closeModal();
        } catch (err: any) {
            alert(err.response?.data?.message || 'An error occurred');
        }
    };

    const handleDelete = async (userId: number, currentRole: string) => {
        if (currentRole === 'super_admin') {
            alert("Warning: You cannot delete a super_admin account from here.");
            return;
        }

        if (window.confirm('Are you absolutely sure you want to delete this user? This will also delete their related profiles and data.')) {
            try {
                await api.delete(`/superadmin/users/${userId}`);
                fetchUsers();
            } catch (err: any) {
                alert(err.response?.data?.message || 'Failed to delete user');
            }
        }
    };

    if (user?.role !== 'super_admin') {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center text-gray-500">
                <ShieldAlert className="w-16 h-16 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
                <p>You do not have permission to view this page.</p>
            </div>
        );
    }

    const filteredUsers = users.filter(u => {
        const matchesSearch = u.username.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === 'all' || u.role === roleFilter;
        return matchesSearch && matchesRole;
    });

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <UserCog className="w-7 h-7 text-indigo-600" />
                        Account Management
                    </h1>
                    <p className="text-gray-500 mt-1">Manage system accounts across all roles</p>
                </div>
                <button
                    onClick={() => openModal('create')}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg hover:bg-indigo-700 transition-colors shadow-sm font-medium focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
                >
                    <Plus className="w-5 h-5" />
                    Add New User
                </button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-200">
                    {error}
                </div>
            )}

            <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by username..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-shadow"
                    />
                </div>
                <div className="relative w-full sm:w-64">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 z-10" />
                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 outline-none transition-shadow appearance-none cursor-pointer"
                    >
                        <option value="all">All Roles</option>
                        <option value="student">Student</option>
                        <option value="instructor">Instructor</option>
                        <option value="coordinator">Coordinator</option>
                        <option value="registrar">Registrar</option>
                        <option value="vice_dean">Vice Dean</option>
                        <option value="dean">Dean</option>
                        <option value="vpaa">Admin (VPAA)</option>
                        <option value="super_admin">Super Admin</option>
                    </select>
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">User</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Role</th>
                                <th scope="col" className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Joined</th>
                                <th scope="col" className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                        Loading users...
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                        No users match the current search and filter criteria.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((u) => (
                                    <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0">
                                                    <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center border border-indigo-200">
                                                        <span className="text-indigo-700 font-bold">{u.username.charAt(0).toUpperCase()}</span>
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-bold text-gray-900">{u.username}</div>
                                                    <div className="text-sm text-gray-500">ID: {u.id} • Logins: {u.loginAttempts}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize border
                                                ${u.role === 'super_admin' ? 'bg-purple-100 text-purple-800 border-purple-200' :
                                                  u.role === 'vpaa' || u.role === 'dean' ? 'bg-red-100 text-red-800 border-red-200' :
                                                  u.role === 'registrar' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                                                  u.role === 'instructor' ? 'bg-amber-100 text-amber-800 border-amber-200' :
                                                  u.role === 'coordinator' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                                                  'bg-gray-100 text-gray-800 border-gray-200'}`}
                                            >
                                                {u.role.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(u.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end gap-3">
                                                <button
                                                    onClick={() => openModal('view', u)}
                                                    className="text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 p-2 rounded-lg transition-colors"
                                                    title="View User Details"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => openModal('edit', u)}
                                                    className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 hover:bg-indigo-100 p-2 rounded-lg transition-colors"
                                                    title="Edit User"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(u.id, u.role)}
                                                    disabled={u.role === 'super_admin'}
                                                    className={`p-2 rounded-lg transition-colors ${
                                                        u.role === 'super_admin' 
                                                            ? 'text-gray-300 bg-gray-50 cursor-not-allowed' 
                                                            : 'text-red-600 hover:text-red-900 bg-red-50 hover:bg-red-100'
                                                    }`}
                                                    title={u.role === 'super_admin' ? "Cannot delete Super Admin" : "Delete User"}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Create/Edit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        {/* Overlay */}
                        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm transition-opacity" aria-hidden="true" onClick={closeModal}></div>

                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full border border-gray-200">
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h3 className="text-xl font-bold text-gray-900" id="modal-title">
                                    {modalMode === 'create' ? 'Create New User' : modalMode === 'edit' ? 'Edit User Account' : 'User Account Details'}
                                </h3>
                                <button
                                    onClick={closeModal}
                                    className="bg-white rounded-xl p-1.5 text-gray-400 hover:text-gray-500 hover:bg-gray-100 transition-colors focus:outline-none"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                            
                            {modalMode === 'view' && selectedUser ? (
                                <div className="px-6 py-6 space-y-5">
                                    {isFetchingDetails ? (
                                        <div className="text-center py-8 text-gray-500">Loading user details...</div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="col-span-2 sm:col-span-1">
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">User ID</label>
                                                <div className="text-gray-900 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200">{selectedUser.id}</div>
                                            </div>
                                            <div className="col-span-2 sm:col-span-1">
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Role</label>
                                                <div className="text-gray-900 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200 capitalize">{selectedUser.role.replace('_', ' ')}</div>
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Username</label>
                                                <div className="text-gray-900 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200">{selectedUser.username}</div>
                                            </div>

                                            {detailedUser?.role === 'student' && detailedUser?.studentNumber && (
                                                <>
                                                    <div className="col-span-2 sm:col-span-1">
                                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Student ID</label>
                                                        <div className="text-gray-900 bg-indigo-50 px-4 py-2.5 rounded-xl border border-indigo-100 font-medium">{detailedUser.studentNumber}</div>
                                                    </div>
                                                    <div className="col-span-2 sm:col-span-1">
                                                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Course</label>
                                                        <div className="text-gray-900 bg-indigo-50 px-4 py-2.5 rounded-xl border border-indigo-100 font-medium">{detailedUser.courseName || 'N/A'}</div>
                                                    </div>
                                                    {detailedUser.progress && (
                                                        <div className="col-span-2 mt-2 p-4 bg-gray-50 rounded-xl border border-gray-200">
                                                            <div className="flex justify-between items-center mb-2">
                                                                <h4 className="text-sm font-bold text-gray-900">Program Completion Tracking</h4>
                                                                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-full">{detailedUser.progress.percentage}%</span>
                                                            </div>
                                                            <div className="w-full bg-gray-200 rounded-full h-2 mb-3 overflow-hidden">
                                                                <div 
                                                                    className="bg-indigo-600 h-2 rounded-full transition-all" 
                                                                    style={{ width: `${detailedUser.progress.percentage}%` }}
                                                                ></div>
                                                            </div>
                                                            <div className="flex justify-between text-xs font-medium text-gray-500">
                                                                <span className="text-green-600 font-bold">Passed: {detailedUser.progress.passedSubjects}</span>
                                                                <span className="text-orange-500 font-bold">Remaining: {detailedUser.progress.remainingSubjects}</span>
                                                                <span>Total Required: {detailedUser.progress.totalSubjects}</span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </>
                                            )}

                                            <div className="col-span-2 sm:col-span-1">
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Date Joined</label>
                                                <div className="text-gray-900 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200">{new Date(selectedUser.createdAt).toLocaleString()}</div>
                                            </div>
                                            <div className="col-span-2 sm:col-span-1">
                                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Login Attempts</label>
                                                <div className="text-gray-900 bg-gray-50 px-4 py-2.5 rounded-xl border border-gray-200">{selectedUser.loginAttempts}</div>
                                            </div>
                                        </div>
                                    )}
                                    <div className="pt-4 flex justify-end border-t border-gray-100 mt-6">
                                        <button onClick={closeModal} className="px-6 py-2.5 border border-gray-300 rounded-xl shadow-sm text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none transition-all">Close</button>
                                    </div>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="px-6 py-6 space-y-5">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Username</label>
                                        <input
                                            type="text"
                                            required
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-shadow outline-none"
                                            placeholder="Enter a unique username"
                                        />
                                    </div>
                                    
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">
                                            {modalMode === 'create' ? 'Password' : 'New Password (Optional)'}
                                        </label>
                                        <input
                                            type="password"
                                            required={modalMode === 'create'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-shadow outline-none"
                                            placeholder={modalMode === 'create' ? "Enter password" : "Leave blank to keep unchanged"}
                                        />
                                        {modalMode === 'edit' && (
                                            <p className="mt-1 text-xs text-gray-500">Only fill this if you want to force-change their password.</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-1">Role Assignment</label>
                                        <select
                                            value={role}
                                            onChange={(e) => setRole(e.target.value)}
                                            className="w-full px-4 py-2.5 bg-white rounded-xl border border-gray-300 focus:ring-2 focus:ring-indigo-600 focus:border-indigo-600 transition-shadow outline-none cursor-pointer"
                                        >
                                            <option value="student">Student</option>
                                            <option value="instructor">Instructor (Faculty)</option>
                                            <option value="coordinator">Coordinator</option>
                                            <option value="registrar">Registrar</option>
                                            <option value="vice_dean">Vice Dean</option>
                                            <option value="dean">Dean</option>
                                            <option value="vpaa">Admin (VPAA)</option>
                                            <option value="super_admin">Super Admin</option>
                                        </select>
                                    </div>

                                    <div className="pt-4 flex gap-3 sm:flex-row-reverse border-t border-gray-100 mt-6">
                                        <button
                                            type="submit"
                                            className="w-full sm:w-auto flex justify-center items-center gap-2 px-6 py-2.5 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 transition-all active:scale-95"
                                        >
                                            <Check className="w-4 h-4" />
                                            {modalMode === 'create' ? 'Create Account' : 'Save Changes'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={closeModal}
                                            className="mt-3 sm:mt-0 w-full sm:w-auto flex justify-center px-6 py-2.5 border border-gray-300 rounded-xl shadow-sm text-sm font-bold text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 transition-all"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

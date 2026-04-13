import React, { useState, useEffect } from 'react';
import { fetchAPI } from '../api/api';
import { Users, UserPlus } from 'lucide-react';
import { motion } from 'framer-motion';

const UserManagement: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const [form, setForm] = useState({ username: '', password: '', role: 'user' });

    const loadUsers = async () => {
        setLoading(true);
        try {
            const res = await fetchAPI<any>('/users');
            if (res.success) setUsers(res.data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await fetchAPI('/users', {
                method: 'POST',
                body: JSON.stringify(form)
            });
            alert('User created successfully');
            setForm({ username: '', password: '', role: 'user' });
            loadUsers();
        } catch (error: any) {
            alert(error.message || 'Error creating user');
        }
    };

    return (
        <div className="fade-in max-w-5xl mx-auto">
            <div className="mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-gray-800">User Management</h2>
                <p className="text-gray-500 text-sm mt-1">Super Admin portal to manage platform access.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1">
                    <motion.div initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                            <UserPlus className="text-brand-600 mr-3 w-5 h-5"/>
                            <h3 className="font-bold text-gray-800 text-lg">Add User</h3>
                        </div>
                        <form onSubmit={handleCreate} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                                <input value={form.username} onChange={e=>setForm({...form, username: e.target.value})} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                <input value={form.password} onChange={e=>setForm({...form, password: e.target.value})} type="password" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                <select value={form.role} onChange={e=>setForm({...form, role: e.target.value})} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                    <option value="user">User (View Only)</option>
                                    <option value="admin">Administrator</option>
                                    <option value="superadmin">Super Admin</option>
                                </select>
                            </div>
                            <button type="submit" className="w-full py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium shadow-md transition-all mt-4">
                                Create Account
                            </button>
                        </form>
                    </motion.div>
                </div>

                <div className="lg:col-span-2">
                    <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                            <Users className="text-brand-600 mr-3 w-5 h-5"/>
                            <h3 className="font-bold text-gray-800 text-lg">Active Users</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-100">
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">ID</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Username</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan={4} className="text-center py-6">Loading...</td></tr>
                                    ) : (
                                        users.map(u => (
                                            <tr key={u.id} className="border-b border-gray-50 hover:bg-gray-50">
                                                <td className="px-6 py-3 text-sm text-gray-500">{u.id}</td>
                                                <td className="px-6 py-3 text-sm font-medium text-gray-800">{u.username}</td>
                                                <td className="px-6 py-3 text-sm"><span className={`px-2 py-1 text-xs rounded-full font-bold uppercase tracking-wider ${u.role==='superadmin'?'bg-purple-100 text-purple-700' : u.role==='admin' ? 'bg-brand-100 text-brand-700' : 'bg-gray-100 text-gray-700'}`}>{u.role}</span></td>
                                                <td className="px-6 py-3 text-sm text-right">
                                                    <button className="text-brand-600 hover:text-brand-800 font-semibold mr-3">Edit</button>
                                                    <button className="text-red-500 hover:text-red-700 font-semibold">Delete</button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

export default UserManagement;

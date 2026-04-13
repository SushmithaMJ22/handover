import React, { useEffect, useState } from 'react';
import { fetchAPI } from '../api/api';
import type { Handover } from '../api/api';
import { Search, FolderOpen, Eye, X, Trash2, Edit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getAuthUser } from '../api/api';

const ViewHandover: React.FC = () => {
    const [handovers, setHandovers] = useState<Handover[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [regionFilter, setRegionFilter] = useState('');
    const [selectedHandover, setSelectedHandover] = useState<Handover | null>(null);
    const user = getAuthUser();

    const loadData = async () => {
        setLoading(true);
        try {
            // Build query params
            const params = new URLSearchParams();
            if (regionFilter) params.append('region', regionFilter);
            
            // Search logic could also be server-side, but standard approach using /handover?region=...
            // And client-side search for the text box.
            const data = await fetchAPI<any>(`/handover?${params.toString()}`);
            if (data && data.success) {
                setHandovers(data.data as Handover[]);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [regionFilter]);

    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this handover?")) {
            try {
                await fetchAPI(`/handover/${id}`, { method: 'DELETE' });
                alert("Handover deleted successfully");
                loadData();
            } catch (err: any) {
                alert(err.message || 'Failed to delete');
            }
        }
    };

    const filtered = handovers.filter(ho => {
        const search = searchTerm.toLowerCase();
        return (
            (ho.customerInfo?.customerName || '').toLowerCase().includes(search) ||
            (ho.teamInfo?.psEngineer || '').toLowerCase().includes(search) ||
            (ho.productDetails?.product || '').toLowerCase().includes(search)
        );
    });

    return (
        <div className="fade-in pb-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-800">Handover Records</h2>
                    <p className="text-gray-500 text-xs md:text-sm mt-1">Manage and track all submitted project handovers.</p>
                </div>
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5"/>
                    <input 
                        type="text" 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search by customer, engineer, or product..." 
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                    />
                </div>
                <select 
                    value={regionFilter}
                    onChange={e => setRegionFilter(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white min-w-[150px]"
                >
                    <option value="">All Regions</option>
                    <option value="India">India</option>
                    <option value="United States">United States</option>
                    <option value="United Kingdom">United Kingdom</option>
                    <option value="Australia">Australia</option>
                    <option value="Germany">Germany</option>
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-gray-50 border-b border-gray-200">
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Customer</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Product</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Engineer</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-10">
                                        <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto"></div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6}>
                                        <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                                <FolderOpen className="text-gray-400 w-8 h-8"/>
                                            </div>
                                            <h4 className="text-gray-800 font-semibold">No handovers found</h4>
                                            <p className="text-gray-500 text-sm mt-1">Try adjusting your search or filters.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                filtered.map(ho => (
                                    <tr 
                                        key={ho.id} 
                                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                                        onClick={() => setSelectedHandover(ho)}
                                    >
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{ho.customerInfo?.customerName}</div>
                                            <div className="text-xs text-gray-500">{ho.customerInfo?.region}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ho.productDetails?.product}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{ho.teamInfo?.psEngineer}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {ho.submittedAt ? new Date(ho.submittedAt).toLocaleDateString() : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                                Submitted
                                            </span>
                                        </td>
                                            <div className="flex justify-end gap-3">
                                                <button className="text-brand-600 hover:text-brand-900 font-bold flex items-center">
                                                    <Eye className="w-4 h-4 mr-1" /> View
                                                </button>
                                                {(user?.role === 'admin' || user?.role === 'superadmin') && (
                                                    <button 
                                                        className="text-red-500 hover:text-red-700 font-bold flex items-center"
                                                        onClick={(e) => handleDelete(e, ho.id)}
                                                    >
                                                        <Trash2 className="w-4 h-4 mr-1" /> Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* View Modal */}
            <AnimatePresence>
                {selectedHandover && (
                    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }} 
                            animate={{ opacity: 1 }} 
                            exit={{ opacity: 0 }} 
                            className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm"
                            onClick={() => setSelectedHandover(null)}
                        />
                        
                        <motion.div 
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="bg-white rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col w-full max-w-2xl relative z-[61]"
                        >
                            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                                <h3 className="font-bold text-gray-800">Handover Details</h3>
                                <button className="text-gray-400 hover:text-gray-600 transition-colors" onClick={() => setSelectedHandover(null)}>
                                    <X className="w-5 h-5"/>
                                </button>
                            </div>
                            
                            <div className="p-6 overflow-y-auto custom-scrollbar flex-1 space-y-6">
                                <div className="flex justify-between items-start border-b pb-4">
                                    <div>
                                        <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Customer Info</h4>
                                        <p className="text-xl font-bold text-gray-800">{selectedHandover.customerInfo?.customerName}</p>
                                        <p className="text-sm text-gray-500">{selectedHandover.customerInfo?.region}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="px-3 py-1 bg-brand-100 text-brand-700 text-xs font-bold rounded-full">{selectedHandover.id}</span>
                                        <p className="text-xs text-gray-400 mt-2">Submitted: {selectedHandover.submittedAt ? new Date(selectedHandover.submittedAt).toLocaleDateString() : 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Team Details</h5>
                                        <div className="space-y-1">
                                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">PS Engineer:</span> {selectedHandover.teamInfo?.psEngineer}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Reviewer:</span> {selectedHandover.teamInfo?.psReviewer}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Support Ticket:</span> {selectedHandover.teamInfo?.supportTicket}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Product Details</h5>
                                        <div className="space-y-1">
                                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Product:</span> {selectedHandover.productDetails?.product}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Sub Product:</span> {selectedHandover.productDetails?.subProduct}</p>
                                            <p className="text-sm text-gray-600"><span className="font-semibold text-gray-800">Platform:</span> {selectedHandover.productDetails?.platform}</p>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Remarks</h5>
                                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-100 italic text-gray-700 text-sm">
                                        "{selectedHandover.remarks || 'No remarks provided.'}"
                                    </div>
                                </div>
                            </div>
                            
                            <div className="px-6 py-4 border-t border-gray-100 flex justify-end bg-gray-50">
                                <button className="px-6 py-2 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-all" onClick={() => setSelectedHandover(null)}>Close</button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ViewHandover;

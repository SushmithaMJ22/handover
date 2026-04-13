import React, { useEffect, useState } from 'react';
import { fetchAPI } from '../api/api';
import { FileText, Clock, CheckCheck, Globe, ArrowUp, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const Dashboard: React.FC = () => {
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                // Let's grab the YTD report to feed the dashboard briefly
                const data = await fetchAPI<any>('/reports/ytd');
                if (data.success) {
                    setReport(data.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    if (loading) {
        return <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent mx-auto mt-20"></div>;
    }

    const total = report?.total_handovers || 0;
    const topRegion = report?.by_region ? Object.keys(report.by_region).sort((a,b) => report.by_region[b] - report.by_region[a])[0] || 'N/A' : 'N/A';

    return (
        <div className="fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Handovers */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col cursor-pointer group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-brand-50 rounded-full z-0 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Total Handovers</p>
                            <h3 className="text-3xl font-bold text-gray-800">{total}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-brand-100 text-brand-600 flex items-center justify-center">
                            <FileText size={20}/>
                        </div>
                    </div>
                </motion.div>

                {/* Pending Reviews */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col cursor-pointer group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-orange-50 rounded-full z-0 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Pending Reviews</p>
                            <h3 className="text-3xl font-bold text-gray-800">0</h3> {/* Mock, API doesn't specify pending currently */}
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
                            <Clock size={20}/>
                        </div>
                    </div>
                    <div className="relative z-10 mt-4 flex items-center text-sm">
                        <span className="text-red-500 font-semibold flex items-center">
                            <AlertCircle className="w-3 h-3 mr-1" /> Requires attention
                        </span>
                    </div>
                </motion.div>

                {/* Completed */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col cursor-pointer group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-blue-50 rounded-full z-0 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Completed (YTD)</p>
                            <h3 className="text-3xl font-bold text-gray-800">{total}</h3>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                            <CheckCheck size={20}/>
                        </div>
                    </div>
                    <div className="relative z-10 mt-4 flex items-center text-sm">
                        <span className="text-emerald-500 font-semibold flex items-center">
                            <ArrowUp className="w-3 h-3 mr-1" /> 5%
                        </span>
                        <span className="text-gray-400 ml-2">from last year</span>
                    </div>
                </motion.div>

                {/* Active Regions */}
                <motion.div 
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col group relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-purple-50 rounded-full z-0 group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-gray-500 mb-1">Active Regions</p>
                            <h3 className="text-3xl font-bold text-gray-800 flex items-center text-xl">
                                {topRegion}
                            </h3>
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center">
                            <Globe size={20}/>
                        </div>
                    </div>
                    <div className="relative z-10 mt-4 flex items-center text-sm">
                        <span className="text-gray-500 font-medium">Top performing: <span className="text-gray-800">{topRegion}</span></span>
                    </div>
                </motion.div>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Welcome to Handover Dashboard</h3>
                <p className="text-gray-600 mb-4">The dashboard statistics have been successfully connected to the FastAPI Reporting backend.</p>
                <div className="h-64 bg-gray-50 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400">
                    Detailed Chart Components can be implemented here...
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

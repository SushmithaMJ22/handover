import React, { useEffect, useState } from 'react';
import { fetchAPI } from '../api/api';
import { BarChart3, PieChart } from 'lucide-react';
import { motion } from 'framer-motion';

const Reports: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'last7days' | 'last30days' | 'qtd' | 'ytd'>('last30days');
    const [report, setReport] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadReport = async () => {
            setLoading(true);
            try {
                const data = await fetchAPI<any>(`/reports/${activeTab}`);
                if (data && data.success) {
                    setReport(data.data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadReport();
    }, [activeTab]);

    return (
        <div className="fade-in pb-10 max-w-7xl mx-auto">
            <div className="mb-6">
                <h2 className="text-xl md:text-2xl font-bold text-gray-800">Analytics & Reports</h2>
                <p className="text-gray-500 text-sm mt-1">View dynamic data aggregated directly from the backend.</p>
            </div>

            <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-200 mb-6 flex overflow-x-auto space-x-2 w-max">
                {[
                    { id: 'last7days', label: 'Last 7 Days' },
                    { id: 'last30days', label: 'Last 30 Days' },
                    { id: 'qtd', label: 'Quarter to Date' },
                    { id: 'ytd', label: 'Year to Date' }
                ].map(tab => (
                    <button 
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-6 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-brand-600 text-white shadow-md' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex justify-center items-center h-64 bg-white rounded-xl shadow-sm border border-gray-100">
                    <div className="animate-spin rounded-full h-8 w-8 border-4 border-brand-500 border-t-transparent"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center mb-6">
                            <PieChart className="text-brand-600 mr-2" />
                            <h3 className="text-lg font-bold text-gray-800">By Product Group</h3>
                        </div>
                        {report?.by_product && Object.keys(report.by_product).length > 0 ? (
                            <div className="space-y-4">
                                {Object.entries(report.by_product).map(([product, count]: any) => (
                                    <div key={product} className="flex justify-between items-center text-sm border-b border-gray-50 pb-2">
                                        <span className="font-semibold text-gray-700">{product}</span>
                                        <span className="bg-brand-100 text-brand-800 px-3 py-1 rounded-full">{count} Handovers</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm italic">No data perfectly matches this period.</p>
                        )}
                    </motion.div>

                    <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.1}} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                        <div className="flex items-center mb-6">
                            <BarChart3 className="text-brand-600 mr-2" />
                            <h3 className="text-lg font-bold text-gray-800">By Region</h3>
                        </div>
                        {report?.by_region && Object.keys(report.by_region).length > 0 ? (
                            <div className="space-y-4">
                                {Object.entries(report.by_region).map(([region, count]: any) => (
                                    <div key={region} className="flex flex-col mb-4">
                                        <div className="flex justify-between mb-1 text-sm">
                                            <span className="font-semibold text-gray-700">{region}</span>
                                            <span className="text-gray-500">{count}</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                                            <div className="bg-brand-500 h-2.5 rounded-full" style={{ width: `${Math.min(100, (count / report.total_handovers) * 100)}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-gray-500 text-sm italic">No region data reported in this period.</p>
                        )}
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Reports;

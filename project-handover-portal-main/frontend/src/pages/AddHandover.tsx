import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAPI } from '../api/api';
import { Building, Users, Server, Upload, MessageSquare, Send, ArrowLeft } from 'lucide-react';

const subProductMap: Record<string, string[]> = {
    "AVX": ["AVX 1000", "AVX 3000", "AVX 5000", "AVX 7000", "AVX 9000"],
    "APV": ["APV 1200", "APV 2600", "APV 3600", "APV 5600", "APV 7600"],
    "AG": ["AG 1000", "AG 2000", "AG 3000", "AG 4000"],
    "ASF": ["ASF 1000", "ASF 2000"],
    "AMP": ["AMP 10", "AMP 20", "AMP 30"],
    "Structure": ["Structure Basic", "Structure Pro", "Structure Enterprise"],
    "ZTAG": ["ZTAG 100", "ZTAG 200", "ZTAG 500"]
};

const defaultFormData = {
    customerName: '', contactName: '', contactNumber: '', email: '', region: '',
    psEngineer: '', salesPerson: '', psReviewer: '', supportTicket: '', supportReviewer: '',
    product: '', subProduct: '', platform: '', solution: '',
    remarks: '',
    hoReportCount: 0, signoffDocCount: 0, logFilesCount: 0
};

const AddHandover: React.FC = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState(defaultFormData);
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: value,
            // Reset subproduct if product changes
            ...(name === 'product' ? { subProduct: '' } : {})
        }));
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
        const files = e.target.files;
        setFormData(prev => ({ ...prev, [fieldName]: files ? files.length : 0 }));
    };

    const resetForm = () => {
        if (window.confirm('Are you sure you want to clear all entered data?')) {
            setFormData(defaultFormData);
            const fileInputs = document.querySelectorAll('input[type=file]') as NodeListOf<HTMLInputElement>;
            fileInputs.forEach(input => input.value = '');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const customId = 'HO-' + Math.floor(Math.random() * 9000 + 1000);

        const payload = {
            id: customId,
            customerInfo: {
                customerName: formData.customerName,
                contactName: formData.contactName,
                contactNumber: formData.contactNumber,
                email: formData.email,
                region: formData.region
            },
            teamInfo: {
                psEngineer: formData.psEngineer,
                salesPerson: formData.salesPerson,
                psReviewer: formData.psReviewer,
                supportTicket: formData.supportTicket,
                supportReviewer: formData.supportReviewer
            },
            productDetails: {
                product: formData.product,
                subProduct: formData.subProduct,
                platform: formData.platform,
                solution: formData.solution
            },
            remarks: formData.remarks,
            documents: {
                hoReportCount: formData.hoReportCount,
                signoffDocCount: formData.signoffDocCount,
                logFilesCount: formData.logFilesCount
            },
            submittedAt: new Date().toISOString()
        };

        try {
            await fetchAPI('/handover', {
                method: 'POST',
                body: JSON.stringify(payload)
            });
            alert('Handover submitted successfully!');
            navigate('/view-handover');
        } catch (error: any) {
            alert(error.message || 'Failed to submit handover');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fade-in pb-10 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-xl md:text-2xl font-bold text-gray-800">Add New Handover</h2>
                    <p className="text-gray-500 text-sm mt-1">Submit a new project handover from Professional Services to Technical Support.</p>
                </div>
                <button 
                    onClick={() => navigate('/dashboard')}
                    className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm flex items-center"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                {/* 1. Customer Info */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                        <Building className="text-brand-600 mr-3 w-5 h-5"/>
                        <h3 className="font-bold text-gray-800 text-lg">1. Customer Information</h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name <span className="text-red-500">*</span></label>
                            <input name="customerName" value={formData.customerName} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Person Name <span className="text-red-500">*</span></label>
                            <input name="contactName" value={formData.contactName} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number <span className="text-red-500">*</span></label>
                            <input name="contactNumber" value={formData.contactNumber} onChange={handleChange} type="tel" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address <span className="text-red-500">*</span></label>
                            <input name="email" value={formData.email} onChange={handleChange} type="email" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div className="lg:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-2">Region <span className="text-red-500">*</span></label>
                            <select name="region" value={formData.region} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                <option value="" disabled>Select a region</option>
                                <option value="India">India</option>
                                <option value="United States">United States</option>
                                <option value="United Kingdom">United Kingdom</option>
                                <option value="Australia">Australia</option>
                                <option value="Canada">Canada</option>
                                <option value="Germany">Germany</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 2. Team Info */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                        <Users className="text-brand-600 mr-3 w-5 h-5"/>
                        <h3 className="font-bold text-gray-800 text-lg">2. Team Information</h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">PS Engineer Name <span className="text-red-500">*</span></label>
                            <input name="psEngineer" value={formData.psEngineer} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Sales Person Name <span className="text-red-500">*</span></label>
                            <input name="salesPerson" value={formData.salesPerson} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">PS Reviewer <span className="text-red-500">*</span></label>
                            <input name="psReviewer" value={formData.psReviewer} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Support Ticket Number <span className="text-red-500">*</span></label>
                            <input name="supportTicket" value={formData.supportTicket} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Support Reviewer <span className="text-red-500">*</span></label>
                            <input name="supportReviewer" value={formData.supportReviewer} onChange={handleChange} type="text" required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none" />
                        </div>
                    </div>
                </div>

                {/* 3. Product Details */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                        <Server className="text-brand-600 mr-3 w-5 h-5"/>
                        <h3 className="font-bold text-gray-800 text-lg">3. Product Details</h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Product <span className="text-red-500">*</span></label>
                            <select name="product" value={formData.product} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                <option value="" disabled>Select Product</option>
                                {Object.keys(subProductMap).map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Sub Product <span className="text-red-500">*</span></label>
                            <select name="subProduct" value={formData.subProduct} onChange={handleChange} required disabled={!formData.product} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-gray-50 disabled:opacity-75 relative">
                                <option value="" disabled>Select Product First</option>
                                {formData.product && subProductMap[formData.product]?.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Platform <span className="text-red-500">*</span></label>
                            <select name="platform" value={formData.platform} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                <option value="" disabled>Select Platform</option>
                                <option value="Dedicated Hardware">Dedicated Hardware</option>
                                <option value="VMware">VMware</option>
                                <option value="AWS">AWS</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Solution <span className="text-red-500">*</span></label>
                            <select name="solution" value={formData.solution} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none bg-white">
                                <option value="" disabled>Select Solution</option>
                                <option value="SLB">SLB</option>
                                <option value="WAF">WAF</option>
                                <option value="SSL VPN">SSL VPN</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* 4. Document Upload Section (Mock visual UI, capturing length) */}
                 <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                        <Upload className="text-brand-600 mr-3 w-5 h-5"/>
                        <h3 className="font-bold text-gray-800 text-lg">4. Document Upload</h3>
                    </div>
                    <div className="p-6 grid grid-cols-1 gap-6">
                        <div className="border border-dashed border-gray-300 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">HO Report</label>
                            <input onChange={e => handleFileChange(e, 'hoReportCount')} type="file" className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700" />
                        </div>
                        <div className="border border-dashed border-gray-300 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Signoff Docs</label>
                            <input onChange={e => handleFileChange(e, 'signoffDocCount')} type="file" multiple className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700" />
                        </div>
                        <div className="border border-dashed border-gray-300 rounded-lg p-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Log Files</label>
                            <input onChange={e => handleFileChange(e, 'logFilesCount')} type="file" multiple className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700" />
                        </div>
                    </div>
                 </div>

                {/* 5. Remarks */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex items-center">
                        <MessageSquare className="text-brand-600 mr-3 w-5 h-5"/>
                        <h3 className="font-bold text-gray-800 text-lg">5. Remarks</h3>
                    </div>
                    <div className="p-6">
                        <textarea name="remarks" value={formData.remarks} onChange={handleChange} rows={5} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none resize-y" placeholder="Additional comments..."></textarea>
                    </div>
                </div>

                <div className="flex justify-end space-x-4 pt-4 mt-8">
                    <button type="button" onClick={resetForm} className="px-6 py-2.5 border border-gray-300 rounded-lg text-gray-700 bg-white hover:bg-gray-50 font-medium shadow-sm transition-colors">
                        Reset Form
                    </button>
                    <button disabled={loading} type="submit" className={`px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium shadow-md transition-all flex items-center ${loading?'opacity-50':''}`}>
                        <Send className="mr-2 w-4 h-4" />
                        {loading ? 'Submitting...' : 'Submit Handover'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddHandover;

import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, PieChart, CheckSquare, PlusCircle, BarChart3, Users, Menu, Bell, X } from 'lucide-react';
import { logout, getAuthUser } from '../api/api';

const Layout: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const user = getAuthUser();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    if (!user) {
        // Fallback catch if guard fails
        window.location.href = '/login';
        return null;
    }

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to sign out?')) {
            logout();
            navigate('/login');
        }
    };

    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    };

    const navLinkClass = ({ isActive }: { isActive: boolean }) => `
        flex items-center px-4 py-3 rounded-lg transition-colors group mb-2
        ${isActive ? 'bg-brand-600 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}
    `;

    const getPageTitle = () => {
        switch(location.pathname) {
            case '/dashboard': return 'Dashboard';
            case '/view-handover': return 'Handover Records';
            case '/add-handover': return 'Add Handover';
            case '/reports': return 'Reports';
            case '/users': return 'User Management';
            default: return 'Portal';
        }
    };

    return (
        <div className="bg-gray-50 text-gray-800 font-sans antialiased h-screen flex overflow-hidden">
            
            {/* Mobile Sidebar Overlay */}
            {mobileMenuOpen && (
                <div 
                    className="fixed inset-0 bg-gray-900 bg-opacity-50 z-20 md:hidden transition-opacity"
                    onClick={() => setMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside 
                className={`fixed inset-y-0 left-0 w-64 bg-gray-900 text-white flex flex-col transition-transform duration-300 z-30 shadow-xl md:relative md:translate-x-0 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="h-16 flex items-center px-6 border-b border-gray-800 bg-gray-900 justify-between">
                    <div className="flex items-center">
                        <CheckSquare className="text-brand-500 w-6 h-6 mr-3" />
                        <span className="text-lg font-bold tracking-wider uppercase text-gray-100">Handover<span className="text-brand-500">Hub</span></span>
                    </div>
                    <button className="md:hidden text-gray-400" onClick={() => setMobileMenuOpen(false)}>
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto py-6 px-3">
                    <NavLink to="/dashboard" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                        <PieChart className="w-5 h-5 mr-3 flex-shrink-0" />
                        <span className="font-medium">Dashboard</span>
                    </NavLink>
                    <NavLink to="/view-handover" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                        <CheckSquare className="w-5 h-5 mr-3 flex-shrink-0" />
                        <span className="font-medium">Handovers List</span>
                    </NavLink>
                    {(user.role === 'admin' || user.role === 'superadmin') && (
                        <NavLink to="/add-handover" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                            <PlusCircle className="w-5 h-5 mr-3 flex-shrink-0" />
                            <span className="font-medium">New Handover</span>
                        </NavLink>
                    )}
                    <NavLink to="/reports" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                        <BarChart3 className="w-5 h-5 mr-3 flex-shrink-0" />
                        <span className="font-medium">Reports</span>
                    </NavLink>
                    
                    {(user.role === 'superadmin') && (
                        <>
                            <div className="px-4 mt-6 mb-2 text-xs font-bold tracking-wider text-gray-500 uppercase">Administration</div>
                            <NavLink to="/users" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
                                <Users className="w-5 h-5 mr-3 flex-shrink-0" />
                                <span className="font-medium">Users</span>
                            </NavLink>
                        </>
                    )}
                </nav>

                <div className="p-4 border-t border-gray-800">
                    <button 
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 text-gray-400 hover:bg-red-500 hover:text-white rounded-lg transition-colors group"
                    >
                        <LogOut className="w-5 h-5 mr-3 flex-shrink-0" />
                        <span className="font-medium">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden relative border-l border-gray-200">
                {/* Top Header */}
                <header className="h-16 bg-white border-b border-gray-200 shadow-sm flex items-center justify-between px-4 md:px-8 z-10 w-full shrink-0">
                    <div className="flex items-center min-w-0">
                        <button 
                            className="md:hidden mr-4 text-gray-500 hover:text-gray-700"
                            onClick={() => setMobileMenuOpen(true)}
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="text-xl font-semibold text-gray-700 truncate">{getPageTitle()}</div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="relative cursor-pointer group">
                            <Bell className="text-gray-400 group-hover:text-gray-600 w-5 h-5 transition-colors" />
                            <span className="absolute top-0 right-0 -mr-1 -mt-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
                        </div>
                        <div className="flex items-center space-x-3 cursor-default border-l pl-4 border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold text-sm tracking-wider">
                                {getInitials(user.username)}
                            </div>
                            <div>
                                <p className="text-sm font-bold text-gray-700 leading-none">{user.username}</p>
                                <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wider mt-1">{user.role}</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Scrollable Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-gray-50/50">
                    <Outlet />
                </div>
            </main>

        </div>
    );
};

export default Layout;

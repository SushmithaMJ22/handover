import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthUser } from '../api/api';

const Home: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const user = getAuthUser();
        if (!user) {
            navigate('/login');
            return;
        }

        // Redirect based on role
        if (user.role === 'superadmin') {
            navigate('/users');
        } else if (user.role === 'admin') {
            navigate('/dashboard');
        } else {
            navigate('/view-handover');
        }
    }, [navigate]);

    return (
        <div className="flex items-center justify-center h-screen">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-brand-500 border-t-transparent"></div>
        </div>
    );
};

export default Home;

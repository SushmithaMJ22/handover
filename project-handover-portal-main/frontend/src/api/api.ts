export const API_BASE_URL = "http://127.0.0.1:8000";

// --- Types ---

export interface User {
    id: number;
    username: string;
    role: string;
}

export interface StandardResponse<T = any> {
    success: boolean;
    message: string;
    data: T;
}

export interface Handover {
    id: string; // custom_id like HO-1234
    db_id?: number;
    customerInfo: {
        customerName: string;
        contactName?: string;
        contactNumber?: string;
        email?: string;
        region?: string;
    };
    teamInfo: {
        psEngineer?: string;
        salesPerson?: string;
        psReviewer?: string;
        supportTicket?: string;
        supportReviewer?: string;
    };
    productDetails: {
        product?: string;
        subProduct?: string;
        platform?: string;
        solution?: string;
    };
    remarks?: string;
    documents: {
        hoReportCount: number;
        signoffDocCount: number;
        logFilesCount: number;
    };
    submittedAt?: string;
}

// --- Fetch Wrapper ---

export const getAuthToken = () => localStorage.getItem("token");

export const fetchAPI = async <T>(endpoint: string, options: RequestInit = {}): Promise<T> => {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const headers = new Headers(options.headers || {});
    headers.set("Content-Type", "application/json");
    
    const token = getAuthToken();
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const config: RequestInit = {
        ...options,
        headers,
    };

    try {
        const response = await fetch(url, config);
        
        // Let's parse JSON even on errors if possible, as FastAPI returns useful details
        const data = await response.json().catch(() => null);
        
        if (!response.ok) {
            throw new Error(data?.detail || data?.message || `Error ${response.status}: ${response.statusText}`);
        }
        
        return data as T;
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        throw error;
    }
};

// --- Specific API Calls ---

export const getAuthUser = (): User | null => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const username = localStorage.getItem("username");
    const id = localStorage.getItem("user_id");
    
    if (!token || !role || !username) return null;
    return { id: Number(id), username, role };
};

export const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("username");
    localStorage.removeItem("user_id");
    localStorage.removeItem("isLoggedIn");
};

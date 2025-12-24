
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminRoute } from './components/auth/AdminRoute';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { Scanner } from './pages/dashboard/Scanner';
import { AdminDashboard } from './pages/admin/AdminDashboard';

function App() {
    const { loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <h2 className="text-xl font-bold text-primary animate-pulse">Yükleniyor...</h2>
                </div>
            </div>
        );
    }

    return (
        <Router>
            <Layout>
                <Routes>
                    {/* Login is now the default "Home" page */}
                    <Route path="/" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    <Route path="/scanner" element={
                        <ProtectedRoute>
                            <Scanner />
                        </ProtectedRoute>
                    } />

                    <Route path="/admin" element={
                        <AdminRoute>
                            <AdminDashboard />
                        </AdminRoute>
                    } />

                    {/* Redirect legacy or unknown routes to login */}
                    <Route path="*" element={<Navigate to="/" />} />
                </Routes>
            </Layout>
        </Router>
    );
}

export default App;

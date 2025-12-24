
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, LayoutDashboard, UserCircle, LogOut, Home } from 'lucide-react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';

export const Navbar: React.FC = () => {
    const location = useLocation();
    const { user, userData } = useAuth();

    const handleLogout = () => {
        signOut(auth);
    };

    const navItems = [
        // If logged in, Home goes to Scanner. If not, it's irrelevant as we show login.
        { label: 'Anasayfa', path: '/scanner', icon: Home, visible: !!user },
        { label: 'Panel', path: '/admin', icon: LayoutDashboard, visible: userData?.role === 'teacher' },
    ];

    return (
        <nav className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b-4 border-primary/20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">

                    {/* Logo - Intelligent Redirect */}
                    <Link to={user ? "/scanner" : "/"} className="flex items-center gap-2 group">
                        <div className="bg-primary p-2 rounded-xl group-hover:rotate-12 transition-transform shadow-lg">
                            <Sparkles className="text-white w-8 h-8" />
                        </div>
                        <span className="text-3xl font-extrabold text-primary tracking-tight">
                            Ödev<span className="text-secondary">Analiz</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-4">
                        {navItems.filter(item => item.visible).map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={cn(
                                        "flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all",
                                        isActive
                                            ? "bg-primary/10 text-primary border-2 border-primary/20"
                                            : "text-gray-500 hover:bg-gray-100 hover:text-gray-700 border-2 border-transparent"
                                    )}
                                >
                                    <Icon className="w-5 h-5" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Auth Buttons */}
                    <div className="flex items-center gap-4">
                        {user ? (
                            <div className="flex items-center gap-4">
                                <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-xl bg-gray-100 border-2 border-gray-200">
                                    <UserCircle className="w-5 h-5 text-gray-400" />
                                    <span className="font-bold text-gray-600 text-sm truncate max-w-[150px]">{user.email}</span>
                                    {userData?.role === 'teacher' && <span className="bg-orange-100 text-orange-600 text-xs px-2 py-0.5 rounded-full uppercase font-black tracking-widest">Öğrt.</span>}
                                </div>
                                <button onClick={handleLogout} className="btn-secondary py-2 px-4 bg-red-400 hover:bg-red-500 shadow-red-200 text-sm" title="Çıkış Yap">
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        ) : (
                            <>
                                <Link to="/" className="font-bold text-gray-500 hover:text-primary transition-colors">Giriş Yap</Link>
                                <Link to="/register" className="btn-primary py-2 px-5 text-sm">Kayıt Ol</Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

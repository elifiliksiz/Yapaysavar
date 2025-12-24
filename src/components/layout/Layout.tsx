
import React from 'react';
import { Navbar } from './Navbar';
// Footer component to be added

interface LayoutProps {
    children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
            {/* Decorative Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50 animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-5%] w-96 h-96 bg-secondary/10 rounded-full blur-3xl opacity-50 animate-pulse delay-700" />
            </div>

            <Navbar />

            <main className="flex-grow container mx-auto px-4 py-8 relative z-10">
                {children}
            </main>

            <footer className="bg-white/50 backdrop-blur-sm border-t border-gray-200 py-8 relative z-10">
                <div className="container mx-auto text-center text-gray-500 font-medium">
                    <p>© {new Date().getFullYear()} Ödev Analiz AI. Öğrenmek çok eğlenceli! 🚀</p>
                </div>
            </footer>
        </div>
    );
};

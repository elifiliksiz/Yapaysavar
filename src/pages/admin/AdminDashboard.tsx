
import React, { useEffect, useState } from 'react';
import { db } from '../../lib/firebase';
import { collection, onSnapshot, updateDoc, doc, type QuerySnapshot, type DocumentData } from 'firebase/firestore';
import { Users, BookOpen, BarChart3, Crown } from 'lucide-react';
import { cn } from '../../lib/utils';

export const AdminDashboard: React.FC = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "users"), (snapshot: QuerySnapshot<DocumentData>) => {
            const usersList = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setUsers(usersList);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching users:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const handlePromote = async (userId: string) => {
        if (!confirm("Bu kullanıcıyı ÖĞRETMEN (Yönetici) yapmak istediğine emin misin?")) return;

        try {
            const userRef = doc(db, "users", userId);
            await updateDoc(userRef, {
                role: "teacher"
            });
            alert("Kullanıcı başarıyla öğretmen yapıldı!");
        } catch (error) {
            console.error(error);
            alert("Bir hata oluştu.");
        }
    };

    const studentCount = users.filter(u => u.role === 'student').length;
    const teacherCount = users.filter(u => u.role === 'teacher').length;

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-secondary">Öğretmen Paneli 🍎</h1>
                    <p className="text-gray-500 font-bold">Öğrencilerini buradan takip et ve yetkilendir.</p>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="card-premium p-6 bg-blue-50 border-b-8 border-blue-400">
                    <div className="flex items-center justify-between mb-2">
                        <Users className="w-8 h-8 text-blue-600" />
                        <span className="text-4xl font-black text-blue-900">{users.length}</span>
                    </div>
                    <p className="font-bold text-blue-800">Toplam Kullanıcı</p>
                </div>
                <div className="card-premium p-6 bg-purple-50 border-b-8 border-purple-400">
                    <div className="flex items-center justify-between mb-2">
                        <BookOpen className="w-8 h-8 text-purple-600" />
                        <span className="text-4xl font-black text-purple-900">{studentCount}</span>
                    </div>
                    <p className="font-bold text-purple-800">Öğrenci</p>
                </div>
                <div className="card-premium p-6 bg-orange-50 border-b-8 border-orange-400">
                    <div className="flex items-center justify-between mb-2">
                        <BarChart3 className="w-8 h-8 text-orange-600" />
                        <span className="text-4xl font-black text-orange-900">{teacherCount}</span>
                    </div>
                    <p className="font-bold text-orange-800">Öğretmen</p>
                </div>
            </div>

            {/* Users Table */}
            <div className="card-premium bg-white p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Kullanıcı Listesi</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b-2 border-gray-100">
                                <th className="pb-4 font-bold text-gray-500">Kullanıcı</th>
                                <th className="pb-4 font-bold text-gray-500">Rolü</th>
                                <th className="pb-4 font-bold text-gray-500">Kayıt Tarihi</th>
                                <th className="pb-4 font-bold text-gray-500">İşlem</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {users.map((user) => (
                                <tr key={user.id} className="group hover:bg-gray-50 transition-colors">
                                    <td className="py-4 font-bold text-gray-700">{user.email}</td>
                                    <td className="py-4">
                                        <span className={cn(
                                            "px-3 py-1 rounded-full text-sm font-bold",
                                            user.role === 'teacher' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'
                                        )}>
                                            {user.role === 'teacher' ? 'Öğretmen' : 'Öğrenci'}
                                        </span>
                                    </td>
                                    <td className="py-4 font-medium text-gray-400">
                                        {user.createdAt?.seconds ? new Date(user.createdAt.seconds * 1000).toLocaleDateString("tr-TR") : 'Bilinmiyor'}
                                    </td>
                                    <td className="py-4">
                                        {user.role === 'student' && (
                                            <button
                                                onClick={() => handlePromote(user.id)}
                                                className="flex items-center gap-1 text-xs font-bold bg-yellow-100 text-yellow-700 px-3 py-1 rounded-lg hover:bg-yellow-200 transition-colors"
                                            >
                                                <Crown className="w-3 h-3" />
                                                Öğretmen Yap
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {loading && (
                    <div className="text-center py-8 text-gray-400 font-bold">Yükleniyor...</div>
                )}
            </div>
        </div>
    );
};

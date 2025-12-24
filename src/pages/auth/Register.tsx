
import React, { useState, useEffect } from 'react';
import { createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth, db } from '../../lib/firebase';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { setDoc, doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../../context/AuthContext';

export const Register: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    // If already logged in, redirect to scanner
    useEffect(() => {
        if (user) {
            navigate('/scanner');
        }
    }, [user, navigate]);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            // Create Auth User
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);

            // Default ALL new users to 'student'
            await setDoc(doc(db, "users", userCredential.user.uid), {
                email: email,
                role: 'student',
                createdAt: new Date(),
            });

            console.log("Register successful");
            navigate('/scanner');
        } catch (err: any) {
            console.error("Register Error:", err);
            if (err.code === 'auth/email-already-in-use') {
                setError('Bu e-posta zaten kullanılıyor.');
            } else if (err.code === 'auth/weak-password') {
                setError('Şifre çok zayıf (en az 6 karakter).');
            } else {
                setError(`Kayıt başarısız: ${err.message}`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleRegister = async () => {
        setLoading(true);
        setError('');
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            // Check if user doc exists, if not create it
            const userDocRef = doc(db, "users", user.uid);
            const userDoc = await getDoc(userDocRef);

            if (!userDoc.exists()) {
                await setDoc(userDocRef, {
                    email: user.email,
                    role: 'student',
                    createdAt: new Date(),
                });
            }

            console.log("Google Register successful");
            navigate('/scanner');
        } catch (err: any) {
            console.error("Google Register Error:", err);
            setError(`Google ile kayıt olunamadı: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-[80vh]">
            <div className="card-premium p-8 w-full max-w-md bg-white">
                <div className="text-center mb-8">
                    <div className="bg-secondary/20 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <UserPlus className="w-8 h-8 text-secondary" />
                    </div>
                    <h2 className="text-3xl font-black text-secondary">Hemen Kaydol</h2>
                    <p className="text-gray-500 font-medium">Ödev takibini kolaylaştır!</p>
                </div>

                {error && (
                    <div className="bg-red-100 text-red-600 p-3 rounded-xl mb-4 text-center font-bold text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleRegister} className="space-y-6">
                    <div>
                        <label className="block text-gray-700 font-bold mb-2 ml-1">E-Posta Adresi</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-5 py-3 rounded-2xl border-2 border-gray-200 focus:border-secondary focus:ring-4 focus:ring-secondary/20 outline-none transition-all font-medium"
                            placeholder="ornek@okul.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-gray-700 font-bold mb-2 ml-1">Şifre</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-5 py-3 rounded-2xl border-2 border-gray-200 focus:border-secondary focus:ring-4 focus:ring-secondary/20 outline-none transition-all font-medium"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full btn-secondary flex items-center justify-center gap-2"
                    >
                        {loading ? 'Kaydolunuyor...' : 'Aramıza Katıl 🚀'}
                    </button>
                </form>

                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500 font-bold">VEYA</span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleGoogleRegister}
                    disabled={loading}
                    className="w-full bg-white border-2 border-gray-200 text-gray-700 font-bold py-3 px-6 rounded-2xl hover:bg-gray-50 hover:border-gray-300 transition-all flex items-center justify-center gap-3"
                >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
                    Google ile Kaydol
                </button>

                <div className="mt-6 text-center text-gray-500 font-medium">
                    Zaten hesabın var mı? <Link to="/" className="text-secondary hover:text-secondary-hover font-bold hover:underline">Giriş Yap</Link>
                </div>
            </div>
        </div>
    );
};


import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Send, User, Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../../Components/Atoms/Button';
import Input from '../../Components/Atoms/Input';
import Card from '../../Components/Atoms/Card';

import { useRegister } from '../../Hooks/useAuth';

const Register = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const registerMutation = useRegister();

    const handleRegister = async (event) => {
        event.preventDefault();
        setIsLoading(true);

        const name = event.target.name.value;
        const email = event.target.email.value;
        const password = event.target.password.value;
        const confirmPassword = event.target.confirmPassword.value;

        if (password !== confirmPassword) {
            toast.error('Konfirmasi password tidak cocok!');
            setIsLoading(false);
            return;
        }

        try {
            await registerMutation.mutateAsync({ name, email, password });
            toast.success('Pendaftaran Berhasil! Silakan Login.');
            navigate('/');
        } catch (error) {
            toast.error(error.message || 'Gagal mendaftar! Email mungkin sudah digunakan.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] p-4">
            <div className="w-full max-w-sm animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="mb-12 text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200/50">
                        <Send size={32} strokeWidth={2.5} />
                    </div>
                    <h1 className="text-2xl font-black tracking-widest text-slate-800 uppercase">Transaksiku</h1>
                </div>

                <Card className="overflow-hidden border border-slate-200/60 bg-white p-8 shadow-[0_20px_50px_rgba(0,0,0,0.04)] sm:p-10 rounded-[2.5rem]">
                    <div className="mb-10 text-center">
                        <h2 className="text-2xl font-black text-indigo-600 tracking-[0.2em]">DAFTAR</h2>
                        <div className="h-1.5 w-10 bg-indigo-600 mx-auto mt-1 rounded-full"></div>
                    </div>

                    <form onSubmit={handleRegister} className="space-y-4">
                        <Input
                            label="Nama Lengkap"
                            name="name"
                            placeholder="Ananda Pratama"
                            required
                            icon={User}
                            className="rounded-xl border-slate-200 bg-slate-50/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />
                        <Input
                            label="Alamat Email"
                            name="email"
                            type="email"
                            placeholder="nama@email.com"
                            required
                            icon={Mail}
                            className="rounded-xl border-slate-200 bg-slate-50/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />
                        <Input
                            label="Kata Sandi"
                            name="password"
                            type="password"
                            placeholder="••••••••"
                            required
                            icon={Lock}
                            className="rounded-xl border-slate-200 bg-slate-50/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />
                        <Input
                            label="Konfirmasi Sandi"
                            name="confirmPassword"
                            type="password"
                            placeholder="••••••••"
                            required
                            icon={Lock}
                            className="rounded-xl border-slate-200 bg-slate-50/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                        />

                        <Button
                            type="submit"
                            className="w-full h-13 mt-4 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all border-none"
                            isLoading={isLoading}
                            icon={ArrowRight}
                        >
                            Daftar Sekarang
                        </Button>
                    </form>

                    <p className="mt-10 text-center text-xs font-bold text-slate-400">
                        Sudah punya akun?
                        <Link to="/" className="ml-1 text-indigo-600 hover:text-indigo-800 transition-colors">Masuk Sekarang</Link>
                    </p>
                </Card>

                <div className="mt-12 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                        &copy; 2026 Transaksiku
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;

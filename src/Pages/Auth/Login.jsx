
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Send, Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppContext } from '../../Context/AppContext';
import Button from '../../Components/Atoms/Button';
import Input from '../../Components/Atoms/Input';
import Card from '../../Components/Atoms/Card';

import { useLogin } from '../../Hooks/useAuth';

const Login = () => {
  const navigate = useNavigate();
  const { login, refreshUser } = useAppContext();
  const [isLoading, setIsLoading] = useState(false);
  const loginMutation = useLogin();

  const handleLogin = async (event) => {
    event.preventDefault();
    setIsLoading(true);

    const email = event.target.email.value;
    const password = event.target.password.value;

    try {
      const user = await loginMutation.mutateAsync({ email, password });

      login({
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "08123456789",
        avatar: user.avatar
      });

      toast.success('Selamat Datang Kembali!');
      navigate('/admin/dashboard');
    } catch (error) {
      toast.error(error.message || 'Gagal Login! Periksa kembali email dan password Anda.');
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
            <h2 className="text-2xl font-black text-indigo-600 tracking-[0.2em]">LOGIN</h2>
            <div className="h-1.5 w-10 bg-indigo-600 mx-auto mt-1 rounded-full"></div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-1">
              <Input
                label="Alamat Email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                required
                icon={Mail}
                className="rounded-xl border-slate-200 bg-slate-50/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <div className="space-y-1">
              <Input
                label="Kata Sandi"
                name="password"
                type="password"
                placeholder="••••••••"
                required
                icon={Lock}
                className="rounded-xl border-slate-200 bg-slate-50/50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
              <div className="flex justify-end pr-1">
                <button type="button" className="text-xs font-bold text-slate-400 hover:text-indigo-600 transition-colors">Lupa kata sandi?</button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-13 rounded-xl bg-indigo-600 text-white text-sm font-bold shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-[0.98] transition-all border-none"
              isLoading={isLoading}
              icon={ArrowRight}
            >
              Masuk
            </Button>
          </form>

          <p className="mt-10 text-center text-xs font-bold text-slate-400">
            Belum punya akun?
            <Link to="/register" className="ml-1 text-indigo-600 hover:text-indigo-800 transition-colors">Daftar Sekarang</Link>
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

export default Login;
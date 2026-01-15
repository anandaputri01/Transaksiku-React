
import React, { useState } from 'react';
import {
    User, Shield, Bell, Moon, Sun, Smartphone,
    LogOut, Lock, Key, Check, RefreshCcw
} from 'lucide-react';
import Swal from 'sweetalert2';
import { useAppContext } from '../../Context/AppContext';
import Card from '../../Components/Atoms/Card';
import Button from '../../Components/Atoms/Button';
import Input from '../../Components/Atoms/Input';
import Badge from '../../Components/Atoms/Badge';
import Avatar from '../../Components/Atoms/Avatar';
import PageHeader from '../../Components/Molecules/PageHeader';
import { cn } from '../../Utils/Helpers/cn';

const SettingsPage = () => {
    const { user, settings, toggleDarkMode, updateProfile, updateSettings } = useAppContext();
    const [activeTab, setActiveTab] = useState('profile');

    const sessions = [
        { id: 1, device: 'Chrome on Mac OS X', location: 'Jakarta, ID', current: true, date: 'Active now' },
        { id: 2, device: 'iPhone 15 Pro', location: 'Jakarta, ID', current: false, date: '2 hours ago' },
        { id: 3, device: 'Safari on iPad', location: 'Bandung, ID', current: false, date: 'Yesterday' },
    ];

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            <PageHeader title="Pengaturan" subtitle="Kelola informasi profil, preferensi aplikasi, dan keamanan akun Anda." />

            <div className="grid gap-6 lg:grid-cols-4">
                {/* Navigation Sidebar */}
                <aside className="lg:col-span-1">
                    <Card className="p-2">
                        <nav className="space-y-1">
                            {[
                                { id: 'profile', name: 'Profil Saya', icon: User },
                                { id: 'security', name: 'Keamanan', icon: Shield },
                                { id: 'notifications', name: 'Notifikasi', icon: Bell },
                                { id: 'appearance', name: 'Tampilan', icon: Moon },
                            ].map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={cn(
                                        "flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all text-left",
                                        activeTab === item.id
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 dark:shadow-none"
                                            : "text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-800 dark:text-gray-400"
                                    )}
                                >
                                    <item.icon size={18} />
                                    {item.name}
                                </button>
                            ))}
                        </nav>
                        <div className="mt-4 border-t border-gray-100 p-2 pt-4 dark:border-slate-800">
                            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10">
                                <LogOut size={18} />
                                Keluar Sesi
                            </button>
                        </div>
                    </Card>
                </aside>

                {/* Content Area */}
                <div className="lg:col-span-3">
                    {activeTab === 'profile' && (
                        <Card className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">Informasi Profil</h3>

                            <div className="mb-10 flex flex-col items-center gap-6 sm:flex-row">
                                <div className="relative">
                                    <Avatar src={user.avatar} alt={user.name} size="xl" className="border-4 border-white shadow-xl dark:border-slate-800" />
                                    <button
                                        onClick={() => {
                                            const newAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&color=fff`;
                                            updateProfile({ avatar: newAvatar });
                                            Swal.fire({ title: 'Avatar Diperbarui!', text: 'Avatar baru telah dihasilkan.', icon: 'success', timer: 1500, showConfirmButton: false });
                                        }}
                                        className="absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg hover:bg-indigo-700 transition-transform active:scale-95"
                                    >
                                        <RefreshCcw size={18} />
                                    </button>
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xl font-bold text-gray-900 dark:text-white">{user.name}</h4>
                                    <p className="text-sm text-gray-500">{user.email}</p>
                                    <div className="mt-3 flex gap-2">
                                        <Badge variant="success">Akun Terverifikasi</Badge>
                                        <Badge variant="info">Premium Member</Badge>
                                    </div>
                                </div>
                            </div>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                const formData = new FormData(e.target);
                                const updates = { name: formData.get('name'), email: formData.get('email'), phone: formData.get('phone'), language: formData.get('language') };
                                updateProfile(updates);
                                Swal.fire({ title: 'Berhasil!', text: 'Profil Anda telah diperbarui.', icon: 'success', confirmButtonColor: '#6366f1' });
                            }}>
                                <div className="grid gap-6 sm:grid-cols-2">
                                    <Input label="Nama Lengkap" defaultValue={user.name} name="name" required />
                                    <Input label="Alamat Email" defaultValue={user.email} name="email" type="email" required />
                                    <Input label="Nomor Telepon" defaultValue={user.phone} name="phone" />
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 ml-1">Bahasa</label>
                                        <select name="language" defaultValue={settings.language || 'id'} className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-100 dark:bg-slate-900 dark:border-slate-800 dark:text-gray-100">
                                            <option value="id">Bahasa Indonesia</option>
                                            <option value="en">English (US)</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="mt-10 flex justify-end gap-3 border-t border-gray-100 pt-6 dark:border-slate-800">
                                    <Button variant="secondary" type="reset">Atur Ulang</Button>
                                    <Button type="submit" icon={Check}>Simpan Perubahan</Button>
                                </div>
                            </form>
                        </Card>
                    )}

                    {activeTab === 'security' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <Card>
                                <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">Ganti Kata Sandi</h3>
                                <div className="space-y-4 max-w-md">
                                    <Input label="Kata Sandi Lama" type="password" placeholder="••••••••" />
                                    <Input label="Kata Sandi Baru" type="password" placeholder="••••••••" />
                                    <Button className="mt-2">Perbarui Kata Sandi</Button>
                                </div>
                            </Card>

                            <Card>
                                <div className="flex items-center justify-between mb-6">
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Two-Factor Authentication (2FA)</h3>
                                        <p className="text-sm text-gray-500">Tambahkan lapisan keamanan ekstra pada akun Anda.</p>
                                    </div>
                                    <div className={cn("flex h-6 w-12 cursor-pointer items-center rounded-full px-1 transition-all", settings.twoFactor ? "bg-indigo-600" : "bg-gray-200 dark:bg-slate-800")} onClick={() => updateSettings({ twoFactor: !settings.twoFactor })}>
                                        <div className={cn("h-4 w-4 rounded-full bg-white transition-all", settings.twoFactor ? "translate-x-6" : "translate-x-0")}></div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4 dark:bg-amber-900/20">
                                    <Key size={20} className="text-amber-500" />
                                    <p className="text-xs text-amber-700 dark:text-amber-400">Kami menyarankan Anda untuk mengaktifkan 2FA.</p>
                                </div>
                            </Card>

                            <Card>
                                <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">Sesi Aktif</h3>
                                <div className="space-y-4">
                                    {sessions.map(session => (
                                        <div key={session.id} className="flex items-center justify-between rounded-xl border border-gray-100 p-4 dark:border-slate-800">
                                            <div className="flex items-center gap-4">
                                                <div className="rounded-full bg-gray-50 p-2 dark:bg-slate-800"><Smartphone size={20} /></div>
                                                <div>
                                                    <p className="text-sm font-bold text-gray-900 dark:text-white">{session.device}{session.current && <span className="ml-2 text-[10px] text-emerald-500 font-black uppercase">Current Session</span>}</p>
                                                    <p className="text-xs text-gray-500">{session.location} • {session.date}</p>
                                                </div>
                                            </div>
                                            {!session.current && <button className="text-xs font-bold text-red-500 hover:underline">Revoke</button>}
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </div>
                    )}

                    {activeTab === 'appearance' && (
                        <Card className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h3 className="mb-6 text-lg font-bold text-gray-900 dark:text-white">Tampilan & Tema</h3>
                            <div className="grid gap-6 sm:grid-cols-2">
                                <div onClick={() => settings.darkMode && toggleDarkMode()} className={cn("cursor-pointer rounded-2xl border-2 p-4 transition-all", !settings.darkMode ? "border-indigo-600 bg-indigo-50/50 dark:bg-indigo-900/10" : "border-gray-100 dark:border-slate-800")}>
                                    <div className="mb-4 flex h-24 w-full items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-gray-100"><Sun size={32} className="text-amber-500" /></div>
                                    <p className="text-center font-bold text-gray-900">Light Mode</p>
                                </div>
                                <div onClick={() => !settings.darkMode && toggleDarkMode()} className={cn("cursor-pointer rounded-2xl border-2 p-4 transition-all", settings.darkMode ? "border-indigo-600 bg-indigo-900/10" : "border-gray-100 dark:border-slate-800")}>
                                    <div className="mb-4 flex h-24 w-full items-center justify-center rounded-xl bg-slate-900 shadow-xl ring-1 ring-slate-800"><Moon size={32} className="text-indigo-400" /></div>
                                    <p className="text-center font-bold text-gray-900 dark:text-white">Dark Mode</p>
                                </div>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;


import React from 'react';
import {
    LayoutDashboard,
    Send,
    CreditCard,
    FileText,
    Settings,
    LogOut,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import { cn } from '../../Utils/Helpers/cn';
import { useAppContext } from '../../Context/AppContext';
import Avatar from '../Atoms/Avatar';
import NavMenuItem from '../Molecules/NavMenuItem';
import Spinner from '../Atoms/Spinner';

const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Transfer', path: '/admin/transfer', icon: Send },
    { name: 'Rekening', path: '/admin/rekening', icon: CreditCard },
    { name: 'Laporan', path: '/admin/laporan', icon: FileText },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
];

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user, logout, isLoading } = useAppContext();
    const navigate = useNavigate();

    const handleLogout = () => {
        Swal.fire({
            title: 'Keluar aplikasi?',
            text: "Anda akan dialihkan ke halaman login.",
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#6366f1',
            cancelButtonColor: '#94a3b8',
            confirmButtonText: 'Ya, Keluar!',
            cancelButtonText: 'Batal'
        }).then((result) => {
            if (result.isConfirmed) {
                logout();
                navigate('/');
            }
        });
    };

    if (isLoading || !user) {
        return (
            <aside className={cn(
                "fixed left-0 top-0 z-40 h-screen transition-all duration-300 border-r border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900",
                isOpen ? "w-64" : "w-20"
            )}>
                <div className="flex h-full items-center justify-center">
                    <Spinner size="sm" />
                </div>
            </aside>
        );
    }

    return (
        <aside className={cn(
            "fixed left-0 top-0 z-40 h-screen transition-all duration-300 border-r border-blue-200/50 dark:border-slate-800 bg-blue-100/60 dark:bg-slate-900",
            isOpen ? "w-64" : "w-20"
        )}>
            <div className="flex h-full flex-col px-3 py-4">
                {/* Logo */}
                <div className="mb-10 flex items-center justify-between px-2">
                    {isOpen ? (
                        <div className="flex items-center gap-2 font-bold text-xl text-indigo-600">
                            <div className="bg-indigo-600 text-white p-1.5 rounded-lg">
                                <Send size={20} />
                            </div>
                            <span>Transaksiku</span>
                        </div>
                    ) : (
                        <div className="bg-indigo-600 text-white p-1.5 rounded-lg mx-auto">
                            <Send size={20} />
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1">
                    {navItems.map((item) => (
                        <NavMenuItem
                            key={item.name}
                            to={item.path}
                            icon={item.icon}
                            label={item.name}
                            isOpen={isOpen}
                        />
                    ))}
                </nav>

                {/* User Profile Area */}
                <div className="mt-auto border-t border-gray-100 dark:border-slate-800 pt-4">
                    <div className={cn(
                        "flex items-center gap-3 rounded-xl p-2",
                        !isOpen && "justify-center"
                    )}>
                        <Avatar
                            src={user.avatar}
                            alt={user.name}
                            size="md"
                            className="border-indigo-100 dark:border-indigo-900/50"
                        />
                        {isOpen && (
                            <div className="flex-1 overflow-hidden">
                                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">{user.name}</p>
                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleLogout}
                        className={cn(
                            "mt-2 mb-4 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all",
                            !isOpen && "justify-center"
                        )}
                    >
                        <LogOut size={22} />
                        {isOpen && <span>Logout</span>}
                    </button>

                    {/* Sidebar Toggle Toggle Button */}
                    <button
                        onClick={toggleSidebar}
                        className="absolute -right-3 top-12 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 text-gray-500 hover:text-indigo-600 transition-colors"
                    >
                        {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;

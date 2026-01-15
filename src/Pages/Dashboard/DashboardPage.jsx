
import React from 'react';
import {
    LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, RadarChart,
    Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend
} from 'recharts';
import {
    TrendingUp, Wallet, ArrowUpRight, ArrowDownLeft
} from 'lucide-react';
import { useDashboardStats } from '../../Hooks/useDashboard';
import Card from '../../Components/Atoms/Card';
import Spinner from '../../Components/Atoms/Spinner';
import StatCard from '../../Components/Molecules/StatCard';
import ChartContainer from '../../Components/Molecules/ChartContainer';
import DashboardHeader from '../../Components/Molecules/DashboardHeader';
import withLogging from '../../Components/HOC/withLogging';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

const DashboardPage = () => {
    const { data: stats, isLoading, isError } = useDashboardStats();

    if (isLoading) return (
        <div className="flex h-[80vh] items-center justify-center">
            <Spinner size="lg" />
        </div>
    );

    if (isError) return (
        <div className="flex h-[80vh] flex-col items-center justify-center text-center">
            <div className="mb-4 rounded-full bg-red-100 p-4 text-red-500">
                <TrendingUp size={40} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Terjadi kesalahan</h2>
            <p className="mt-1 text-gray-500">Gagal mengambil data dashboard. Silakan coba lagi nanti.</p>
        </div>
    );

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

    return (
        <div className="space-y-6">
            <DashboardHeader
                title="Ringkasan Dashboard"
                subtitle="Selamat datang kembali, pantau aktivitas keuangan Anda."
                date="Jan 15, 2026"
            />

            {/* Stats Grid */}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Saldo"
                    value={formatCurrency(stats.totalBalance)}
                    trend="+2.4%"
                    isPositive={true}
                    icon={Wallet}
                    color="indigo"
                />
                <StatCard
                    title="Income"
                    value={formatCurrency(stats.incomingTotal)}
                    trend="+12%"
                    isPositive={true}
                    icon={ArrowDownLeft}
                    color="emerald"
                />
                <StatCard
                    title="Outgoing"
                    value={formatCurrency(stats.outgoingTotal)}
                    trend="-5%"
                    isPositive={false}
                    icon={ArrowUpRight}
                    color="rose"
                />
                <StatCard
                    title="Transaksi Hari Ini"
                    value={stats.todayTransactionsCount}
                    trend="+3"
                    isPositive={true}
                    icon={TrendingUp}
                    color="amber"
                />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <ChartContainer title="Tren Transaksi" subtitle="Pemasukan dan pengeluaran harian (7 Hari)" className="lg:col-span-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.sevenDayTrend}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} dy={10} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
                            <Tooltip
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                formatter={(value) => formatCurrency(value)}
                            />
                            <Legend iconType="circle" />
                            <Line type="monotone" dataKey="income" name="Incoming" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981' }} activeDot={{ r: 6 }} />
                            <Line type="monotone" dataKey="expense" name="Outgoing" stroke="#ef4444" strokeWidth={3} dot={{ r: 4, fill: '#ef4444' }} activeDot={{ r: 6 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </ChartContainer>

                <ChartContainer title="Kategori" subtitle="Rincian kategori transaksi">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={stats.categoryDistribution}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {stats.categoryDistribution.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </div>

            <ChartContainer title="Penerima Teratas" subtitle="Tujuan transaksi paling sering">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.topRecipients} layout="vertical">
                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2E8F0" />
                        <XAxis type="number" hide />
                        <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '12px', border: 'none' }}
                        />
                        <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                    </BarChart>
                </ResponsiveContainer>
            </ChartContainer>

            <ChartContainer title="Perkembangan Saldo" subtitle="Estimasi pertumbuhan saldo selama 7 hari terakhir">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.sevenDayTrend}>
                        <defs>
                            <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} dy={10} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 12 }} />
                        <Tooltip formatter={(v) => formatCurrency(v)} />
                        <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartContainer>
        </div>
    );
};

export default withLogging(DashboardPage, 'DashboardPage');

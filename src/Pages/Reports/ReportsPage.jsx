
import React, { useState } from 'react';
import {
    BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Cell, Legend, AreaChart, Area
} from 'recharts';
import {
    Download, FileText, CheckCircle2, Clock, XCircle, TrendingUp,
    ChevronLeft, ChevronRight
} from 'lucide-react';
import { useTransactions } from '../../Hooks/useTransactions';
import { useSavedAccounts } from '../../Hooks/useAccounts';
import Card from '../../Components/Atoms/Card';
import Button from '../../Components/Atoms/Button';
import Input from '../../Components/Atoms/Input';
import Badge from '../../Components/Atoms/Badge';
import PageHeader from '../../Components/Molecules/PageHeader';
import ChartContainer from '../../Components/Molecules/ChartContainer';
import StatCard from '../../Components/Molecules/StatCard';
import { cn } from '../../Utils/Helpers/cn';
import { DataTable } from '../../Components/Organisms/DataTable';

const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

const ReportsPage = () => {
    const [filters, setFilters] = useState({
        status: '',
        minAmount: '',
        maxAmount: '',
        recipientAccount: '',
        dateRange: { from: '', to: '' }
    });
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const { data: savedAccounts } = useSavedAccounts();
    const { data: transactions, isLoading } = useTransactions(filters);

    const successTxs = transactions?.filter(t => t.status === 'Berhasil') || [];
    const totalAmount = successTxs.reduce((sum, t) => sum + t.amount, 0);
    const avgAmount = successTxs.length ? totalAmount / successTxs.length : 0;

    const statusData = [
        { name: 'Berhasil', value: transactions?.filter(t => t.status === 'Berhasil').length || 0 },
        { name: 'Pending', value: transactions?.filter(t => t.status === 'Pending').length || 0 },
        { name: 'Gagal', value: transactions?.filter(t => t.status === 'Gagal').length || 0 },
    ];

    const recipientMap = {};
    transactions?.filter(t => t.type === 'Outgoing').forEach(t => {
        recipientMap[t.recipient] = (recipientMap[t.recipient] || 0) + t.amount;
    });

    const topRecipientData = Object.keys(recipientMap)
        .map(name => ({ name, amount: recipientMap[name] }))
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);

    const dailyTrendData = [];
    if (transactions) {
        let start, end;
        if (filters.dateRange.from && filters.dateRange.to) {
            start = new Date(filters.dateRange.from);
            end = new Date(filters.dateRange.to);
        } else {
            end = new Date();
            start = new Date();
            start.setDate(end.getDate() - 6);
        }

        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
            const dateStr = d.toISOString().split('T')[0];
            const dayTxs = transactions.filter(t => t.date.startsWith(dateStr));

            dailyTrendData.push({
                date: dateStr,
                income: dayTxs.filter(t => t.type === 'Incoming' && t.status === 'Berhasil').reduce((sum, t) => sum + t.amount, 0),
                expense: dayTxs.filter(t => t.type === 'Outgoing' && t.status === 'Berhasil').reduce((sum, t) => sum + t.amount, 0)
            });
        }
    }

    const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

    // Pagination Logic
    const totalTransactions = transactions?.length || 0;
    const totalPages = Math.ceil(totalTransactions / itemsPerPage);
    const paginatedTransactions = transactions?.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    ) || [];

    const handleFilterChange = (newFilters) => {
        setFilters(newFilters);
        setCurrentPage(1); // Reset to first page on filter change
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Berhasil': return <CheckCircle2 size={14} className="mr-1" />;
            case 'Pending': return <Clock size={14} className="mr-1" />;
            case 'Gagal': return <XCircle size={14} className="mr-1" />;
            default: return null;
        }
    };

    const getStatusVariant = (status) => {
        switch (status) {
            case 'Berhasil': return 'success';
            case 'Pending': return 'warning';
            case 'Gagal': return 'danger';
            default: return 'gray';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <PageHeader title="Laporan Transaksi" subtitle="Analisis data transaksi Anda dengan filter mendalam." />
                <div className="flex gap-2">
                    <Button variant="secondary" icon={Download}>Export CSV</Button>
                    <Button variant="secondary" icon={FileText}>Generate PDF</Button>
                </div>
            </div>

            <Card>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-7">
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Rekening</label>
                        <select
                            className="w-full rounded-xl border border-gray-100 bg-gray-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:bg-slate-800 dark:border-slate-700 dark:text-gray-200"
                            value={filters.recipientAccount}
                            onChange={(e) => handleFilterChange({ ...filters, recipientAccount: e.target.value })}
                        >
                            <option value="">Semua Akun</option>
                            {savedAccounts?.map(acc => <option key={acc.id} value={acc.accountNumber}>{acc.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5 ml-1">Status</label>
                        <select
                            className="w-full rounded-xl border border-gray-100 bg-gray-50/50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:bg-slate-800 dark:border-slate-700 dark:text-gray-200"
                            value={filters.status}
                            onChange={(e) => handleFilterChange({ ...filters, status: e.target.value })}
                        >
                            <option value="">Semua</option>
                            <option value="Berhasil">Berhasil</option>
                            <option value="Pending">Pending</option>
                            <option value="Gagal">Gagal</option>
                        </select>
                    </div>
                    <Input label="Min" type="number" placeholder="0" value={filters.minAmount} onChange={(e) => handleFilterChange({ ...filters, minAmount: e.target.value })} className="py-2 text-xs" />
                    <Input label="Max" type="number" placeholder="∞" value={filters.maxAmount} onChange={(e) => handleFilterChange({ ...filters, maxAmount: e.target.value })} className="py-2 text-xs" />
                    <Input label="Dari" type="date" value={filters.dateRange.from} onChange={(e) => handleFilterChange({ ...filters, dateRange: { ...filters.dateRange, from: e.target.value } })} className="py-1 text-xs" />
                    <Input label="Sampai" type="date" value={filters.dateRange.to} onChange={(e) => handleFilterChange({ ...filters, dateRange: { ...filters.dateRange, to: e.target.value } })} className="py-1 text-xs" />
                    <div className="flex items-end">
                        <Button variant="secondary" className="w-full h-[38px] text-xs" onClick={() => handleFilterChange({ status: '', minAmount: '', maxAmount: '', recipientAccount: '', dateRange: { from: '', to: '' } })}>Reset</Button>
                    </div>
                </div>
            </Card>

            <div className="grid gap-6 sm:grid-cols-3">
                <StatCard title="Total Transaksi" value={transactions?.length || 0} color="indigo" showTrend={false} description="Record" />
                <StatCard title="Total Nominal" value={formatCurrency(totalAmount)} color="emerald" showTrend={false} />
                <StatCard title="Rata-rata" value={formatCurrency(avgAmount)} color="amber" showTrend={false} />
            </div>

            <ChartContainer title="Tren Transaksi Harian" subtitle="Perbandingan pemasukan dan pengeluaran harian (hanya transaksi berhasil).">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyTrendData}>
                        <defs>
                            <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} tickFormatter={(str) => new Date(str).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })} />
                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94A3B8', fontSize: 10 }} tickFormatter={(v) => `Rp ${v / 1000}k`} />
                        <Tooltip contentStyle={{ borderRadius: '12px', border: 'none' }} formatter={(v) => formatCurrency(v)} />
                        <Legend verticalAlign="top" height={36} />
                        <Area type="monotone" dataKey="income" name="Pemasukan" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} />
                        <Area type="monotone" dataKey="expense" name="Pengeluaran" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" strokeWidth={2} />
                    </AreaChart>
                </ResponsiveContainer>
            </ChartContainer>

            <div className="grid gap-6 lg:grid-cols-2">
                <ChartContainer title="Status Distribution">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                {statusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartContainer>

                <ChartContainer title="Top Penerima Transfer">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={topRecipientData} layout="vertical" margin={{ left: 40, right: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10 }} width={80} />
                            <Tooltip formatter={(v) => formatCurrency(v)} cursor={{ fill: 'transparent' }} />
                            <Bar dataKey="amount" fill="#6366f1" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </div>

            <div className="space-y-4">
                <DataTable data={paginatedTransactions} isLoading={isLoading}>
                    <DataTable.Header>
                        <DataTable.HeaderCell>Tanggal</DataTable.HeaderCell>
                        <DataTable.HeaderCell>Penerima</DataTable.HeaderCell>
                        <DataTable.HeaderCell>Kategori</DataTable.HeaderCell>
                        <DataTable.HeaderCell>Nominal</DataTable.HeaderCell>
                        <DataTable.HeaderCell>Status</DataTable.HeaderCell>
                    </DataTable.Header>
                    <DataTable.Body
                        renderRow={(t) => (
                            <DataTable.Row key={t.id}>
                                <DataTable.Cell className="text-gray-600 dark:text-gray-400">{t.date.split(' ')[0]}</DataTable.Cell>
                                <DataTable.Cell>
                                    <div className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-xs dark:bg-indigo-900/30">
                                            {t.recipient.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-900 dark:text-white">{t.recipient}</p>
                                            <p className="text-[10px] text-gray-500">{t.recipientAccount}</p>
                                        </div>
                                    </div>
                                </DataTable.Cell>
                                <DataTable.Cell><Badge variant="gray">{t.category}</Badge></DataTable.Cell>
                                <DataTable.Cell>
                                    <div className={cn("text-sm font-bold", t.type === 'Incoming' ? 'text-emerald-500' : 'text-gray-900 dark:text-white')}>
                                        {t.type === 'Incoming' ? '+' : '-'}{formatCurrency(t.amount)}
                                    </div>
                                </DataTable.Cell>
                                <DataTable.Cell>
                                    <Badge variant={getStatusVariant(t.status)} className="flex w-fit items-center">
                                        {getStatusIcon(t.status)}
                                        {t.status}
                                    </Badge>
                                </DataTable.Cell>
                            </DataTable.Row>
                        )}
                    />
                </DataTable>

                {/* Table Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-gray-100 pt-6 dark:border-slate-800">
                        <p className="text-xs text-gray-500">
                            Menampilkan <span className="font-bold text-gray-900 dark:text-gray-100">{(currentPage - 1) * itemsPerPage + 1}</span> - <span className="font-bold text-gray-900 dark:text-gray-100">{Math.min(currentPage * itemsPerPage, totalTransactions)}</span> dari <span className="font-bold text-gray-900 dark:text-gray-100">{totalTransactions}</span> transaksi
                        </p>
                        <div className="flex gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(p => p - 1)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all hover:bg-gray-50 disabled:opacity-30 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <div className="flex items-center px-4 text-xs font-bold text-gray-500">
                                Halaman {currentPage} dari {totalPages}
                            </div>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(p => p + 1)}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition-all hover:bg-gray-50 disabled:opacity-30 dark:border-slate-800 dark:bg-slate-900"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReportsPage;


import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Swal from 'sweetalert2';
import {
    Plus, Edit2, Trash2, Filter, ChevronLeft,
    ChevronRight, XCircle
} from 'lucide-react';
import { useSavedAccounts, useAddAccount, useUpdateAccount, useDeleteAccount } from '../../Hooks/useAccounts';
import { useDebounce } from '../../Hooks/useDebounce';
import Card from '../../Components/Atoms/Card';
import Button from '../../Components/Atoms/Button';
import Input from '../../Components/Atoms/Input';
import Badge from '../../Components/Atoms/Badge';
import Spinner from '../../Components/Atoms/Spinner';
import PageHeader from '../../Components/Molecules/PageHeader';
import SearchInput from '../../Components/Molecules/SearchInput';
import Modal from '../../Components/Molecules/Modal';
import { cn } from '../../Utils/Helpers/cn';

const accountSchema = z.object({
    name: z.string().min(3, 'Nama minimal 3 karakter'),
    accountNumber: z.string().min(8, 'Nomor rekening minimal 8 digit').regex(/^\d+$/, 'Hanya angka diperbolehkan'),
    bankName: z.string().min(2, 'Nama bank minimal 2 karakter'),
});

const AccountsPage = () => {
    const [search, setSearch] = useState('');
    const debouncedSearch = useDebounce(search, 500);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [selectedIds, setSelectedIds] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [sortBy, setSortBy] = useState('name');
    const [sortOrder, setSortOrder] = useState('asc');

    const itemsPerPage = 6;

    const { data: accounts, isLoading } = useSavedAccounts({
        search: debouncedSearch,
        sortBy,
        sortOrder
    });

    const addMutation = useAddAccount();
    const updateMutation = useUpdateAccount();
    const deleteMutation = useDeleteAccount();

    const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
        resolver: zodResolver(accountSchema)
    });

    const onSubmit = async (data) => {
        // Validation: Unique Account Number (Check against existing data)
        const isDuplicate = accounts?.some(a =>
            a.accountNumber === data.accountNumber && (!editingAccount || a.id !== editingAccount.id)
        );

        if (isDuplicate) {
            return Swal.fire({
                title: 'Data Duplikat',
                text: 'Nomor rekening ini sudah ada dalam daftar favorit Anda.',
                icon: 'error',
                confirmButtonColor: '#ef4444'
            });
        }

        try {
            if (editingAccount) {
                await updateMutation.mutateAsync({ ...editingAccount, ...data });
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Detail rekening berhasil diperbarui.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
            } else {
                await addMutation.mutateAsync(data);
                Swal.fire({
                    title: 'Berhasil!',
                    text: 'Rekening favorit baru telah ditambahkan.',
                    icon: 'success',
                    timer: 2000,
                    showConfirmButton: false
                });
            }
            handleCloseModal();
        } catch (error) {
            Swal.fire('Error', 'Gagal memproses permintaan Anda.', 'error');
        }
    };

    const handleEdit = (account) => {
        setEditingAccount(account);
        setValue('name', account.name);
        setValue('accountNumber', account.accountNumber);
        setValue('bankName', account.bankName);
        setIsModalOpen(true);
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Apakah Anda yakin?',
            text: "Data rekening akan dihapus permanen!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#6366f1',
            cancelButtonColor: '#ef4444',
            confirmButtonText: 'Ya, hapus!',
            cancelButtonText: 'Batal'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await deleteMutation.mutateAsync(id);
                    Swal.fire('Deleted!', 'Rekening telah dihapus.', 'success');
                } catch (error) {
                    // Handled in hook
                }
            }
        });
    };

    const handleBulkDelete = () => {
        Swal.fire({
            title: `Hapus ${selectedIds.length} rekening?`,
            text: "Tindakan ini tidak dapat dibatalkan.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Ya, hapus semua!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await Promise.all(selectedIds.map(id => deleteMutation.mutateAsync(id)));
                    setSelectedIds([]);
                    Swal.fire('Deleted!', 'Rekening terpilih telah dihapus.', 'success');
                } catch (error) {
                    // Handled in hook
                }
            }
        });
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingAccount(null);
        reset();
    };

    const toggleSelect = (id) => {
        setSelectedIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const toggleSelectAll = () => {
        if (selectedIds.length === paginatedData.length && paginatedData.length > 0) {
            setSelectedIds([]);
        } else {
            setSelectedIds(paginatedData.map(a => a.id));
        }
    };

    // Pagination Logic
    const paginatedData = accounts?.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage) || [];
    const totalPages = Math.ceil((accounts?.length || 0) / itemsPerPage);

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <PageHeader title="Manajemen Rekening" subtitle="Kelola daftar rekening favorit untuk transaksi lebih cepat." />
                <Button onClick={() => setIsModalOpen(true)} icon={Plus}>Tambah Rekening</Button>
            </div>

            <Card>
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center justify-between">
                    <div className="flex flex-1 items-center gap-2">
                        <SearchInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, bank, atau nomor..." />
                        {selectedIds.length > 0 && (
                            <Button variant="danger" size="sm" onClick={handleBulkDelete} icon={Trash2}>
                                Hapus ({selectedIds.length})
                            </Button>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        <select
                            className="h-11 rounded-xl border border-gray-100 bg-gray-50 px-3 text-sm outline-none dark:bg-slate-800 dark:border-slate-700 dark:text-gray-200"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="name">Sort by Name</option>
                            <option value="bankName">Sort by Bank</option>
                            <option value="createdAt">Sort by Date</option>
                        </select>
                        <button
                            onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                            className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50 dark:bg-slate-800 dark:text-gray-400"
                        >
                            <Filter size={18} />
                        </button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-gray-100 dark:border-slate-800">
                                <th className="px-4 py-3">
                                    <input
                                        type="checkbox"
                                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                        checked={paginatedData.length > 0 && selectedIds.length === paginatedData.length}
                                        onChange={toggleSelectAll}
                                    />
                                </th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-gray-200">Nasabah</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-gray-200">Rekening</th>
                                <th className="px-4 py-3 text-sm font-semibold text-gray-900 dark:text-gray-200">Bank</th>
                                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900 dark:text-gray-200">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-10 text-center"><Spinner className="mx-auto" /></td>
                                </tr>
                            ) : paginatedData.length > 0 ? (
                                paginatedData.map((account) => (
                                    <tr key={account.id} className="group border-b border-gray-50 hover:bg-gray-50/50 dark:border-slate-800/50 dark:hover:bg-slate-800/30 transition-colors">
                                        <td className="px-4 py-4">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                                                checked={selectedIds.includes(account.id)}
                                                onChange={() => toggleSelect(account.id)}
                                            />
                                        </td>
                                        <td className="px-4 py-4"><div className="font-medium text-gray-900 dark:text-white">{account.name}</div></td>
                                        <td className="px-4 py-4 text-sm text-gray-600 dark:text-gray-400">{account.accountNumber}</td>
                                        <td className="px-4 py-4"><Badge variant="info">{account.bankName}</Badge></td>
                                        <td className="px-4 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleEdit(account)} className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400"><Edit2 size={16} /></button>
                                                <button onClick={() => handleDelete(account.id)} className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400"><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-500">Tidak ada rekening ditemukan.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-6 dark:border-slate-800">
                    <p className="text-sm text-gray-500">
                        Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium">{Math.min(currentPage * itemsPerPage, accounts?.length || 0)}</span> of <span className="font-medium">{accounts?.length || 0}</span> results
                    </p>
                    <div className="flex gap-2">
                        <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 dark:border-slate-800 disabled:opacity-50"><ChevronLeft size={18} /></button>
                        <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 dark:border-slate-800 disabled:opacity-50"><ChevronRight size={18} /></button>
                    </div>
                </div>
            </Card>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingAccount ? 'Edit Rekening' : 'Tambah Rekening'}>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <Input label="Nama Nasabah" placeholder="Contoh: Budi Santoso" {...register('name')} error={errors.name?.message} />
                    <Input label="Nomor Rekening" placeholder="Contoh: 12345678" {...register('accountNumber')} error={errors.accountNumber?.message} />
                    <Input label="Bank" placeholder="Contoh: BCA, Mandiri, BNI" {...register('bankName')} error={errors.bankName?.message} />
                    <div className="pt-4 flex gap-3">
                        <Button variant="secondary" className="flex-1" onClick={handleCloseModal}>Batal</Button>
                        <Button type="submit" className="flex-1" isLoading={addMutation.isPending}>{editingAccount ? 'Simpan' : 'Tambah'}</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default AccountsPage;

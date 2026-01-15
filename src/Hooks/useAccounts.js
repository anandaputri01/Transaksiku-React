
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { accountService } from '../Services/accountService';
import { delay } from '../Services/api';
import Swal from 'sweetalert2';

export const useSavedAccounts = (filters = {}) => {
    return useQuery({
        queryKey: ['savedAccounts', filters],
        queryFn: async () => {
            await delay(400);
            const data = await accountService.getAll();

            let filteredData = [...data];

            if (filters.search) {
                const s = filters.search.toLowerCase();
                filteredData = filteredData.filter(a =>
                    a.name.toLowerCase().includes(s) ||
                    a.accountNumber.includes(s) ||
                    a.bankName.toLowerCase().includes(s)
                );
            }

            if (filters.sortBy) {
                filteredData.sort((a, b) => {
                    if (a[filters.sortBy] < b[filters.sortBy]) return filters.sortOrder === 'desc' ? 1 : -1;
                    if (a[filters.sortBy] > b[filters.sortBy]) return filters.sortOrder === 'desc' ? -1 : 1;
                    return 0;
                });
            }
            return filteredData;
        }
    });
};

export const useAddAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newAccount) => {
            const accountToCreate = {
                ...newAccount,
                id: Date.now().toString(),
                createdAt: new Date().toISOString().split('T')[0]
            };
            return await accountService.create(accountToCreate);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savedAccounts'] });
        }
    });
};

export const useUpdateAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (updatedAccount) => {
            return await accountService.update(updatedAccount.id, updatedAccount);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savedAccounts'] });
        }
    });
};

export const useDeleteAccount = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id) => {
            return await accountService.delete(id);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['savedAccounts'] });
        },
        onError: () => {
            Swal.fire('Error', 'Gagal menghapus akun. Silakan coba lagi.', 'error');
        }
    });
};

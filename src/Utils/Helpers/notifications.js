
import Swal from 'sweetalert2';
import toast from 'react-hot-toast';

export const showAlert = {
    success: (title, text) => {
        return Swal.fire({
            title,
            text,
            icon: 'success',
            confirmButtonColor: '#6366f1',
        });
    },
    error: (title, text) => {
        return Swal.fire({
            title,
            text,
            icon: 'error',
            confirmButtonColor: '#ef4444',
        });
    },
    confirm: (title, text, confirmText = 'Ya, hapus!', cancelText = 'Batal') => {
        return Swal.fire({
            title,
            text,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#6366f1',
            cancelButtonColor: '#ef4444',
            confirmButtonText: confirmText,
            cancelButtonText: cancelText,
            reverseButtons: true
        });
    }
};

export const showToast = {
    success: (message) => toast.success(message, {
        style: {
            borderRadius: '12px',
            background: '#333',
            color: '#fff',
        },
    }),
    error: (message) => toast.error(message, {
        style: {
            borderRadius: '12px',
            background: '#ef4444',
            color: '#fff',
        },
    }),
};

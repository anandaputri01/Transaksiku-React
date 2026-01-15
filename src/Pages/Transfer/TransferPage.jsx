
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Swal from 'sweetalert2';
import {
  Send, CheckCircle, Wallet, Download, X, Info
} from 'lucide-react';
import { useSavedAccounts } from '../../Hooks/useAccounts';
import { useTransferTemplates, useTransfer, useAddTransferTemplate } from '../../Hooks/useTransfer';
import { useDashboardStats } from '../../Hooks/useDashboard';
import { useAppContext } from '../../Context/AppContext';
import Card from '../../Components/Atoms/Card';
import Button from '../../Components/Atoms/Button';
import Input from '../../Components/Atoms/Input';
import PageHeader from '../../Components/Molecules/PageHeader';
import TemplateCard from '../../Components/Molecules/TemplateCard';
import BalanceCard from '../../Components/Molecules/BalanceCard';
import { cn } from '../../Utils/Helpers/cn';

const transferSchema = z.object({
  recipientAccount: z.string().min(8, 'Nomor rekening tidak valid'),
  recipientName: z.string().min(3, 'Nama penerima diperlukan'),
  bankName: z.string().min(2, 'Bank diperlukan'),
  amount: z.string().transform(v => Number(v)).refine(n => n >= 10000, 'Minimal transfer Rp 10.000'),
  notes: z.string().optional(),
  scheduled: z.boolean().optional(),
  saveAsTemplate: z.boolean().optional(),
  templateName: z.string().optional(),
}).refine(data => !data.saveAsTemplate || (data.saveAsTemplate && data.templateName && data.templateName.length > 2), {
  message: "Nama template minimal 3 karakter",
  path: ["templateName"],
});

const TransferPage = () => {
  const { user } = useAppContext();
  const { data: savedAccounts } = useSavedAccounts();
  const { data: templates } = useTransferTemplates();
  const { mutateAsync: performTransfer } = useTransfer();
  const { mutateAsync: saveTemplate } = useAddTransferTemplate();

  const { data: stats } = useDashboardStats();
  const currentBalance = stats?.totalBalance ?? user.balance;

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    resolver: zodResolver(transferSchema),
    defaultValues: { scheduled: false }
  });

  const onFormSubmit = (data) => {
    if (data.amount > currentBalance) {
      Swal.fire('Saldo Tidak Cukup', 'Saldo Anda tidak mencukupi untuk melakukan transaksi ini.', 'error');
      return;
    }
    setFormData(data);
    setStep(2);
  };

  const confirmTransfer = async () => {
    try {
      Swal.fire({
        title: 'Memproses Transfer...',
        allowOutsideClick: false,
        didOpen: () => {
          Swal.showLoading();
        }
      });

      await performTransfer(formData);

      if (formData.saveAsTemplate) {
        await saveTemplate({
          name: formData.templateName,
          recipientName: formData.recipientName,
          recipientAccount: formData.recipientAccount,
          bankName: formData.bankName,
          amount: formData.amount
        });
      }

      Swal.close();
      setStep(3);
    } catch (error) {
      Swal.fire('Transfer Gagal', 'Terjadi kesalahan saat memproses transfer.', 'error');
    }
  };

  const handleApplyTemplate = (tpl) => {
    setValue('recipientName', tpl.recipientName);
    setValue('recipientAccount', tpl.recipientAccount);
    setValue('bankName', tpl.bankName);
    setValue('amount', tpl.amount.toString());
  };

  const handleSelectFavorite = (e) => {
    const acc = savedAccounts.find(a => a.accountNumber === e.target.value);
    if (acc) {
      setValue('recipientName', acc.name);
      setValue('recipientAccount', acc.accountNumber);
      setValue('bankName', acc.bankName);
    }
  };

  const formatCurrency = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="Transfer Dana" subtitle="Kirim dana ke keluarga atau kolega dengan aman." />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          {step === 1 && (
            <Card>
              <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Detail Penerima</h3>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 ml-1">Pilih dari Favorit</label>
                    <select
                      onChange={handleSelectFavorite}
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-100 dark:bg-slate-800 dark:border-slate-700 dark:text-gray-200"
                    >
                      <option value="">-- Pilih Rekening Favorit --</option>
                      {savedAccounts?.map(acc => (
                        <option key={acc.id} value={acc.accountNumber}>{acc.name} - {acc.bankName}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Nomor Rekening" placeholder="1234567890" {...register('recipientAccount')} error={errors.recipientAccount?.message} />
                    <Input label="Bank" placeholder="Contoh: BCA" {...register('bankName')} error={errors.bankName?.message} />
                  </div>
                  <Input label="Nama Penerima" placeholder="Nama Lengkap" {...register('recipientName')} error={errors.recipientName?.message} />
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-6 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Detail Nominal</h3>
                  <Input label="Nominal (IDR)" type="number" placeholder="Rp 0" {...register('amount')} error={errors.amount?.message} icon={Wallet} />
                  <Input label="Catatan (Opsional)" placeholder="Berita acara transfer..." {...register('notes')} />
                </div>

                <div className="space-y-4">
                  <div className="rounded-xl bg-indigo-50 p-4 dark:bg-indigo-900/20">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="schedule" {...register('scheduled')} className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                      <label htmlFor="schedule" className="text-sm font-medium text-indigo-900 dark:text-indigo-300">Jadwalkan Transfer (Simulasi)</label>
                    </div>
                    {watch('scheduled') && (
                      <div className="mt-3 flex gap-2">
                        <Input type="date" className="h-9 py-1" />
                        <Input type="time" className="h-9 py-1" />
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-900/20">
                    <div className="flex items-center gap-2">
                      <input type="checkbox" id="saveAsTemplate" {...register('saveAsTemplate')} className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                      <label htmlFor="saveAsTemplate" className="text-sm font-medium text-emerald-900 dark:text-emerald-300 font-bold">Simpan sebagai Template</label>
                    </div>
                    {watch('saveAsTemplate') && (
                      <div className="mt-3">
                        <Input placeholder="Contoh: Bayar Kos, Uang Jajan..." {...register('templateName')} error={errors.templateName?.message} className="bg-white dark:bg-slate-900" />
                      </div>
                    )}
                  </div>
                </div>

                <Button type="submit" className="w-full h-12 text-lg" icon={Send}>Lanjut Ke Konfirmasi</Button>
              </form>
            </Card>
          )}

          {step === 2 && formData && (
            <Card className="animate-in slide-in-from-right duration-300">
              <div className="mb-6 flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Konfirmasi Transfer</h3>
                <button onClick={() => setStep(1)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col items-center justify-center rounded-2xl bg-gray-50 py-6 dark:bg-slate-800/50">
                  <p className="text-sm text-gray-500">Total Transfer</p>
                  <h2 className="text-3xl font-black text-indigo-600 dark:text-indigo-400">{formatCurrency(formData.amount)}</h2>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Penerima</span>
                    <span className="font-bold text-gray-900 dark:text-white text-right">{formData.recipientName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Rekening</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{formData.recipientAccount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Bank</span>
                    <span className="font-medium text-gray-700 dark:text-gray-300">{formData.bankName}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Biaya Admin</span>
                    <span className="font-medium text-emerald-600">GRATIS</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="secondary" className="flex-1" onClick={() => setStep(1)}>Ubah Detail</Button>
                  <Button className="flex-1" onClick={confirmTransfer}>Proses Transfer</Button>
                </div>
              </div>
            </Card>
          )}

          {step === 3 && formData && (
            <Card className="text-center animate-in zoom-in duration-500">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30">
                <CheckCircle size={48} strokeWidth={2.5} />
              </div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white">Transfer Berhasil!</h2>
              <p className="mt-1 text-gray-500">Dana telah berhasil dikirim ke {formData.recipientName}.</p>

              <div className="my-8 rounded-2xl border-2 border-dashed border-gray-100 p-6 dark:border-slate-800">
                <div className="flex flex-col items-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Digital Receipt</p>
                  <p className="mt-2 text-3xl font-black text-gray-900 dark:text-white">{formatCurrency(formData.amount)}</p>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button variant="primary" icon={Download} className="w-full">Download Receipt (PDF)</Button>
                <Button variant="secondary" className="w-full" onClick={() => { setStep(1); reset(); }}>Selesai</Button>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-400">Transfer Template</h3>
            <div className="space-y-3">
              {templates?.map(tpl => (
                <TemplateCard
                  key={tpl.id}
                  name={tpl.name}
                  amount={tpl.amount}
                  formatCurrency={formatCurrency}
                  onClick={() => handleApplyTemplate(tpl)}
                />
              ))}
            </div>
          </Card>

          <BalanceCard balance={currentBalance} formatCurrency={formatCurrency} />

          <Card>
            <div className="flex items-start gap-3">
              <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-amber-500 dark:bg-amber-900/30">
                <Info size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider">Keamanan</p>
                <p className="mt-1 text-[11px] leading-relaxed text-gray-500">Jangan pernah memberikan kode OTP atau PIN Anda kepada siapapun.</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default TransferPage;
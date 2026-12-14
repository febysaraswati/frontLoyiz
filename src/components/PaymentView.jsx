import { useState } from 'react';

function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(angka) || 0);
}

const PAYMENT_METHODS = [
  { id: 'QRIS', label: 'QRIS (Scan Instan)', desc: 'GoPay, OVO, DANA, ShopeePay, Mobile Banking' },
  { id: 'BANK_TRANSFER', label: 'Transfer Bank / Virtual Account', desc: 'BCA, Mandiri, BNI, BRI' },
  { id: 'EWALLET', label: 'E-Wallet', desc: 'Pembayaran dompet digital langsung' },
];

export default function PaymentView({
  user,
  items = [],
  totalAmount = 0,
  orderResult,
  loading,
  error,
  onPayNow,
  onBackToCart,
  onGoToOrders,
  onBackToCatalog,
}) {
  const [method, setMethod] = useState('QRIS');

  const displayItems = orderResult?.items?.length ? orderResult.items : items;
  const finalTotal =
    orderResult?.totalAmount != null ? Number(orderResult.totalAmount) : Number(totalAmount) || 0;
  const isPaid = Boolean(orderResult);

  return (
    <section className="mb-6 rounded-2xl border border-amber-200/80 bg-white p-6 shadow-sm">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            {isPaid ? 'Pembayaran Berhasil' : 'Rincian Pesanan & Pembayaran'}
          </h2>
          <p className="text-xs text-slate-500">
            {isPaid
              ? `Kode Pesanan: ${orderResult.orderCode}`
              : 'Periksa rincian pesanan Anda lalu selesaikan pembayaran'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isPaid && (
            <button
              type="button"
              onClick={onBackToCart}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-amber-50"
            >
              ← Kembali ke Keranjang
            </button>
          )}
          <button
            type="button"
            onClick={onBackToCatalog}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-amber-50"
          >
            Katalog
          </button>
        </div>
      </div>

      {/* Rincian Item Pesanan */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Rincian Produk
          </span>
          {isPaid && (
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
              LUNAS
            </span>
          )}
        </div>

        <div className="divide-y divide-slate-200/80">
          {displayItems.map((item, idx) => {
            const nama = item.nama_produk || item.namaProduk || item.kode_produk || 'Produk Celana';
            const qty = Number(item.qty) || 1;
            const harga = Number(item.harga) || 0;
            return (
              <div
                key={item.id || item.productId || idx}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{nama}</p>
                  <p className="text-xs text-slate-500">
                    {item.ukuran ? `Size ${item.ukuran} • ` : ''}
                    {harga > 0 ? `${formatRupiah(harga)} × ${qty}` : `Jumlah: ${qty}`}
                  </p>
                </div>
                {harga > 0 && (
                  <span className="font-bold text-slate-900">{formatRupiah(harga * qty)}</span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
          <span className="text-sm font-semibold text-slate-700">Total Pembayaran</span>
          <span className="text-xl font-extrabold text-orange-600">
            {formatRupiah(finalTotal)}
          </span>
        </div>
      </div>

      {/* Jika belum dibayar: pilih metode & bayar langsung */}
      {!isPaid ? (
        <div className="mt-5">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            Pilih Metode Pembayaran
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {PAYMENT_METHODS.map((pm) => {
              const active = method === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => setMethod(pm.id)}
                  className={`rounded-xl border p-3.5 text-left transition ${active
                    ? 'border-orange-500 bg-amber-50/90 ring-2 ring-orange-500/20'
                    : 'border-slate-200 bg-white hover:border-amber-300 hover:bg-amber-50/40'
                    }`}
                >
                  <p className="text-sm font-bold text-slate-900">{pm.label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{pm.desc}</p>
                </button>
              );
            })}
          </div>

          {error && <p className="mt-3 text-xs font-semibold text-red-700">{error}</p>}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <span className="text-xs text-slate-500">
              Akun: <strong className="text-slate-800">{user?.email || '-'}</strong> • Metode:{' '}
              <strong className="text-slate-800">{method}</strong>
            </span>

            <button
              type="button"
              disabled={loading || !user || user.role !== 'customer'}
              onClick={() => onPayNow(method)}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-amber-400 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-45"
            >
              {loading ? 'Memproses Pembayaran...' : `Bayar Sekarang (${formatRupiah(finalTotal)})`}
            </button>
          </div>
        </div>
      ) : (
        /* Jika sudah dibayar: tampilkan konfirmasi LUNAS */
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
          <div>
            <p className="text-sm font-bold text-emerald-900">
              Pembayaran via {orderResult.paymentMethod || method} telah dikonfirmasi (LUNAS).
            </p>
            <p className="mt-0.5 text-xs text-emerald-700">
              Pesanan <strong className="font-semibold">{orderResult.orderCode}</strong> siap diproses.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoToOrders}
              className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:from-amber-400 hover:to-orange-600"
            >
              Lihat Riwayat Pesanan
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
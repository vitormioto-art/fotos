'use client'
import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

type Order = {
  id: string
  code: string
  status: string
  notes?: string
  totalAmount?: string
  createdAt: string
  customer: { name: string; phone?: string; email?: string }
  location?: { name: string }
  payment?: { method: string; status: string; amount: string }
  gallery?: { slug: string; accessToken: string; expiresAt?: string }
}

const statusLabel: Record<string, { label: string; color: string }> = {
  PENDING:          { label: 'Pendente',          color: 'bg-yellow-100 text-yellow-700' },
  PHOTOS_UPLOADED:  { label: 'Fotos enviadas',    color: 'bg-blue-100 text-blue-700' },
  AWAITING_PAYMENT: { label: 'Aguard. pagamento', color: 'bg-orange-100 text-orange-700' },
  PAID:             { label: 'Pago',              color: 'bg-emerald-100 text-emerald-700' },
  COMPLETED:        { label: 'Concluido',         color: 'bg-gray-100 text-gray-600' },
  CANCELLED:        { label: 'Cancelado',         color: 'bg-red-100 text-red-600' },
}

const metodosLabel: Record<string, string> = {
  CASH: 'Dinheiro',
  PIX: 'PIX',
  CREDIT_CARD: 'Cartao de Credito',
  DEBIT_CARD: 'Cartao de Debito',
  COURTESY: 'Cortesia',
}

export default function OrderDetailPage() {
  const { status } = useSession()
  const router = useRouter()
  const params = useParams()
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  // Pagamento
  const [showPayment, setShowPayment] = useState(false)
  const [method, setMethod] = useState('PIX')
  const [amount, setAmount] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated' && params?.id) {
      fetch(`/api/orders/${params.id}`)
        .then(r => r.json())
        .then(data => { setOrder(data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [status, params?.id])

  async function handlePayment() {
    if (!amount || !method) return
    setSaving(true)
    const res = await fetch(`/api/orders/${params.id}/payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method, amount: parseFloat(amount) }),
    })
    const payment = await res.json()
    if (res.ok) {
      setOrder(prev => prev ? {
        ...prev,
        status: 'PAID',
        totalAmount: amount,
        payment: { method, status: 'PAID', amount },
      } : null)
      setShowPayment(false)
    }
    setSaving(false)
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">Carregando...</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">Pedido nao encontrado.</p>
      </div>
    )
  }

  const galleryUrl = order.gallery
    ? `${window.location.origin}/g/${order.gallery.slug}?token=${order.gallery.accessToken}`
    : null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/orders')} className="text-gray-400 hover:text-gray-600 text-sm">
            Voltar
          </button>
          <h1 className="text-lg font-medium text-gray-900">
            Foto<span className="text-emerald-600">Spot</span>
            <span className="text-gray-400 font-normal ml-2">/ {order.code}</span>
          </h1>
        </div>
        <span className={`text-xs px-3 py-1 rounded-full font-medium ${statusLabel[order.status]?.color}`}>
          {statusLabel[order.status]?.label}
        </span>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-4">

        {/* Cliente */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-xs font-medium text-gray-400 uppercase mb-3">Cliente</h2>
          <p className="font-medium text-gray-900">{order.customer?.name ?? '-'}</p>
          {order.customer?.phone && <p className="text-sm text-gray-500 mt-1">{order.customer.phone}</p>}
          {order.customer?.email && <p className="text-sm text-gray-500">{order.customer.email}</p>}
        </div>

        {/* Detalhes */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-xs font-medium text-gray-400 uppercase mb-3">Detalhes</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Codigo</span>
              <span className="font-mono text-gray-700">{order.code}</span>
            </div>
            {order.location && (
              <div className="flex justify-between">
                <span className="text-gray-500">Local</span>
                <span className="text-gray-700">{order.location.name}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Data</span>
              <span className="text-gray-700">{new Date(order.createdAt).toLocaleDateString('pt-BR')}</span>
            </div>
            {order.totalAmount && (
              <div className="flex justify-between">
                <span className="text-gray-500">Total</span>
                <span className="font-medium text-gray-900">R$ {Number(order.totalAmount).toFixed(2)}</span>
              </div>
            )}
            {order.notes && (
              <div className="pt-2 border-t border-gray-50">
                <span className="text-gray-500">Obs:</span>
                <p className="text-gray-700 mt-1">{order.notes}</p>
              </div>
            )}
          </div>
        </div>

        {/* Acoes */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-xs font-medium text-gray-400 uppercase mb-3">Acoes</h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push(`/upload?galleryId=${order.gallery?.slug ?? ''}`)}
              className="text-sm bg-blue-50 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-100"
            >
              Upload fotos
            </button>
            {galleryUrl && (
              <>
                <button
                  onClick={() => navigator.clipboard.writeText(galleryUrl)}
                  className="text-sm bg-gray-50 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-100"
                >
                  Copiar link
                </button>
                <button
                  onClick={() => router.push(`/qrcode?url=${encodeURIComponent(galleryUrl)}`)}
                  className="text-sm bg-purple-50 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-100"
                >
                  Gerar QR Code
                </button>
              </>
            )}
            {order.status !== 'PAID' && order.status !== 'COMPLETED' && (
              <button
                onClick={() => setShowPayment(!showPayment)}
                className="text-sm bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700"
              >
                Registrar pagamento
              </button>
            )}
          </div>
        </div>

        {/* Formulario pagamento */}
        {showPayment && (
          <div className="bg-white rounded-xl border border-emerald-200 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">Registrar pagamento</h2>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Metodo</label>
                <select
                  value={method}
                  onChange={e => setMethod(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {Object.entries(metodosLabel).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handlePayment}
                  disabled={saving || !amount}
                  className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                >
                  {saving ? 'Salvando...' : 'Confirmar pagamento'}
                </button>
                <button
                  onClick={() => setShowPayment(false)}
                  className="text-sm text-gray-400 hover:text-gray-600"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pagamento registrado */}
        {order.payment && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-xs font-medium text-gray-400 uppercase mb-3">Pagamento</h2>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{metodosLabel[order.payment.method] ?? order.payment.method}</span>
              <span className="font-medium text-emerald-600">R$ {Number(order.payment.amount).toFixed(2)}</span>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
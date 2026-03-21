'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

type Order = {
  id: string
  code: string
  status: string
  totalAmount: string | null
  createdAt: string
  customer: { name: string; phone?: string }
  location?: { name: string }
  payment?: { method: string; status: string }
}

const statusLabel: Record<string, { label: string; color: string }> = {
  PENDING:          { label: 'Pendente',         color: 'bg-yellow-100 text-yellow-700' },
  PHOTOS_UPLOADED:  { label: 'Fotos enviadas',   color: 'bg-blue-100 text-blue-700' },
  AWAITING_PAYMENT: { label: 'Aguard. pagamento',color: 'bg-orange-100 text-orange-700' },
  PAID:             { label: 'Pago',             color: 'bg-emerald-100 text-emerald-700' },
  COMPLETED:        { label: 'Concluído',        color: 'bg-gray-100 text-gray-600' },
  CANCELLED:        { label: 'Cancelado',        color: 'bg-red-100 text-red-600' },
}

export default function OrdersPage() {
  const { status } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/orders')
        .then(r => r.json())
        .then(data => { setOrders(data); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [status])

  const filtered = orders.filter(o =>
    o.code.toLowerCase().includes(search.toLowerCase()) ||
    o.customer.name.toLowerCase().includes(search.toLowerCase())
  )

  if (status === 'loading') return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/')}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            ← Voltar
          </button>
          <h1 className="text-lg font-medium text-gray-900">
            Foto<span className="text-emerald-600">Spot</span>
            <span className="text-gray-400 font-normal ml-2">/ Pedidos</span>
          </h1>
        </div>
        <button
          onClick={() => router.push('/orders/new')}
          className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700"
        >
          + Novo pedido
        </button>
      </div>

      <div className="max-w-5xl mx-auto p-6">
        {/* Busca */}
        <div className="mb-4">
          <input
            type="text"
            placeholder="Buscar por código ou cliente..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Tabela */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400 text-sm">Carregando...</div>
          ) : filtered.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              {orders.length === 0 ? 'Nenhum pedido ainda.' : 'Nenhum resultado encontrado.'}
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-xs text-gray-400 uppercase">
                  <th className="text-left px-4 py-3">Código</th>
                  <th className="text-left px-4 py-3">Cliente</th>
                  <th className="text-left px-4 py-3">Local</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Valor</th>
                  <th className="text-left px-4 py-3">Data</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(order => (
                  <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs text-gray-600">{order.code}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{order.customer.name}</p>
                      {order.customer.phone && (
                        <p className="text-xs text-gray-400">{order.customer.phone}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500">{order.location?.name ?? '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${statusLabel[order.status]?.color}`}>
                        {statusLabel[order.status]?.label ?? order.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {order.totalAmount ? `R$ ${Number(order.totalAmount).toFixed(2)}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => router.push(`/orders/${order.id}`)}
                        className="text-xs text-emerald-600 hover:underline"
                      >
                        Ver
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-3">{filtered.length} pedido(s) encontrado(s)</p>
      </div>
    </div>
  )
}

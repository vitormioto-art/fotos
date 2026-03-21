'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

type ReportData = {
  faturamentoTotal: number
  totalPedidos: number
  pedidosPagos: number
  pedidosPendentes: number
  fotosEnviadas: number
  ticketMedio: number
  porMetodo: { method: string; total: number; count: number }[]
  porDia: { dia: string; total: number; pedidos: number }[]
  porStatus: { status: string; count: number }[]
}

const metodosLabel: Record<string, string> = {
  CASH: 'Dinheiro',
  PIX: 'PIX',
  CREDIT_CARD: 'Credito',
  DEBIT_CARD: 'Debito',
  COURTESY: 'Cortesia',
}

const statusLabel: Record<string, string> = {
  PENDING: 'Pendente',
  PHOTOS_UPLOADED: 'Fotos enviadas',
  AWAITING_PAYMENT: 'Aguard. pgto',
  PAID: 'Pago',
  COMPLETED: 'Concluido',
  CANCELLED: 'Cancelado',
}

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#6b7280']

export default function ReportsPage() {
  const { status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/reports')
        .then(r => r.json())
        .then(d => { setData(d); setLoading(false) })
        .catch(() => setLoading(false))
    }
  }, [status])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400 text-sm">Carregando...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-3">
        <button onClick={() => router.push('/')} className="text-gray-400 hover:text-gray-600 text-sm">
          Voltar
        </button>
        <h1 className="text-lg font-medium text-gray-900">
          Foto<span className="text-emerald-600">Spot</span>
          <span className="text-gray-400 font-normal ml-2">/ Relatorios</span>
        </h1>
      </div>

      <div className="max-w-5xl mx-auto p-6 space-y-6">

        {/* Cards resumo */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Faturamento total', value: `R$ ${Number(data?.faturamentoTotal ?? 0).toFixed(2)}`, color: 'text-emerald-600' },
            { label: 'Total de pedidos', value: data?.totalPedidos ?? 0, color: 'text-gray-900' },
            { label: 'Pedidos pagos', value: data?.pedidosPagos ?? 0, color: 'text-emerald-600' },
            { label: 'Pedidos pendentes', value: data?.pedidosPendentes ?? 0, color: 'text-yellow-600' },
            { label: 'Fotos enviadas', value: data?.fotosEnviadas ?? 0, color: 'text-blue-600' },
            { label: 'Ticket medio', value: `R$ ${Number(data?.ticketMedio ?? 0).toFixed(2)}`, color: 'text-purple-600' },
          ].map(c => (
            <div key={c.label} className="bg-white rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400 mb-1">{c.label}</p>
              <p className={`text-2xl font-medium ${c.color}`}>{c.value}</p>
            </div>
          ))}
        </div>

        {/* Faturamento por dia */}
        {data?.porDia && data.porDia.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">Faturamento por dia</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.porDia}>
                <XAxis dataKey="dia" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v: any) => `R$ ${Number(v).toFixed(2)}`} />
                <Bar dataKey="total" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Por metodo de pagamento */}
          {data?.porMetodo && data.porMetodo.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-sm font-medium text-gray-700 mb-4">Por metodo de pagamento</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={data.porMetodo.map(m => ({
                      name: metodosLabel[m.method] ?? m.method,
                      value: Number(m.total),
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={70}
                    dataKey="value"
                    label={({ name, value }) => `${name}: R$${Number(value).toFixed(0)}`}
                  >
                    {data.porMetodo.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => `R$ ${Number(v).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Por status */}
          {data?.porStatus && data.porStatus.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-100 p-6">
              <h2 className="text-sm font-medium text-gray-700 mb-4">Pedidos por status</h2>
              <div className="space-y-3">
                {data.porStatus.map((s, i) => (
                  <div key={s.status} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="text-sm text-gray-600">{statusLabel[s.status] ?? s.status}</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">{s.count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}

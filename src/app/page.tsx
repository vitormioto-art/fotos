'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

type DashboardData = {
  pedidosHoje: number
  totalPedidos: number
  fotosEnviadas: number
  qrEscaneados: number
  faturamento: number
  pedidosRecentes: {
    id: string
    code: string
    status: string
    createdAt: string
    customer: { name: string }
  }[]
}

const statusLabel: Record<string, { label: string; color: string }> = {
  PENDING:          { label: 'Pendente',          color: 'bg-yellow-100 text-yellow-700' },
  PHOTOS_UPLOADED:  { label: 'Fotos enviadas',    color: 'bg-blue-100 text-blue-700' },
  AWAITING_PAYMENT: { label: 'Aguard. pagamento', color: 'bg-orange-100 text-orange-700' },
  PAID:             { label: 'Pago',              color: 'bg-emerald-100 text-emerald-700' },
  COMPLETED:        { label: 'Concluido',         color: 'bg-gray-100 text-gray-600' },
  CANCELLED:        { label: 'Cancelado',         color: 'bg-red-100 text-red-600' },
}

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [data, setData] = useState<DashboardData | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/dashboard')
        .then(r => r.json())
        .then(setData)
    }
  }, [status])

  if (status === 'loading') return null
  if (!session) return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-medium text-gray-900">
          Foto<span className="text-emerald-600">Spot</span>
        </h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">{session.user?.name}</span>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-xs text-gray-400 hover:text-gray-600"
          >
            Sair
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto p-6">

        {/* Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pedidos hoje', value: data?.pedidosHoje ?? '...' },
            { label: 'Faturamento', value: data ? `R$ ${Number(data.faturamento).toFixed(2)}` : '...' },
            { label: 'Fotos enviadas', value: data?.fotosEnviadas ?? '...' },
            { label: 'QR escaneados', value: data?.qrEscaneados ?? '...' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className="text-2xl font-medium text-gray-900">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Acoes rapidas */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">Acoes rapidas</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: '+ Novo pedido', color: 'bg-emerald-600 text-white', href: '/orders/new' },
                { label: 'Upload fotos', color: 'bg-blue-50 text-blue-700', href: '/upload' },
                { label: 'Gerar QR Code', color: 'bg-purple-50 text-purple-700', href: '/qrcode' },
                { label: 'Clientes', color: 'bg-gray-50 text-gray-700', href: '/customers' },
                { label: 'Pedidos', color: 'bg-amber-50 text-amber-700', href: '/orders' },
              ].map(a => (
                <button
                  key={a.label}
                  onClick={() => router.push(a.href)}
                  className={`${a.color} rounded-lg px-4 py-3 text-sm font-medium text-left hover:opacity-90`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* Pedidos recentes */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">Pedidos recentes</h2>
            {!data?.pedidosRecentes?.length ? (
              <p className="text-gray-400 text-sm">Nenhum pedido ainda.</p>
            ) : (
              <div className="space-y-3">
                {data.pedidosRecentes.map(o => (
                  <div
                    key={o.id}
                    onClick={() => router.push(`/orders/${o.id}`)}
                    className="flex items-center justify-between cursor-pointer hover:bg-gray-50 rounded-lg px-2 py-1"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-900">{o.customer.name}</p>
                      <p className="text-xs text-gray-400">{o.code}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${statusLabel[o.status]?.color}`}>
                      {statusLabel[o.status]?.label}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

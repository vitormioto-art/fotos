'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession, signOut } from 'next-auth/react'

export default function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  if (status === 'loading') return null
  if (!session) return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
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

      {/* Conteúdo */}
      <div className="max-w-5xl mx-auto p-6">

        {/* Cards de estatísticas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Pedidos hoje', value: '0' },
            { label: 'Faturamento', value: 'R$0' },
            { label: 'Fotos enviadas', value: '0' },
            { label: 'QR escaneados', value: '0' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-gray-100 p-4">
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <p className="text-2xl font-medium text-gray-900">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Ações rápidas */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">Ações rápidas</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: '+ Novo pedido', color: 'bg-emerald-600 text-white', href: '/orders/new' },
              { label: '↑ Upload fotos', color: 'bg-blue-50 text-blue-700', href: '/upload' },
              { label: '⊞ Gerar QR Code', color: 'bg-purple-50 text-purple-700', href: '/qrcode' },
              { label: '👤 Clientes', color: 'bg-gray-50 text-gray-700', href: '/customers' },
              { label: '📋 Pedidos', color: 'bg-amber-50 text-amber-700', href: '/orders' },
              { label: '📊 Relatórios', color: 'bg-pink-50 text-pink-700', href: '/reports' },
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

      </div>
    </div>
  )
}

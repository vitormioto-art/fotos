'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function OrderPage({ params }: { params: { id: string } }) {
  const [order, setOrder] = useState<any>(null)
  const router = useRouter()

  useEffect(() => {
    fetch(`/api/orders/${params.id}`)
      .then(r => r.json())
      .then(setOrder)
  }, [params.id])

  if (!order) return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-gray-400">Carregando pedido...</p>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 text-sm">← Voltar</button>
        <h1 className="text-base font-medium text-gray-900">Pedido {order.code}</h1>
        <span className="text-xs bg-amber-50 text-amber-700 px-3 py-1 rounded-full font-medium">
          {order.status}
        </span>
      </div>

      <div className="max-w-xl mx-auto p-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-4">
          <p className="text-xs font-medium text-gray-400 uppercase mb-3">Cliente</p>
          <p className="text-base font-medium text-gray-900">{order.customer?.name}</p>
          <p className="text-sm text-gray-400">{order.customer?.phone ?? 'Sem telefone'}</p>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6 mb-4">
          <p className="text-xs font-medium text-gray-400 uppercase mb-3">Galeria</p>
          {order.gallery ? (
            <div>
              <p className="text-sm text-gray-600 mb-2">Link do cliente:</p>
              <div className="bg-gray-50 rounded-lg px-3 py-2 text-xs font-mono text-emerald-600 break-all">
                {window.location.origin}/gallery/{order.gallery.accessToken}
              </div>
            </div>
          ) : (
            <p className="text-sm text-gray-400">Nenhuma foto enviada ainda.</p>
          )}
        </div>

        <button
          onClick={() => router.push('/dashboard')}
          className="w-full bg-emerald-600 text-white rounded-lg py-3 text-sm font-medium"
        >
          Voltar ao dashboard
        </button>
      </div>
    </div>
  )
}

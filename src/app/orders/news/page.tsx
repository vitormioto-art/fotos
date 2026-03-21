'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

interface Customer {
  id: string
  name: string
  phone: string | null
  code: string
}

export default function NewOrderPage() {
  const { data: session } = useSession()
  const router = useRouter()

  const [step, setStep] = useState<'customer' | 'order'>('customer')
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<Customer[]>([])
  const [selected, setSelected] = useState<Customer | null>(null)
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  const searchCustomer = async (q: string) => {
    setSearch(q)
    if (q.length < 2) { setResults([]); return }
    const res = await fetch(`/api/customers?q=${q}`)
    const data = await res.json()
    setResults(data)
  }

  const createCustomer = async () => {
    if (!newName) return
    setCreating(true)
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, phone: newPhone, email: newEmail }),
    })
    const customer = await res.json()
    setSelected(customer)
    setStep('order')
    setCreating(false)
  }

  const createOrder = async () => {
    if (!selected) return
    setLoading(true)
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: selected.id, notes }),
    })
    const order = await res.json()
    router.push(`/orders/${order.id}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-gray-600 text-sm">
          ← Voltar
        </button>
        <h1 className="text-base font-medium text-gray-900">Novo pedido</h1>
      </div>

      <div className="max-w-xl mx-auto p-6">

        {/* ETAPA 1 — Cliente */}
        {step === 'customer' && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">
              1. Selecione ou cadastre o cliente
            </h2>

            {/* Busca */}
            <input
              type="text"
              value={search}
              onChange={e => searchCustomer(e.target.value)}
              placeholder="Buscar por nome ou telefone..."
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm mb-3 focus:outline-none focus:border-emerald-500"
            />

            {/* Resultados */}
            {results.length > 0 && (
              <div className="border border-gray-100 rounded-lg overflow-hidden mb-4">
                {results.map(c => (
                  <div
                    key={c.id}
                    onClick={() => { setSelected(c); setStep('order') }}
                    className="flex items-center justify-between px-4 py-3 hover:bg-emerald-50 cursor-pointer border-b border-gray-50 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">{c.name}</p>
                      <p className="text-xs text-gray-400">{c.phone ?? 'Sem telefone'}</p>
                    </div>
                    <span className="text-xs text-emerald-600 font-medium">Selecionar →</span>
                  </div>
                ))}
              </div>
            )}

            {/* Cadastro novo */}
            <div className="border-t border-gray-100 pt-4 mt-2">
              <p className="text-xs font-medium text-gray-500 mb-3">Ou cadastrar novo cliente:</p>
              <div className="flex flex-col gap-3">
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Nome completo *"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="text"
                  value={newPhone}
                  onChange={e => setNewPhone(e.target.value)}
                  placeholder="Telefone / WhatsApp"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
                <input
                  type="email"
                  value={newEmail}
                  onChange={e => setNewEmail(e.target.value)}
                  placeholder="E-mail (opcional)"
                  className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
                />
                <button
                  onClick={createCustomer}
                  disabled={!newName || creating}
                  className="w-full bg-emerald-600 text-white rounded-lg py-2.5 text-sm font-medium disabled:opacity-50"
                >
                  {creating ? 'Cadastrando...' : 'Cadastrar e continuar →'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ETAPA 2 — Pedido */}
        {step === 'order' && selected && (
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h2 className="text-sm font-medium text-gray-700 mb-4">
              2. Confirmar pedido
            </h2>

            {/* Cliente selecionado */}
            <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-4 py-3 mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-emerald-800">{selected.name}</p>
                <p className="text-xs text-emerald-600">{selected.phone ?? 'Sem telefone'}</p>
              </div>
              <button
                onClick={() => { setSelected(null); setStep('customer') }}
                className="text-xs text-emerald-600 underline"
              >
                Trocar
              </button>
            </div>

            {/* Local */}
            <div className="mb-3">
              <label className="text-xs font-medium text-gray-500 mb-1 block">Local</label>
              <select className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500">
                <option>Mirante do Vale</option>
              </select>
            </div>

            {/* Observações */}
            <div className="mb-4">
              <label className="text-xs font-medium text-gray-500 mb-1 block">Observações</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="Informações adicionais..."
                rows={3}
                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            <button
              onClick={createOrder}
              disabled={loading}
              className="w-full bg-emerald-600 text-white rounded-lg py-3 text-sm font-medium disabled:opacity-50"
            >
              {loading ? 'Criando pedido...' : '✓ Criar pedido e fazer upload →'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'

type Customer = {
  id: string
  name: string
  phone?: string
  email?: string
}

export default function NewOrderPage() {
  const { status } = useSession()
  const router = useRouter()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [search, setSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [showNewCustomer, setShowNewCustomer] = useState(false)

  // Novo cliente
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [savingCustomer, setSavingCustomer] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/customers')
        .then(r => r.json())
        .then(setCustomers)
    }
  }, [status])

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    (c.phone ?? '').includes(search)
  )

  async function handleCreateCustomer() {
    if (!newName.trim()) return
    setSavingCustomer(true)
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName, phone: newPhone, email: newEmail }),
    })
    const customer = await res.json()
    setCustomers(prev => [customer, ...prev])
    setSelectedCustomer(customer)
    setShowNewCustomer(false)
    setNewName(''); setNewPhone(''); setNewEmail('')
    setSavingCustomer(false)
  }

  async function handleSubmit() {
    if (!selectedCustomer) return
    setLoading(true)
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: selectedCustomer.id, notes }),
    })
    if (res.ok) {
      const order = await res.json()
      router.push(`/orders/${order.id}`)
    } else {
      alert('Erro ao criar pedido')
      setLoading(false)
    }
  }

  if (status === 'loading') return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.push('/orders')} className="text-gray-400 hover:text-gray-600 text-sm">
            ← Voltar
          </button>
          <h1 className="text-lg font-medium text-gray-900">
            Foto<span className="text-emerald-600">Spot</span>
            <span className="text-gray-400 font-normal ml-2">/ Novo Pedido</span>
          </h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-6">

        {/* Selecionar cliente */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">1. Selecionar cliente</h2>

          {selectedCustomer ? (
            <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-3">
              <div>
                <p className="font-medium text-emerald-800">{selectedCustomer.name}</p>
                {selectedCustomer.phone && <p className="text-xs text-emerald-600">{selectedCustomer.phone}</p>}
              </div>
              <button onClick={() => setSelectedCustomer(null)} className="text-xs text-emerald-600 hover:underline">
                Trocar
              </button>
            </div>
          ) : (
            <>
              <input
                type="text"
                placeholder="Buscar cliente por nome ou telefone..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />

              {search && filtered.length > 0 && (
                <div className="border border-gray-100 rounded-lg overflow-hidden mb-3">
                  {filtered.slice(0, 5).map(c => (
                    <button
                      key={c.id}
                      onClick={() => { setSelectedCustomer(c); setSearch('') }}
                      className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0"
                    >
                      <p className="text-sm font-medium text-gray-900">{c.name}</p>
                      {c.phone && <p className="text-xs text-gray-400">{c.phone}</p>}
                    </button>
                  ))}
                </div>
              )}

              {search && filtered.length === 0 && (
                <p className="text-sm text-gray-400 mb-3">Nenhum cliente encontrado.</p>
              )}

              <button
                onClick={() => setShowNewCustomer(!showNewCustomer)}
                className="text-sm text-emerald-600 hover:underline"
              >
                + Cadastrar novo cliente
              </button>

              {showNewCustomer && (
                <div className="mt-4 space-y-3 border-t border-gray-100 pt-4">
                  <input
                    type="text"
                    placeholder="Nome *"
                    value={newName}
                    onChange={e => setNewName(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="text"
                    placeholder="Telefone"
                    value={newPhone}
                    onChange={e => setNewPhone(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <input
                    type="email"
                    placeholder="E-mail"
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button
                    onClick={handleCreateCustomer}
                    disabled={savingCustomer || !newName.trim()}
                    className="bg-emerald-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {savingCustomer ? 'Salvando...' : 'Salvar cliente'}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Observações */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">2. Observações (opcional)</h2>
          <textarea
            placeholder="Ex: cliente quer fotos em preto e branco..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
        </div>

        {/* Botão criar */}
        <button
          onClick={handleSubmit}
          disabled={!selectedCustomer || loading}
          className="w-full bg-emerald-600 text-white py-3 rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-40"
        >
          {loading ? 'Criando pedido...' : 'Criar pedido'}
        </button>

      </div>
    </div>
  )
}

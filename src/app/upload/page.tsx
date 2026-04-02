'use client'
import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

function UploadContent() {
  const { status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const galleryId = searchParams.get('galleryId')

  const [galleries, setGalleries] = useState<Gallery[]>([])
  const [selectedGallery, setSelectedGallery] = useState<string>(galleryId ?? '')
  const [files, setFiles] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState(0)
  const [previews, setPreviews] = useState<string[]>([])

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetch('/api/orders')
        .then(r => r.json())
        .then(orders => {
          const gs = orders
            .filter((o: any) => o.gallery)
            .map((o: any) => ({
              id: o.gallery.id,
              slug: o.gallery.slug,
              order: { code: o.code, customer: o.customer },
            }))
          setGalleries(gs)
        })
    }
  }, [status])

  function handleFiles(selected: FileList | null) {
    if (!selected) return
    const arr = Array.from(selected).filter(f => f.type.startsWith('image/'))
    setFiles(arr)
    setDone(0)
    const urls = arr.map(f => URL.createObjectURL(f))
    setPreviews(urls)
  }

  async function handleUpload() {
    if (!selectedGallery || files.length === 0) return
    setUploading(true)
    setDone(0)

    const formData = new FormData()
    formData.append('galleryId', selectedGallery)
    files.forEach(f => formData.append('files', f))

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })

    const data = await res.json()
    setDone(data.uploaded ?? 0)
    setUploading(false)

    if (data.uploaded > 0) {
      setFiles([])
      setPreviews([])
    }
  }

  if (status === 'loading') return null

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-3">
        <button onClick={() => router.push('/')} className="text-gray-400 hover:text-gray-600 text-sm">
          Voltar
        </button>
        <h1 className="text-lg font-medium text-gray-900">
          Foto<span className="text-emerald-600">Spot</span>
          <span className="text-gray-400 font-normal ml-2">/ Upload de Fotos</span>
        </h1>
      </div>

      <div className="max-w-2xl mx-auto p-6 space-y-6">

        {/* Selecionar galeria */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-3">1. Selecionar pedido</h2>
          <select
            value={selectedGallery}
            onChange={e => setSelectedGallery(e.target.value)}
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="">Selecione um pedido...</option>
            {galleries.map(g => (
              <option key={g.id} value={g.id}>
                {g.order?.code} - {g.order?.customer.name}
              </option>
            ))}
          </select>
        </div>

        {/* Selecionar fotos */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-3">2. Selecionar fotos</h2>
          <label className="block w-full border-2 border-dashed border-gray-200 rounded-lg p-8 text-center cursor-pointer hover:border-emerald-400 transition-colors">
            <p className="text-gray-400 text-sm mb-1">Clique para selecionar as fotos</p>
            <p className="text-gray-300 text-xs">JPG, PNG, WEBP</p>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={e => handleFiles(e.target.files)}
            />
          </label>

          {previews.length > 0 && (
            <div className="grid grid-cols-3 gap-2 mt-4">
              {previews.map((url, i) => (
                <div key={i} className="aspect-square rounded-lg overflow-hidden">
                  <img src={url} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Resultado */}
        {done > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-center">
            <p className="text-emerald-700 font-medium">{done} foto(s) enviadas com sucesso!</p>
          </div>
        )}

        {/* Botão upload */}
        <button
          onClick={handleUpload}
          disabled={!selectedGallery || files.length === 0 || uploading}
          className="w-full bg-emerald-600 text-white py-3 rounded-xl text-sm font-medium hover:bg-emerald-700 disabled:opacity-40"
        >
          {uploading ? 'Enviando...' : `Enviar ${files.length > 0 ? files.length + ' foto(s)' : 'fotos'}`}
        </button>

      </div>
    </div>
  )
}
type Gallery = {
  id: string
  slug: string
  order?: { code: string; customer: { name: string } }
}
```


export default function UploadPage() {
  return (
    <Suspense fallback={null}>
      <UploadContent />
    </Suspense>
  )
}

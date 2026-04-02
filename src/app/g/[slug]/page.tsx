'use client'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'

type Photo = {
  id: string
  url: string
  thumbnailUrl?: string
  filename: string
}

type Gallery = {
  id: string
  slug: string
  title?: string
  expiresAt?: string
  order?: {
    code: string
    customer: { name: string }
  }
  photos: Photo[]
}

export default function GalleryPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const [gallery, setGallery] = useState<Gallery | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState<Photo | null>(null)

  useEffect(() => {
    if (!params?.slug) return
    fetch(`/api/g/${params.slug}?token=${token}`)
      .then(r => r.json())
      .then(data => {
        if (data.error) setError(data.error)
        else setGallery(data)
        setLoading(false)
      })
      .catch(() => { setError('Erro ao carregar galeria.'); setLoading(false) })
  }, [params?.slug, token])

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <p className="text-white text-sm opacity-50">Carregando...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-4xl mb-4">🔒</p>
          <p className="text-white text-lg font-medium mb-2">Galeria indisponivel</p>
          <p className="text-gray-400 text-sm">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <div className="px-6 py-6 border-b border-white/10">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs text-emerald-400 uppercase tracking-widest mb-1">FotoSpot</p>
          <h1 className="text-white text-xl font-medium">
            {gallery?.title ?? ('Galeria ' + (gallery?.order?.code ?? ''))}
          </h1>
          {gallery?.order?.customer && (
            <p className="text-gray-400 text-sm mt-1">{gallery.order.customer.name}</p>
          )}
          {gallery?.expiresAt && (
            <p className="text-gray-500 text-xs mt-2">
              {'Disponivel ate ' + new Date(gallery.expiresAt).toLocaleDateString('pt-BR')}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {!gallery?.photos || gallery.photos.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-4xl mb-4">📷</p>
            <p className="text-white text-lg font-medium mb-2">Fotos em preparacao</p>
            <p className="text-gray-500 text-sm">As fotos serao adicionadas em breve.</p>
          </div>
        ) : (
          <div>
            <p className="text-gray-400 text-xs mb-4">{gallery.photos.length + ' foto(s)'}</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {gallery.photos.map(photo => (
                <div
                  key={photo.id}
                  onClick={() => setSelected(photo)}
                  className="aspect-square rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <img
                    src={photo.thumbnailUrl ?? photo.url}
                    alt={photo.filename}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 bg-black/95 flex items-center justify-center z-50 p-4"
          onClick={() => setSelected(null)}
        >
          <div className="relative max-w-2xl w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setSelected(null)}
              className="absolute -top-10 right-0 text-white/60 hover:text-white text-sm"
            >
              Fechar
            </button>
            <img src={selected.url} alt={selected.filename} className="w-full rounded-lg" />
            <a
              href={selected.url}
              target="_blank"
              rel="noreferrer"
              className="mt-4 w-full block text-center bg-emerald-600 text-white py-3 rounded-lg text-sm hover:bg-emerald-700"
            >
              Baixar foto
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
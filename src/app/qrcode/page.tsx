'use client'
import { useEffect, useState, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSession } from 'next-auth/react'

function QRCodeContent() {
  const { status } = useSession()
  const router = useRouter()
  const searchParams = useSearchParams()
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const [url, setUrl] = useState('')
  const [generated, setGenerated] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    const urlParam = searchParams.get('url')
    if (urlParam) setUrl(urlParam)
  }, [searchParams])

  async function handleGenerate() {
    if (!url.trim()) return
    setLoading(true)
    setGenerated(false)

    const QRCode = (await import('qrcode')).default
    const canvas = canvasRef.current
    if (!canvas) return

    await QRCode.toCanvas(canvas, url, {
      width: 300,
      margin: 2,
      color: {
        dark: '#111111',
        light: '#ffffff',
      },
    })

    setGenerated(true)
    setLoading(false)
  }

  function handleDownload() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'qrcode-fotospot.png'
    link.href = canvas.toDataURL()
    link.click()
  }

  function handleCopy() {
    navigator.clipboard.writeText(url)
    alert('Link copiado!')
  }

  if (status === 'loading') return null

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-gray-400 hover:text-gray-600 text-sm">
          ← Voltar
        </button>
        <h1 className="text-lg font-medium text-gray-900">
          Foto<span className="text-emerald-600">Spot</span>
          <span className="text-gray-400 font-normal ml-2">/ Gerar QR Code</span>
        </h1>
      </div>

      <div className="max-w-lg mx-auto p-6 space-y-6">

        {/* Input da URL */}
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-sm font-medium text-gray-700 mb-4">Link da galeria</h2>
          <textarea
            rows={3}
            value={url}
            onChange={e => { setUrl(e.target.value); setGenerated(false) }}
            placeholder="Cole aqui o link da galeria do cliente..."
            className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none mb-3"
          />
          <div className="flex gap-3">
            <button
              onClick={handleGenerate}
              disabled={!url.trim() || loading}
              className="bg-emerald-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-40"
            >
              {loading ? 'Gerando...' : 'Gerar QR Code'}
            </button>
            {url && (
              <button
                onClick={handleCopy}
                className="text-sm bg-gray-50 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-100"
              >
                Copiar link
              </button>
            )}
          </div>
        </div>

        {/* QR Code gerado */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 flex flex-col items-center">
          <canvas
            ref={canvasRef}
            className={generated ? 'block rounded-lg' : 'hidden'}
          />
          {!generated && (
            <div className="w-[300px] h-[300px] border-2 border-dashed border-gray-200 rounded-lg flex items-center justify-center">
              <p className="text-gray-400 text-sm">QR Code aparecerá aqui</p>
            </div>
          )}

          {generated && (
            <div className="mt-4 flex gap-3">
              <button
                onClick={handleDownload}
                className="bg-emerald-600 text-white text-sm px-5 py-2 rounded-lg hover:bg-emerald-700"
              >
                ↓ Baixar PNG
              </button>
              <button
                onClick={handleGenerate}
                className="text-sm bg-gray-50 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-100"
              >
                Regenerar
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}


export default function QRCodePage() {
  return (
    <Suspense fallback={null}>
      <QRCodeContent />
    </Suspense>
  )
}

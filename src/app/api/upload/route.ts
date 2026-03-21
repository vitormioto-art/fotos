import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const formData = await req.formData()
  const galleryId = formData.get('galleryId') as string
  const files = formData.getAll('files') as File[]

  if (!galleryId || files.length === 0) {
    return NextResponse.json({ error: 'Dados inválidos' }, { status: 400 })
  }

  const gallery = await prisma.gallery.findUnique({ where: { id: galleryId } })
  if (!gallery) {
    return NextResponse.json({ error: 'Galeria não encontrada' }, { status: 404 })
  }

  const uploaded = []

  for (const file of files) {
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const filename = `${galleryId}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`

    // Upload para Supabase Storage
    const uploadRes = await fetch(
      `${process.env.SUPABASE_URL}/storage/v1/object/fotos/${filename}`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': file.type,
        },
        body: buffer,
      }
    )

    if (!uploadRes.ok) {
      console.error('Erro upload:', await uploadRes.text())
      continue
    }if (!uploadRes.ok) {
  const errText = await uploadRes.text()
  console.error('Erro upload:', errText)
  return NextResponse.json({ error: errText }, { status: 500 })
}
    const url = `${process.env.SUPABASE_URL}/storage/v1/object/public/fotos/${filename}`

    const photo = await prisma.photo.create({
      data: {
        filename: file.name,
        url,
        size: file.size,
        galleryId,
        uploadedById: (session.user as any).id,
      },
    })

    uploaded.push(photo)
  }

  // Atualizar status do pedido
  if (uploaded.length > 0 && gallery.orderId) {
    await prisma.order.update({
      where: { id: gallery.orderId },
      data: { status: 'PHOTOS_UPLOADED' },
    })
  }

  return NextResponse.json({ uploaded: uploaded.length, photos: uploaded })
}

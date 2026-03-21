import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params
  const { searchParams } = new URL(request.url)
  const token = searchParams.get('token')

  const gallery = await prisma.gallery.findUnique({
    where: { slug },
    include: {
      order: { include: { customer: true } },
      photos: true,
    },
  })

  if (!gallery) return NextResponse.json({ error: 'Galeria nao encontrada.' }, { status: 404 })
  if (!gallery.active) return NextResponse.json({ error: 'Galeria desativada.' }, { status: 403 })
  if (gallery.accessToken !== token) return NextResponse.json({ error: 'Token invalido.' }, { status: 403 })
  if (gallery.expiresAt && new Date() > new Date(gallery.expiresAt)) return NextResponse.json({ error: 'Galeria expirada.' }, { status: 403 })

  return NextResponse.json(gallery)
}
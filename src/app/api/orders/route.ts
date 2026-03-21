import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET() {
  const order = await prisma.$transaction(async (tx: typeof prisma) => {
    include: { customer: true, location: true, payment: true, gallery: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })
  return NextResponse.json(orders)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
  }

  const body = await req.json()
  if (!body.customerId) {
    return NextResponse.json({ error: 'Cliente obrigatório' }, { status: 400 })
  }

  const count = await prisma.order.count()
  const year = new Date().getFullYear()
  const code = `FS-${year}-${String(count + 1).padStart(4, '0')}`
  const slug = code.toLowerCase().replace(/-/g, '')
  const token = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)

  const order = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({
      data: {
        id: Math.random().toString(36).slice(2),
        code,
        customerId: body.customerId,
        locationId: body.locationId ?? 'loc001',
        operatorId: (session.user as any).id,
        notes: body.notes ?? null,
        status: 'PENDING',
      },
    })

    await tx.gallery.create({
      data: {
        id: Math.random().toString(36).slice(2),
        slug,
        accessToken: token,
        orderId: order.id,
        locationId: body.locationId ?? 'loc001',
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    })

    return order
  })

  const full = await prisma.order.findUnique({
    where: { id: order.id },
    include: { customer: true, location: true, gallery: true },
  })

  return NextResponse.json(full, { status: 201 })
}

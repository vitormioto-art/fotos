import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: true,
      location: true,
      payment: true,
      gallery: true,
    },
  })

  if (!order) {
    return NextResponse.json({ error: 'Pedido não encontrado', id }, { status: 404 })
  }

  return NextResponse.json(order)
}

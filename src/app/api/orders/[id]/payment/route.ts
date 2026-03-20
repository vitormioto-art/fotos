import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/Lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/Lib/auth'

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
  }

  const { id } = await context.params
  const body = await request.json()

  const { method, amount } = body

  if (!method || !amount) {
    return NextResponse.json({ error: 'Metodo e valor obrigatorios' }, { status: 400 })
  }

  const order = await prisma.order.findUnique({ where: { id } })
  if (!order) {
    return NextResponse.json({ error: 'Pedido nao encontrado' }, { status: 404 })
  }

  // Deletar pagamento anterior se existir
  await prisma.payment.deleteMany({ where: { orderId: id } })

  const payment = await prisma.payment.create({
    data: {
      method,
      amount,
      status: 'PAID',
      paidAt: new Date(),
      orderId: id,
    },
  })

  await prisma.order.update({
    where: { id },
    data: {
      status: 'PAID',
      totalAmount: amount,
    },
  })

  return NextResponse.json(payment, { status: 201 })
}
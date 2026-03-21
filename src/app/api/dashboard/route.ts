import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const hoje = new Date()
  hoje.setHours(0, 0, 0, 0)

  const [
    pedidosHoje,
    totalPedidos,
    fotosEnviadas,
    qrEscaneados,
    faturamento,
    pedidosRecentes,
  ] = await Promise.all([
    prisma.order.count({
      where: { createdAt: { gte: hoje } },
    }),
    prisma.order.count(),
    prisma.photo.count(),
    prisma.qrScan.count(),
    prisma.payment.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { customer: true },
    }),
  ])

  return NextResponse.json({
    pedidosHoje,
    totalPedidos,
    fotosEnviadas,
    qrEscaneados,
    faturamento: faturamento._sum.amount ?? 0,
    pedidosRecentes,
  })
}

import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const [pagamentos, totalPedidos, pedidosPagos, pedidosPendentes, fotosEnviadas, porStatus] =
    await Promise.all([
      prisma.payment.findMany({ where: { status: 'PAID' }, include: { order: true } }),
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PAID' } }),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.photo.count(),
      prisma.order.groupBy({ by: ['status'], _count: { id: true } }),
    ])

  const faturamentoTotal = pagamentos.reduce((acc: number, p: any) => acc + Number(p.amount), 0)
  const ticketMedio = pedidosPagos > 0 ? faturamentoTotal / pedidosPagos : 0

  const metodosMap: Record<string, { total: number; count: number }> = {}
  pagamentos.forEach((p: any) => {
    if (!metodosMap[p.method]) metodosMap[p.method] = { total: 0, count: 0 }
    metodosMap[p.method].total += Number(p.amount)
    metodosMap[p.method].count += 1
  })
  const porMetodo = Object.entries(metodosMap).map(([method, v]) => ({ method, ...v }))

  const sete = new Date()
  sete.setDate(sete.getDate() - 7)
  const recentes = pagamentos.filter((p: any) => new Date(p.createdAt) >= sete)
  const diasMap: Record<string, { total: number; pedidos: number }> = {}
  recentes.forEach((p: any) => {
    const dia = new Date(p.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
    if (!diasMap[dia]) diasMap[dia] = { total: 0, pedidos: 0 }
    diasMap[dia].total += Number(p.amount)
    diasMap[dia].pedidos += 1
  })
  const porDia = Object.entries(diasMap).map(([dia, v]) => ({ dia, ...v }))

  return NextResponse.json({
    faturamentoTotal,
    totalPedidos,
    pedidosPagos,
    pedidosPendentes,
    fotosEnviadas,
    ticketMedio,
    porMetodo,
    porDia,
    porStatus: porStatus.map((s: any) => ({ status: s.status, count: s._count.id })),
  })
}

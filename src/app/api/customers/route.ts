import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') ?? ''
  const customers = await prisma.customer.findMany({
    where: q ? {
      OR: [
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q } },
      ],
    } : undefined,
    orderBy: { createdAt: 'desc' },
    take: 20,
  })
  return NextResponse.json(customers)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  if (!body.name) {
    return NextResponse.json({ error: 'Nome obrigatório' }, { status: 400 })
  }
  const customer = await prisma.customer.create({
    data: {
      id: Math.random().toString(36).slice(2),
      name: body.name,
      phone: body.phone ?? null,
      email: body.email ?? null,
      code: Math.random().toString(36).slice(2).toUpperCase(),
    },
  })
  return NextResponse.json(customer, { status: 201 })
}

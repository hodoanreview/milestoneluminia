import { NextResponse } from 'next/server';
import { isAdminUser } from '@/lib/auth/admin';

export const dynamic = 'force-dynamic';

export async function GET() {
  const isAdmin = await isAdminUser();
  return NextResponse.json({ isAdmin });
}

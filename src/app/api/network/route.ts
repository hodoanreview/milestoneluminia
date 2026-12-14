import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const bytesParam = searchParams.get('bytes');

  if (bytesParam) {
    const size = Math.min(Math.max(Number(bytesParam) || 1048576, 65536), 5242880);
    const buffer = new Uint8Array(size);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Cache-Control': 'no-store, no-cache, must-revalidate',
      },
    });
  }

  const forwarded = request.headers.get('x-forwarded-for');
  const realIp = request.headers.get('x-real-ip');
  const ip = forwarded ? forwarded.split(',')[0].trim() : realIp ?? '127.0.0.1';

  return NextResponse.json(
    {
      ip,
      userAgent: request.headers.get('user-agent') ?? '',
      timestamp: Date.now(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}

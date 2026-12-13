import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/admin';
import { importJsonTrackAction } from '@/features/admin/actions';

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const payload = await request.json();
    const count = await importJsonTrackAction(payload);
    revalidatePath('/');
    revalidatePath(`/tracks/${payload?.track?.slug ?? ''}`);
    return NextResponse.json({ ok: true, count });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Import failed' },
      { status: 400 }
    );
  }
}

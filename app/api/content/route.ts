import { NextRequest, NextResponse } from 'next/server';
import { getContent, updateContent } from '@/lib/contentStore';
import { verifyToken } from '@/lib/auth';

export async function GET() {
  try {
    const content = await getContent();
    return NextResponse.json(content);
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch content' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = await verifyToken(token);
  if (!payload) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const newContent = await request.json();
    await updateContent(newContent);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[content] Update failed:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update content' },
      { status: 500 }
    );
  }
}

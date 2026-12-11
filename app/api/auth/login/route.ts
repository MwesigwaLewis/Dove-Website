import { NextRequest, NextResponse } from 'next/server';
import { verifyPassword, createToken } from '@/lib/auth';
import { checkRateLimit, getClientIdentifier } from '@/lib/rateLimit';

export async function POST(request: NextRequest) {
  if (Number(request.headers.get('content-length') || 0) > 2048) {
    return NextResponse.json({ error: 'Request is too large' }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { username, password } = body as Record<string, unknown>;
  if (typeof username !== 'string' || typeof password !== 'string' || username.length > 100 || password.length > 1024) {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }

  let rateLimit;
  try {
    rateLimit = await checkRateLimit('admin-login', getClientIdentifier(request), 5, 15 * 60);
  } catch (error) {
    console.error('[auth/login] Rate limiter unavailable:', error);
    return NextResponse.json({ error: 'Sign-in is temporarily unavailable' }, { status: 503 });
  }

  if (!rateLimit.success) {
    const response = NextResponse.json({ error: 'Too many sign-in attempts. Try again later.' }, { status: 429 });
    response.headers.set('Retry-After', String(Math.max(1, Math.ceil((rateLimit.reset - Date.now()) / 1000))));
    return response;
  }

  try {
    const adminUser = process.env.ADMIN_USERNAME;
    const adminHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminUser || !adminHash || !process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      );
    }

    if (username !== adminUser) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, adminHash);
    if (!valid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = await createToken({ username, role: 'admin' });

    const response = NextResponse.json({ success: true });
    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 8 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('[auth/login] Sign-in failed:', error);
    return NextResponse.json(
      { error: 'Server error' },
      { status: 500 }
    );
  }
}

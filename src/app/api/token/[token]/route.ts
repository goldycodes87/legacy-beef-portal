export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export async function GET(request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const supabase = getSupabaseAdmin();
  const { data: session } = await supabase
    .from('sessions')
    .select('id, access_token_expires_at, status, balance_due, balance_paid, hanging_weight_lbs, purchase_type')
    .eq('access_token', token)
    .single();

  if (!session) {
    return NextResponse.redirect(new URL('/access-expired', request.url));
  }
  if (new Date(session.access_token_expires_at) < new Date()) {
    return NextResponse.redirect(new URL('/access-expired', request.url));
  }

  // A returning-customer sign-in link asks for the account page; order links
  // from reminders and receipts still deep-link to whatever needs doing.
  const requested = request.nextUrl.searchParams.get('to');
  const destination =
    requested === 'account' ? '/account' :
    // Taylor's returning-caller fast pass: signed in, straight to "same as last time".
    requested === 'reorder' ? '/reorder' :
    session.status === 'beef_ready' ? `/session/${session.id}/pickup` :
    (session.status === 'locked' && session.hanging_weight_lbs && !session.balance_paid) ? `/session/${session.id}/balance` :
    session.status === 'locked' ? `/session/${session.id}/review` :
    // Quarters have no cut sheet to build — their link is "view my order".
    session.purchase_type === 'quarter' ? `/session/${session.id}` :
    `/session/${session.id}/cuts`;
  const response = NextResponse.redirect(
    new URL(destination, request.url)
  );
  response.cookies.set('order_access', session.id, {
    httpOnly: true, secure: true, sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 90, path: '/',
  });
  // Signed-in customers also get the fast pass: quiet-launch butcher dates
  // show for them in the funnel (e.g. a reorder during a waitlist head start).
  response.cookies.set('llc_fastpass', '1', {
    secure: true, sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 30, path: '/',
  });
  return response;
}

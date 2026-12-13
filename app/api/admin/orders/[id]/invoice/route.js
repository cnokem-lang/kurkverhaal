import { currentAdmin, can } from '@/lib/auth';
import { invoicePdf } from '@/lib/invoice';

export async function GET(_req, { params }) {
  const admin = await currentAdmin();
  if (!admin || !can(admin.role, 'orders') || admin.role === 'production') return new Response('Forbidden', { status: 403 });
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response('Not found', { status: 404 });
  const result = await invoicePdf(Number(id)).catch(() => null);
  if (!result) return new Response('Not found', { status: 404 });
  const { buffer, number } = result;
  return new Response(buffer, {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="factuur-${number}.pdf"` },
  });
}

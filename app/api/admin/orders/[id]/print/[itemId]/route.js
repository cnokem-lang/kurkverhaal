import { currentAdmin, can } from '@/lib/auth';
import { one } from '@/lib/db';
import { printSvg } from '@/lib/print';

// Print file for the workshop: one SVG per personalised item, at real size in mm.
export async function GET(_req, { params }) {
  const admin = await currentAdmin();
  if (!admin || !can(admin.role, 'orders')) return new Response('Forbidden', { status: 403 });
  const { id, itemId } = await params;
  if (!/^\d+$/.test(id) || !/^\d+$/.test(itemId)) return new Response('Not found', { status: 404 });
  const item = await one(
    `SELECT i.*, o.number FROM order_items i JOIN orders o ON o.id = i.order_id WHERE i.id = $1 AND i.order_id = $2`,
    [Number(itemId), Number(id)]
  );
  if (!item) return new Response('Not found', { status: 404 });
  const variant = item.variant_id ? await one(`SELECT * FROM variants WHERE id = $1`, [item.variant_id]) : null;
  const svg = await printSvg(item, variant);
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Content-Disposition': `attachment; filename="print-${item.number}-${item.id}.svg"`,
    },
  });
}

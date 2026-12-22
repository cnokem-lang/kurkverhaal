'use server';
import { FONT_IDS } from '@/lib/fonts';
import bcrypt from 'bcryptjs';
import { generateSecret, verifySync } from 'otplib';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { one, query } from '@/lib/db';
import { setStatus, refundOrder, addEvent } from '@/lib/orders';
import { setContent, setSetting, getSettings } from '@/lib/site';

const str = (fd, k, max = 500) => String(fd.get(k) ?? '').trim().slice(0, max);
const int = (fd, k) => { const n = parseInt(fd.get(k), 10); return Number.isFinite(n) ? n : null; };
const cents = (fd, k) => { const v = String(fd.get(k) ?? '').replace(',', '.').trim(); if (v === '') return null; const n = Math.round(parseFloat(v) * 100); return Number.isFinite(n) && n >= 0 ? n : null; };
const bool = (fd, k) => fd.get(k) === 'on' || fd.get(k) === 'true';
const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').slice(0, 60);

/* 1. Orders */
export async function updateOrderStatus(formData) {
  const admin = await requireAdmin('orders');
  const id = int(formData, 'id');
  const status = str(formData, 'status', 30);
  // The workshop role may only move orders through production and shipping.
  if (admin.role === 'production' && !['in_production', 'shipped'].includes(status)) throw new Error('Niet toegestaan');
  await setStatus(id, status, admin.id, { trackingCode: str(formData, 'tracking_code', 80) || null, trackingUrl: str(formData, 'tracking_url', 300) || null });
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath('/admin/orders');
}

export async function saveOrderNote(formData) {
  const admin = await requireAdmin('orders');
  const id = int(formData, 'id');
  await query(`UPDATE orders SET internal_note = $2 WHERE id = $1`, [id, str(formData, 'note', 2000)]);
  await addEvent(id, 'Interne notitie bijgewerkt', admin.id);
  revalidatePath(`/admin/orders/${id}`);
}

/* 5. Refunds */
export async function refundAction(formData) {
  const admin = await requireAdmin('orders');
  if (admin.role === 'production') throw new Error('Niet toegestaan');
  const id = int(formData, 'id');
  const amount = cents(formData, 'amount');
  if (!amount) throw new Error('Vul een bedrag in.');
  await refundOrder(id, amount, admin.id);
  revalidatePath(`/admin/orders/${id}`);
}

/* 2. Products and categories */
export async function saveProduct(formData) {
  await requireAdmin('products');
  const id = int(formData, 'id');
  const name = str(formData, 'name', 120);
  const slug = slugify(str(formData, 'slug', 80) || name);
  const images = str(formData, 'images', 4000).split('\n').map((s) => s.trim()).filter((s) => /^https:\/\/|^\/(?!\/)/.test(s));
  const tags = str(formData, 'tags', 400).split(',').map((t) => slugify(t.trim())).filter(Boolean).slice(0, 12);
  const font = FONT_IDS.includes(str(formData, 'preset_font')) ? str(formData, 'preset_font') : 'modern';
  const preset = { text: str(formData, 'preset_text', 60), date: str(formData, 'preset_date', 30), font };
  const vals = [str(formData, 'category_id') ? int(formData, 'category_id') : null, slug, name, str(formData, 'description', 4000),
    bool(formData, 'personalizable'), JSON.stringify(images), bool(formData, 'active'), int(formData, 'sort_order') || 0,
    str(formData, 'subtitle', 80), JSON.stringify(tags), str(formData, 'badge', 30), JSON.stringify(preset)];
  let pid = id;
  if (id) {
    await query(`UPDATE products SET category_id=$1, slug=$2, name=$3, description=$4, personalizable=$5, images=$6, active=$7, sort_order=$8, subtitle=$9, tags=$10, badge=$11, preset=$12 WHERE id=$13`, [...vals, id]);
  } else {
    pid = (await one(`INSERT INTO products (category_id, slug, name, description, personalizable, images, active, sort_order, subtitle, tags, badge, preset) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id`, vals)).id;
  }
  revalidatePath('/admin/products');
  revalidatePath('/', 'layout');
  redirect(`/admin/products/${pid}`);
}

export async function saveVariant(formData) {
  await requireAdmin('products');
  const id = int(formData, 'id');
  const pid = int(formData, 'product_id');
  const price = cents(formData, 'price');
  if (price === null) throw new Error('Vul een prijs in.');
  const vals = [str(formData, 'name', 60), str(formData, 'capacity', 80), str(formData, 'dimensions', 80), price,
    int(formData, 'print_width_mm') || 200, int(formData, 'print_height_mm') || 60, bool(formData, 'active'), int(formData, 'sort_order') || 0];
  if (id) await query(`UPDATE variants SET name=$1, capacity=$2, dimensions=$3, price_cents=$4, print_width_mm=$5, print_height_mm=$6, active=$7, sort_order=$8 WHERE id=$9`, [...vals, id]);
  else await query(`INSERT INTO variants (name, capacity, dimensions, price_cents, print_width_mm, print_height_mm, active, sort_order, product_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, [...vals, pid]);
  revalidatePath(`/admin/products/${pid}`);
  revalidatePath('/', 'layout');
}

export async function saveCategory(formData) {
  await requireAdmin('products');
  const id = int(formData, 'id');
  const name = str(formData, 'name', 80);
  const vals = [slugify(str(formData, 'slug', 80) || name), name, int(formData, 'sort_order') || 0, bool(formData, 'active')];
  if (id) await query(`UPDATE categories SET slug=$1, name=$2, sort_order=$3, active=$4 WHERE id=$5`, [...vals, id]);
  else await query(`INSERT INTO categories (slug, name, sort_order, active) VALUES ($1,$2,$3,$4)`, vals);
  revalidatePath('/admin/products');
}

/* 3. Discount codes */
export async function saveDiscount(formData) {
  await requireAdmin('discounts');
  const id = int(formData, 'id');
  const kind = str(formData, 'kind') === 'fixed' ? 'fixed' : 'percent';
  const value = kind === 'fixed' ? cents(formData, 'value') : int(formData, 'value');
  if (!value || (kind === 'percent' && value > 100)) throw new Error('Ongeldige waarde');
  const vals = [str(formData, 'code', 40).toUpperCase().replace(/[^A-Z0-9-]/g, ''), kind, value, cents(formData, 'min_order') || 0,
    int(formData, 'usage_limit'), bool(formData, 'per_email_once'), str(formData, 'expires_at') || null, str(formData, 'purpose') || 'manual', bool(formData, 'active')];
  try {
    if (id) await query(`UPDATE discount_codes SET code=$1, kind=$2, value=$3, min_order_cents=$4, usage_limit=$5, per_email_once=$6, expires_at=$7, purpose=$8, active=$9 WHERE id=$10`, [...vals, id]);
    else await query(`INSERT INTO discount_codes (code, kind, value, min_order_cents, usage_limit, per_email_once, expires_at, purpose, active) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`, vals);
  } catch (err) {
    if (err.code === '23505') redirect(`/admin/discounts?fout=${encodeURIComponent(vals[0])}`);
    throw err;
  }
  revalidatePath('/admin/discounts');
}

/* 4. Shipping and shop settings */
export async function saveShipping(formData) {
  await requireAdmin('shipping');
  const s = await getSettings();
  const shipping = { ...s.shipping };
  for (const code of ['NL', 'BE']) {
    shipping[code] = { ...shipping[code], enabled: bool(formData, `${code}_enabled`), price_cents: cents(formData, `${code}_price`) || 0 };
  }
  await setSetting('shipping', shipping);
  await setSetting('gift_wrap_cents', cents(formData, 'gift_wrap') || 0);
  await setSetting('second_box', { enabled: bool(formData, 'sb_enabled'), percent: int(formData, 'sb_percent') || 10, hours: int(formData, 'sb_hours') || 48 });
  await setSetting('anniversary', { enabled: bool(formData, 'ann_enabled'), days_before: int(formData, 'ann_days') || 7 });
  await setSetting('popups', {
    welcome: { enabled: bool(formData, 'pw_enabled'), scroll: Math.min(90, Math.max(10, int(formData, 'pw_scroll') || 50)), title: str(formData, 'pw_title', 90), text: str(formData, 'pw_text', 240) },
    quiz: { enabled: bool(formData, 'pq_enabled'), title: str(formData, 'pq_title', 60) },
    helper: { enabled: bool(formData, 'ph_enabled'), seconds: Math.min(120, Math.max(5, int(formData, 'ph_seconds') || 25)) },
  });
  await setSetting('company', {
    name: str(formData, 'c_name', 120), address: str(formData, 'c_address', 300), kvk: str(formData, 'c_kvk', 40),
    vat: str(formData, 'c_vat', 40), email: str(formData, 'c_email', 120), iban: str(formData, 'c_iban', 40),
  });
  revalidatePath('/', 'layout');
}

/* 6. Content: one form per block of the site */
const url = (s) => (/^https:\/\//.test(s) || /^\/(?!\/)/.test(s) ? s : '');
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);

export async function saveContentForm(formData) {
  await requireAdmin('content');
  const key = str(formData, 'key', 40);
  let value;
  switch (key) {
    case 'announcement': value = { text: str(formData, 'text', 200) }; break;
    case 'hero': value = { title: str(formData, 'title', 80), subtitle: str(formData, 'subtitle', 300), button: str(formData, 'button', 40), microcopy: str(formData, 'microcopy', 120) }; break;
    case 'hero_gallery':
      value = [];
      for (let i = 0; i < 9; i++) {
        const label = str(formData, `label_${i}`, 80);
        if (!label && !str(formData, `src_${i}`)) continue;
        value.push({ label, src: url(str(formData, `src_${i}`, 500)), color: /^#[0-9a-f]{6}$/i.test(str(formData, `color_${i}`)) ? str(formData, `color_${i}`) : '#5A3A24' });
      }
      break;
    case 'usps': value = lines(str(formData, 'items', 1000)).slice(0, 4); break;
    case 'gifts': value = lines(str(formData, 'items', 1000)).slice(0, 8); break;
    case 'steps': value = lines(str(formData, 'items', 3000)).map((l) => { const [title, ...rest] = l.split('|'); return { title: title.trim(), text: rest.join('|').trim() }; }); break;
    case 'product_tabs': value = lines(str(formData, 'items', 6000)).map((l) => { const [title, ...rest] = l.split('|'); return { title: title.trim(), body: rest.join('|').trim() }; }).filter((x) => x.title && x.body).slice(0, 8); break;
    case 'faq': value = lines(str(formData, 'items', 8000)).map((l) => { const [q, ...rest] = l.split('|'); return { q: q.trim(), a: rest.join('|').trim() }; }).filter((x) => x.q && x.a); break;
    case 'story': value = { title: str(formData, 'title', 120), teaser: str(formData, 'teaser', 400), image: url(str(formData, 'image', 500)),
      body: String(formData.get('body') || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).slice(0, 12) }; break;
    case 'newsletter': value = { title: str(formData, 'title', 80), text: str(formData, 'text', 300) }; break;
    case 'social': value = Object.fromEntries(['instagram', 'facebook', 'linkedin', 'pinterest', 'tiktok'].map((k) => [k, url(str(formData, k, 300))])); break;
    case 'footer': value = { tagline: str(formData, 'tagline', 200), legal: str(formData, 'legal', 200), partner: str(formData, 'partner', 120) }; break;
    default: throw new Error('Onbekend onderdeel');
  }
  await setContent(key, value);
  revalidatePath('/', 'layout');
  revalidatePath('/admin/content');
}

/* 6b. Reviews */
export async function moderateReview(formData) {
  await requireAdmin('reviews');
  const id = int(formData, 'id');
  const op = str(formData, 'op', 10);
  if (op === 'delete') await query(`DELETE FROM reviews WHERE id = $1`, [id]);
  else await query(`UPDATE reviews SET approved = $2 WHERE id = $1`, [id, op === 'approve']);
  revalidatePath('/admin/reviews');
  revalidatePath('/');
}

export async function addReview(formData) {
  await requireAdmin('reviews');
  const rating = Math.min(5, Math.max(1, int(formData, 'rating') || 5));
  await query(`INSERT INTO reviews (name, rating, body, photo, approved) VALUES ($1,$2,$3,$4,FALSE)`,
    [str(formData, 'name', 80), rating, str(formData, 'body', 2000), str(formData, 'photo', 300) || null]);
  revalidatePath('/admin/reviews');
}

/* 9. Admin users */
export async function saveUser(formData) {
  const me = await requireAdmin('users');
  const id = int(formData, 'id');
  const role = ['owner', 'admin', 'production'].includes(str(formData, 'role')) ? str(formData, 'role') : 'admin';
  const password = String(formData.get('password') || '');
  if (id) {
    if (id === me.id && role !== 'owner') throw new Error('Je kunt je eigen eigenaarsrol niet weghalen.');
    await query(`UPDATE admin_users SET name=$2, role=$3, active=$4 WHERE id=$1`, [id, str(formData, 'name', 80), role, id === me.id ? true : bool(formData, 'active')]);
    if (password) {
      if (password.length < 12) throw new Error('Wachtwoord moet minstens 12 tekens zijn.');
      await query(`UPDATE admin_users SET password_hash=$2 WHERE id=$1`, [id, await bcrypt.hash(password, 12)]);
    }
  } else {
    if (password.length < 12) throw new Error('Wachtwoord moet minstens 12 tekens zijn.');
    await query(`INSERT INTO admin_users (email, name, role, password_hash) VALUES (lower($1),$2,$3,$4)`,
      [str(formData, 'email', 200), str(formData, 'name', 80), role, await bcrypt.hash(password, 12)]);
  }
  revalidatePath('/admin/users');
}

export async function resetUser2fa(formData) {
  await requireAdmin('users');
  await query(`UPDATE admin_users SET totp_enabled = FALSE, totp_secret = NULL WHERE id = $1`, [int(formData, 'id')]);
  revalidatePath('/admin/users');
}

/* Own account: password and two-step verification */
export async function startTotp() {
  const me = await requireAdmin('account');
  await query(`UPDATE admin_users SET totp_secret = $2 WHERE id = $1 AND NOT totp_enabled`, [me.id, generateSecret()]);
  revalidatePath('/admin/account');
}

export async function confirmTotp(formData) {
  const me = await requireAdmin('account');
  const row = await one(`SELECT totp_secret FROM admin_users WHERE id = $1`, [me.id]);
  const token = str(formData, 'code', 10).replace(/\s/g, '');
  if (!row?.totp_secret || !verifySync({ secret: row.totp_secret, token, epochTolerance: 30 })?.valid) {
    redirect('/admin/account?fout=code');
  }
  await query(`UPDATE admin_users SET totp_enabled = TRUE WHERE id = $1`, [me.id]);
  redirect('/admin/account?ok=2fa');
}

export async function changePassword(formData) {
  const me = await requireAdmin('account');
  const row = await one(`SELECT password_hash FROM admin_users WHERE id = $1`, [me.id]);
  const current = String(formData.get('current') || '');
  const next = String(formData.get('next') || '');
  if (!(await bcrypt.compare(current, row.password_hash))) redirect('/admin/account?fout=wachtwoord');
  if (next.length < 12) redirect('/admin/account?fout=kort');
  await query(`UPDATE admin_users SET password_hash = $2 WHERE id = $1`, [me.id, await bcrypt.hash(next, 12)]);
  redirect('/admin/account?ok=wachtwoord');
}

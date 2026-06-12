import { NextResponse } from 'next/server';
import { v4 as uuid } from 'uuid';
import QRCode from 'qrcode';
import { getDb } from '@/lib/mongo';
import { hashPassword, verifyPassword, signToken, getUserFromRequest, requireAdmin } from '@/lib/auth';
import { logAudit, notify } from '@/lib/audit';
import { seedDatabase } from '@/lib/seed';

const json = (data, status = 200) => NextResponse.json(data, { status });
const err = (msg, status = 400) => NextResponse.json({ error: msg }, { status });

async function readJson(req) {
  try { return await req.json(); } catch { return {}; }
}

// ----- Route Handler -----
async function handle(request, { params }) {
  const path = (params?.path || []).join('/');
  const method = request.method;

  try {
    // Health
    if (path === '' || path === 'health') return json({ ok: true, app: 'IITR Cultural Assets API' });

    

    // Seed
    if (path === 'seed' && method === 'POST') {
      const result = await seedDatabase();
      return json(result);
    }

    // ----- AUTH -----
    if (path === 'auth/register' && method === 'POST') {
      const body = await readJson(request);
      const { name, email, password, role } = body;
      if (!name || !email || !password) return err('Missing fields');
      const db = await getDb();
      const exists = await db.collection('users').findOne({ email: email.toLowerCase() });
      if (exists) return err('Email already registered', 409);
      const user = {
        _id: uuid(),
        name,
        email: email.toLowerCase(),
        passwordHash: await hashPassword(password),
        role: role === 'ADMIN' ? 'ADMIN' : 'USER',
        createdAt: new Date(),
      };
      await db.collection('users').insertOne(user);
      const token = signToken({ id: user._id, email: user.email, role: user.role });
      return json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }

    if (path === 'auth/login' && method === 'POST') {
      const { email, password } = await readJson(request);
      if (!email || !password) return err('Missing credentials');
      const db = await getDb();
      const user = await db.collection('users').findOne({ email: email.toLowerCase() });
      if (!user) return err('Invalid credentials', 401);
      const ok = await verifyPassword(password, user.passwordHash);
      if (!ok) return err('Invalid credentials', 401);
      const token = signToken({ id: user._id, email: user.email, role: user.role });
      return json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }

    if (path === 'auth/me' && method === 'GET') {
      const user = await getUserFromRequest(request);
      if (!user) return err('Unauthorized', 401);
      return json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
    }

    // All routes below need auth
    const user = await getUserFromRequest(request);
    if (!user) return err('Unauthorized', 401);
    const db = await getDb();

    // ----- ASSETS -----
    if (path === 'assets' && method === 'GET') {
      const url = new URL(request.url);
      const q = url.searchParams.get('q') || '';
      const cat = url.searchParams.get('category') || '';
      const status = url.searchParams.get('status') || '';
      const filter = {};
      if (q) filter.name = { $regex: q, $options: 'i' };
      if (cat) filter.category = cat;
      if (status) filter.status = status;
      const assets = await db.collection('assets').find(filter).sort({ createdAt: -1 }).toArray();
      return json({ assets });
    }

    if (path === 'assets' && method === 'POST') {
      const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
      const body = await readJson(request);
      const { name, category, description, imageUrl, totalQuantity, condition } = body;
      if (!name || !category || !totalQuantity) return err('Missing fields');
      const asset = {
        _id: uuid(),
        name, category, description: description || '', imageUrl: imageUrl || '',
        totalQuantity: Number(totalQuantity),
        availableQuantity: Number(totalQuantity),
        status: 'AVAILABLE',
        condition: condition || 'EXCELLENT',
        createdAt: new Date(),
      };
      await db.collection('assets').insertOne(asset);
      await logAudit({ userId: user._id, action: 'ASSET_CREATED', entity: 'asset', entityId: asset._id, metadata: { name } });
      return json({ asset });
    }

    // /assets/:id/qr - QR code generation
    if (path.startsWith('assets/') && path.includes('/qr') && method === 'GET') {
      const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
      const segs = path.split('/');
      const id = segs[1];
      const payload = JSON.stringify({ type: 'ASSET', id });
      const dataUrl = await QRCode.toDataURL(payload, { width: 400, margin: 2, color: { dark: '#0A0F1E', light: '#FFFFFF' } });
      return json({ dataUrl, payload });
    }

    // /assets/:id - get/update/delete
    if (path.startsWith('assets/')) {
      const segs = path.split('/');
      const id = segs[1];
      if (segs.length === 2) {
        if (method === 'GET') {
          const asset = await db.collection('assets').findOne({ _id: id });
          if (!asset) return err('Not found', 404);
          const maintenance = await db.collection('maintenanceLogs').find({ assetId: id }).sort({ createdAt: -1 }).toArray();
          return json({ asset, maintenance });
        }
        if (method === 'PUT') {
          const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
          const body = await readJson(request);
          const update = {};
          ['name', 'category', 'description', 'imageUrl', 'condition', 'status'].forEach((k) => { if (body[k] !== undefined) update[k] = body[k]; });
          if (body.totalQuantity !== undefined) {
            const cur = await db.collection('assets').findOne({ _id: id });
            const used = cur.totalQuantity - cur.availableQuantity;
            update.totalQuantity = Number(body.totalQuantity);
            update.availableQuantity = Math.max(0, Number(body.totalQuantity) - used);
          }
          await db.collection('assets').updateOne({ _id: id }, { $set: update });
          await logAudit({ userId: user._id, action: 'ASSET_UPDATED', entity: 'asset', entityId: id, metadata: update });
          const asset = await db.collection('assets').findOne({ _id: id });
          return json({ asset });
        }
        if (method === 'DELETE') {
          const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
          await db.collection('assets').deleteOne({ _id: id });
          await logAudit({ userId: user._id, action: 'ASSET_DELETED', entity: 'asset', entityId: id });
          return json({ ok: true });
        }
      }
    }

    // ----- BOOKINGS -----
    if (path === 'bookings' && method === 'GET') {
      const url = new URL(request.url);
      const status = url.searchParams.get('status');
      const filter = user.role === 'ADMIN' ? {} : { userId: user._id };
      if (status) filter.status = status;
      const list = await db.collection('bookings').find(filter).sort({ createdAt: -1 }).toArray();
      // Enrich
      const assetIds = [...new Set(list.map((b) => b.assetId))];
      const userIds = [...new Set(list.map((b) => b.userId))];
      const assets = await db.collection('assets').find({ _id: { $in: assetIds } }).toArray();
      const users = await db.collection('users').find({ _id: { $in: userIds } }, { projection: { passwordHash: 0 } }).toArray();
      const aMap = Object.fromEntries(assets.map((a) => [a._id, a]));
      const uMap = Object.fromEntries(users.map((u) => [u._id, u]));
      const enriched = list.map((b) => ({ ...b, asset: aMap[b.assetId], user: uMap[b.userId] }));

      // Mark overdue on-read
      const now = new Date();
      for (const b of enriched) {
        if (b.status === 'ISSUED' && b.endDate && new Date(b.endDate) < now) {
          await db.collection('bookings').updateOne({ _id: b._id }, { $set: { status: 'OVERDUE' } });
          b.status = 'OVERDUE';
        }
      }
      return json({ bookings: enriched });
    }

    if (path === 'bookings' && method === 'POST') {
      const body = await readJson(request);
      const { assetId, quantity, purpose, startDate, endDate } = body;
      if (!assetId || !quantity || !purpose || !startDate || !endDate) return err('Missing fields');
      const asset = await db.collection('assets').findOne({ _id: assetId });
      if (!asset) return err('Asset not found', 404);
      if (Number(quantity) > asset.availableQuantity) return err(`Only ${asset.availableQuantity} available`, 400);
      const booking = {
        _id: uuid(),
        userId: user._id,
        assetId,
        quantity: Number(quantity),
        purpose,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        returnDate: null,
        status: 'PENDING',
        adminNote: null,
        createdAt: new Date(),
      };
      await db.collection('bookings').insertOne(booking);
      await logAudit({ userId: user._id, action: 'BOOKING_CREATED', entity: 'booking', entityId: booking._id, metadata: { assetId, quantity } });
      // Notify all admins
      const admins = await db.collection('users').find({ role: 'ADMIN' }).toArray();
      for (const a of admins) {
        await notify(a._id, 'New Booking Request', `${user.name} requested ${quantity} × ${asset.name}`, 'APPROVAL');
      }
      return json({ booking });
    }

    if (path.startsWith('bookings/')) {
      const segs = path.split('/');
      const id = segs[1];
      const action = segs[2];

      const booking = await db.collection('bookings').findOne({ _id: id });
      if (!booking) return err('Booking not found', 404);
      const asset = await db.collection('assets').findOne({ _id: booking.assetId });

      if (!action && method === 'GET') {
        const bUser = await db.collection('users').findOne({ _id: booking.userId }, { projection: { passwordHash: 0 } });
        return json({ booking: { ...booking, asset, user: bUser } });
      }

      if (method === 'PUT' && ['approve', 'reject', 'issue', 'return'].includes(action)) {
        const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
        const { adminNote } = await readJson(request);

        if (action === 'approve') {
          if (booking.status !== 'PENDING') return err('Only PENDING can be approved');
          if (booking.quantity > asset.availableQuantity) return err('Insufficient inventory');
          await db.collection('bookings').updateOne({ _id: id }, { $set: { status: 'APPROVED', adminNote: adminNote || null } });
          await db.collection('assets').updateOne({ _id: asset._id }, { $inc: { availableQuantity: -booking.quantity } });
          await logAudit({ userId: user._id, action: 'BOOKING_APPROVED', entity: 'booking', entityId: id });
          await notify(booking.userId, 'Booking Approved', `Your booking for ${asset.name} has been approved.`, 'APPROVAL');
        } else if (action === 'reject') {
          if (booking.status !== 'PENDING') return err('Only PENDING can be rejected');
          await db.collection('bookings').updateOne({ _id: id }, { $set: { status: 'REJECTED', adminNote: adminNote || null } });
          await logAudit({ userId: user._id, action: 'BOOKING_REJECTED', entity: 'booking', entityId: id, metadata: { adminNote } });
          await notify(booking.userId, 'Booking Rejected', `Your booking for ${asset.name} was rejected. ${adminNote || ''}`, 'REJECTION');
        } else if (action === 'issue') {
          if (!['APPROVED'].includes(booking.status)) return err('Only APPROVED can be issued');
          await db.collection('bookings').updateOne({ _id: id }, { $set: { status: 'ISSUED', issuedAt: new Date() } });
          await logAudit({ userId: user._id, action: 'ASSET_ISSUED', entity: 'booking', entityId: id });
          await notify(booking.userId, 'Asset Issued', `${asset.name} has been issued to you.`, 'INFO');
        } else if (action === 'return') {
          if (!['ISSUED', 'OVERDUE'].includes(booking.status)) return err('Only ISSUED/OVERDUE can be returned');
          await db.collection('bookings').updateOne({ _id: id }, { $set: { status: 'RETURNED', returnDate: new Date() } });
          await db.collection('assets').updateOne({ _id: asset._id }, { $inc: { availableQuantity: booking.quantity } });
          await logAudit({ userId: user._id, action: 'ASSET_RETURNED', entity: 'booking', entityId: id });
          await notify(booking.userId, 'Return Confirmed', `${asset.name} return recorded. Thanks!`, 'INFO');
        }
        const updated = await db.collection('bookings').findOne({ _id: id });
        return json({ booking: updated });
      }
    }

    // ----- NOTIFICATIONS -----
    if (path === 'notifications' && method === 'GET') {
      const list = await db.collection('notifications').find({ userId: user._id }).sort({ createdAt: -1 }).limit(50).toArray();
      const unread = await db.collection('notifications').countDocuments({ userId: user._id, read: false });
      return json({ notifications: list, unread });
    }

    if (path === 'notifications/read-all' && method === 'PUT') {
      await db.collection('notifications').updateMany({ userId: user._id, read: false }, { $set: { read: true } });
      return json({ ok: true });
    }

    if (path.startsWith('notifications/') && path.endsWith('/read') && method === 'PUT') {
      const id = path.split('/')[1];
      await db.collection('notifications').updateOne({ _id: id, userId: user._id }, { $set: { read: true } });
      return json({ ok: true });
    }

    // ----- ANALYTICS -----
    if (path === 'analytics' && method === 'GET') {
      const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
      const totalAssets = await db.collection('assets').countDocuments();
      const activeBookings = await db.collection('bookings').countDocuments({ status: { $in: ['APPROVED', 'ISSUED'] } });
      const overdueCount = await db.collection('bookings').countDocuments({ status: 'OVERDUE' });
      const maintenanceAssets = await db.collection('assets').countDocuments({ status: 'MAINTENANCE' });

      // Status pie
      const statusAgg = await db.collection('bookings').aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]).toArray();

      // Top assets
      const topAssetsAgg = await db.collection('bookings').aggregate([
        { $group: { _id: '$assetId', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]).toArray();
      const topIds = topAssetsAgg.map((a) => a._id);
      const topAssetDocs = await db.collection('assets').find({ _id: { $in: topIds } }).toArray();
      const topAssetMap = Object.fromEntries(topAssetDocs.map((a) => [a._id, a]));
      const topAssets = topAssetsAgg.map((a) => ({ name: topAssetMap[a._id]?.name || 'Unknown', count: a.count }));

      // Category utilization
      const categoryAgg = await db.collection('bookings').aggregate([
        { $lookup: { from: 'assets', localField: 'assetId', foreignField: '_id', as: 'asset' } },
        { $unwind: '$asset' },
        { $group: { _id: '$asset.category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]).toArray();

      // Monthly trends (last 12 months)
      const monthAgg = await db.collection('bookings').aggregate([
        {
          $group: {
            _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.y': 1, '_id.m': 1 } },
      ]).toArray();
      const months = monthAgg.map((m) => ({ label: `${m._id.y}-${String(m._id.m).padStart(2, '0')}`, count: m.count }));

      // Overdue table
      const overdueList = await db.collection('bookings').find({ status: 'OVERDUE' }).toArray();
      const oAssets = await db.collection('assets').find({ _id: { $in: overdueList.map((b) => b.assetId) } }).toArray();
      const oUsers = await db.collection('users').find({ _id: { $in: overdueList.map((b) => b.userId) } }, { projection: { passwordHash: 0 } }).toArray();
      const oAMap = Object.fromEntries(oAssets.map((a) => [a._id, a]));
      const oUMap = Object.fromEntries(oUsers.map((u) => [u._id, u]));
      const overdueRows = overdueList.map((b) => ({
        ...b,
        asset: oAMap[b.assetId],
        user: oUMap[b.userId],
        daysOverdue: Math.max(1, Math.floor((Date.now() - new Date(b.endDate).getTime()) / 86400000)),
      }));

      // Inventory
      const inventory = await db.collection('assets').find().sort({ name: 1 }).toArray();

      return json({
        summary: { totalAssets, activeBookings, overdueCount, maintenanceAssets },
        statusDistribution: statusAgg.map((s) => ({ status: s._id, count: s.count })),
        topAssets,
        categoryUtilization: categoryAgg.map((c) => ({ category: c._id, count: c.count })),
        monthlyTrends: months,
        overdueRows,
        inventory,
      });
    }

    // ----- AUDIT -----
    if (path === 'audit' && method === 'GET') {
      const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
      const url = new URL(request.url);
      const action = url.searchParams.get('action');
      const page = parseInt(url.searchParams.get('page') || '1', 10);
      const limit = 20;
      const filter = {};
      if (action) filter.action = action;
      const total = await db.collection('auditLogs').countDocuments(filter);
      const logs = await db.collection('auditLogs').find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray();
      const userIds = [...new Set(logs.map((l) => l.userId).filter(Boolean))];
      const users = await db.collection('users').find({ _id: { $in: userIds } }, { projection: { passwordHash: 0 } }).toArray();
      const uMap = Object.fromEntries(users.map((u) => [u._id, u]));
      return json({ logs: logs.map((l) => ({ ...l, user: uMap[l.userId] })), total, page, pages: Math.ceil(total / limit) });
    }

    // ----- MAINTENANCE -----
    if (path === 'maintenance' && method === 'GET') {
      const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
      const logs = await db.collection('maintenanceLogs').find().sort({ createdAt: -1 }).toArray();
      const aIds = [...new Set(logs.map((l) => l.assetId))];
      const assets = await db.collection('assets').find({ _id: { $in: aIds } }).toArray();
      const aMap = Object.fromEntries(assets.map((a) => [a._id, a]));
      return json({ logs: logs.map((l) => ({ ...l, asset: aMap[l.assetId] })) });
    }

    if (path === 'maintenance' && method === 'POST') {
      const fail = requireAdmin(user); if (fail) return err(fail.error, fail.status);
      const { assetId, description, damageLevel, newCondition, newStatus } = await readJson(request);
      if (!assetId || !description) return err('Missing fields');
      const log = {
        _id: uuid(),
        assetId,
        description,
        reportedBy: user._id,
        damageLevel: damageLevel || 'MINOR',
        resolvedAt: null,
        createdAt: new Date(),
      };
      await db.collection('maintenanceLogs').insertOne(log);
      const update = {};
      if (newCondition) update.condition = newCondition;
      if (newStatus) update.status = newStatus;
      if (Object.keys(update).length) await db.collection('assets').updateOne({ _id: assetId }, { $set: update });
      await logAudit({ userId: user._id, action: 'MAINTENANCE_LOGGED', entity: 'asset', entityId: assetId, metadata: { damageLevel } });
      return json({ log });
    }

    return err('Route not found', 404);
  } catch (e) {
    console.error('API error:', e);
    return err(e.message || 'Internal error', 500);
  }
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const DELETE = handle;
export const PATCH = handle;

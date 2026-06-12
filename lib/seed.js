import { getDb } from './mongo';
import { hashPassword } from './auth';
import { v4 as uuid } from 'uuid';

const CATEGORIES = ['Camera', 'Lighting', 'Audio', 'Costume', 'Prop', 'Stage', 'Instrument', 'Misc'];

const ASSETS = [
  { name: 'Canon EOS R5 DSLR', category: 'Camera', desc: 'Full-frame 45MP mirrorless camera with 8K video', img: 'https://images.unsplash.com/photo-1612548403247-aa2873e9422d?w=600&q=80', qty: 4, cond: 'EXCELLENT' },
  { name: 'Sony A7 III Body', category: 'Camera', desc: '24MP full-frame mirrorless. Great for low-light event coverage', img: 'https://images.unsplash.com/photo-1589872307379-0ffdf9829123?w=600&q=80', qty: 3, cond: 'GOOD' },
  { name: 'GoPro Hero 11', category: 'Camera', desc: 'Action camera for behind-the-scenes capture', img: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=600&q=80', qty: 5, cond: 'EXCELLENT' },
  { name: 'LED Par Light (RGBAW)', category: 'Lighting', desc: 'Stage par-can with 7-color mixing, DMX controlled', img: 'https://images.unsplash.com/photo-1600779547877-be592ef5aad3?w=600&q=80', qty: 20, cond: 'GOOD' },
  { name: 'Moving Head Beam 230W', category: 'Lighting', desc: 'Professional moving head beam for concerts', img: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&q=80', qty: 8, cond: 'EXCELLENT' },
  { name: 'Fog Machine 1500W', category: 'Lighting', desc: 'High-output fog machine with DMX support', img: 'https://images.unsplash.com/photo-1571266028243-7d8a1b58d8c7?w=600&q=80', qty: 4, cond: 'FAIR' },
  { name: 'JBL EON615 PA Speaker', category: 'Audio', desc: '15-inch powered loudspeaker, 1000W peak', img: 'https://images.unsplash.com/photo-1610900603480-c0a85ac8e315?w=600&q=80', qty: 6, cond: 'GOOD' },
  { name: 'Shure SM58 Vocal Mic', category: 'Audio', desc: 'Industry-standard dynamic vocal microphone', img: 'https://images.unsplash.com/photo-1545167622-3a6ac756afa4?w=600&q=80', qty: 15, cond: 'EXCELLENT' },
  { name: 'Yamaha MG16XU Mixer', category: 'Audio', desc: '16-channel analog mixer with USB and FX', img: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=600&q=80', qty: 2, cond: 'GOOD' },
  { name: 'Sennheiser Wireless Lapel Mic', category: 'Audio', desc: 'EW 112P G4 wireless lavalier system', img: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&q=80', qty: 8, cond: 'GOOD' },
  { name: 'Classical Indian Dancer Costume Set', category: 'Costume', desc: 'Bharatanatyam costume with jewelry, multiple sizes', img: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80', qty: 12, cond: 'GOOD' },
  { name: 'Theatre Suit (Period Drama)', category: 'Costume', desc: 'Victorian era period drama suit, dry-cleaned', img: 'https://images.unsplash.com/photo-1593030103066-0093718efeb9?w=600&q=80', qty: 6, cond: 'FAIR' },
  { name: 'Vintage Telephone Prop', category: 'Prop', desc: 'Rotary dial phone, fully functional aesthetic', img: 'https://images.unsplash.com/photo-1546636889-ba9fdd63583e?w=600&q=80', qty: 3, cond: 'EXCELLENT' },
  { name: 'Stage Curtain (Black, 6x4m)', category: 'Stage', desc: 'Heavy velvet stage curtain with rigging', img: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&q=80', qty: 2, cond: 'GOOD' },
  { name: 'Portable Stage Riser Set', category: 'Stage', desc: 'Modular 4x4 ft stage risers, height adjustable', img: 'https://images.unsplash.com/photo-1574871786514-46e2cbc94f97?w=600&q=80', qty: 10, cond: 'EXCELLENT' },
  { name: 'Roland TD-17 Electronic Drums', category: 'Instrument', desc: 'Electronic drum kit, ideal for indoor performances', img: 'https://images.unsplash.com/photo-1543443258-92b04ad5ec4b?w=600&q=80', qty: 1, cond: 'EXCELLENT' },
  { name: 'Yamaha Acoustic Guitar', category: 'Instrument', desc: 'F310 Dreadnought acoustic guitar', img: 'https://images.unsplash.com/photo-1525201548942-d8732f6617a0?w=600&q=80', qty: 4, cond: 'GOOD' },
  { name: 'Tabla Set (Concert Grade)', category: 'Instrument', desc: 'Hand-tuned tabla pair with bag and hammer', img: 'https://images.unsplash.com/photo-1605020420620-20c943cc4669?w=600&q=80', qty: 3, cond: 'GOOD' },
];

export async function seedDatabase() {
  const db = await getDb();
  const existing = await db.collection('users').countDocuments();
  if (existing > 0) return { skipped: true, reason: 'already seeded' };

  // Users
  const adminPwd = await hashPassword('admin123');
  const userPwd = await hashPassword('user123');

  const admins = [
    { _id: uuid(), name: 'Pranav Mehta (Cultural Secretary)', email: 'admin@iitr.ac.in', passwordHash: adminPwd, role: 'ADMIN', createdAt: new Date() },
    { _id: uuid(), name: 'Riya Sharma (Asset Lead)', email: 'riya.admin@iitr.ac.in', passwordHash: adminPwd, role: 'ADMIN', createdAt: new Date() },
  ];
  const users = [
    { _id: uuid(), name: 'Arjun Verma', email: 'arjun@iitr.ac.in', passwordHash: userPwd, role: 'USER', createdAt: new Date() },
    { _id: uuid(), name: 'Sneha Kapoor', email: 'sneha@iitr.ac.in', passwordHash: userPwd, role: 'USER', createdAt: new Date() },
    { _id: uuid(), name: 'Kabir Joshi', email: 'kabir@iitr.ac.in', passwordHash: userPwd, role: 'USER', createdAt: new Date() },
    { _id: uuid(), name: 'Aditi Rao', email: 'aditi@iitr.ac.in', passwordHash: userPwd, role: 'USER', createdAt: new Date() },
    { _id: uuid(), name: 'Vihaan Patel', email: 'vihaan@iitr.ac.in', passwordHash: userPwd, role: 'USER', createdAt: new Date() },
  ];
  await db.collection('users').insertMany([...admins, ...users]);

  // Assets
  const assetDocs = ASSETS.map((a) => ({
    _id: uuid(),
    name: a.name,
    category: a.category,
    description: a.desc,
    imageUrl: a.img,
    totalQuantity: a.qty,
    availableQuantity: a.qty,
    status: 'AVAILABLE',
    condition: a.cond,
    createdAt: new Date(),
  }));
  await db.collection('assets').insertMany(assetDocs);

  // Sample bookings
  const statuses = ['PENDING', 'APPROVED', 'ISSUED', 'RETURNED', 'REJECTED', 'OVERDUE'];
  const now = Date.now();
  const bookings = [];
  for (let i = 0; i < 24; i++) {
    const u = users[i % users.length];
    const a = assetDocs[i % assetDocs.length];
    const status = statuses[i % statuses.length];
    const start = new Date(now + (i - 12) * 86400000);
    const end = new Date(start.getTime() + (2 + (i % 5)) * 86400000);
    bookings.push({
      _id: uuid(),
      userId: u._id,
      assetId: a._id,
      quantity: 1 + (i % 3),
      purpose: ['Thomso Fest 2025', 'Cognizance Tech Fest', 'Jashn Cultural Night', 'Drama Club Production', 'Music Society Concert', 'Photography Club Shoot'][i % 6],
      startDate: start,
      endDate: end,
      returnDate: status === 'RETURNED' ? new Date(end.getTime() - 3600000) : null,
      status,
      adminNote: status === 'REJECTED' ? 'Conflict with another approved booking' : null,
      createdAt: new Date(now - (24 - i) * 3600000),
    });
  }
  await db.collection('bookings').insertMany(bookings);

  // Sync available quantities for ISSUED/APPROVED
  for (const a of assetDocs) {
    const active = bookings.filter((b) => b.assetId === a._id && ['APPROVED', 'ISSUED', 'OVERDUE'].includes(b.status));
    const used = active.reduce((s, b) => s + b.quantity, 0);
    await db.collection('assets').updateOne({ _id: a._id }, { $set: { availableQuantity: Math.max(0, a.totalQuantity - used) } });
  }

  // Sample notifications
  const notifs = users.slice(0, 3).map((u, i) => ({
    _id: uuid(),
    userId: u._id,
    title: ['Booking Approved', 'Return Reminder', 'New Asset Available'][i],
    message: ['Your request for Canon R5 has been approved.', 'Your booking for SM58 mic is due tomorrow.', 'Tabla set added to inventory.'][i],
    type: ['APPROVAL', 'DUE_REMINDER', 'INFO'][i],
    read: false,
    createdAt: new Date(now - i * 3600000),
  }));
  await db.collection('notifications').insertMany(notifs);

  // Sample maintenance log
  await db.collection('maintenanceLogs').insertOne({
    _id: uuid(),
    assetId: assetDocs[5]._id,
    description: 'Fog machine had reduced output; cleaned heater. Working at 80% capacity.',
    reportedBy: admins[0]._id,
    damageLevel: 'MINOR',
    resolvedAt: new Date(),
    createdAt: new Date(now - 3 * 86400000),
  });

  return { seeded: true, admins: admins.length, users: users.length, assets: assetDocs.length, bookings: bookings.length };
}

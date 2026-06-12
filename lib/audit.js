import { getDb } from './mongo';
import { v4 as uuid } from 'uuid';

export async function logAudit({ userId, action, entity, entityId, metadata = {} }) {
  const db = await getDb();
  await db.collection('auditLogs').insertOne({
    _id: uuid(),
    userId,
    action,
    entity,
    entityId,
    metadata,
    createdAt: new Date(),
  });
}

export async function notify(userId, title, message, type = 'INFO') {
  const db = await getDb();
  await db.collection('notifications').insertOne({
    _id: uuid(),
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date(),
  });
}

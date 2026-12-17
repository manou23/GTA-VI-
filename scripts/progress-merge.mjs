export function resolveProgress(localRecord, remoteRecord) {
  if (!localRecord && !remoteRecord) return null;
  if (!remoteRecord) return { completed: Boolean(localRecord.completed), updatedAt: localRecord.updatedAt || null, source: "local" };
  if (!localRecord) return { completed: Boolean(remoteRecord.completed), updatedAt: remoteRecord.updated_at || null, source: "remote" };
  const localTime = Date.parse(localRecord.updatedAt || "") || 0;
  const remoteTime = Date.parse(remoteRecord.updated_at || "") || 0;
  if (localTime > remoteTime) {
    return { completed: Boolean(localRecord.completed), updatedAt: localRecord.updatedAt, source: "local" };
  }
  return { completed: Boolean(remoteRecord.completed), updatedAt: remoteRecord.updated_at || null, source: "remote" };
}

export function familyStore(blobs) {
  return {
    async list(house) {
      return await blobs.get(house, { type: 'json' }) ?? [];
    },
    async write(house, row) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const previous = await blobs.getWithMetadata(house, { type: 'json' });
        const items = previous?.data ?? [];
        const index = items.findIndex(item => item.kind === row.kind && item.id === row.id);
        if ((items[index]?.version ?? 0) !== row.version) return false;
        const updated = { ...row, version: row.version + 1 };
        if (index === -1) items.push(updated);
        else items[index] = updated;
        const condition = previous ? { onlyIfMatch: previous.etag } : { onlyIfNew: true };
        const result = await blobs.setJSON(house, items, condition);
        if (result.modified) return true;
      }
      return false;
    }
  };
}

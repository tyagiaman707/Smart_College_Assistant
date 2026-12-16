export const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };

export const str = (v) => (typeof v === 'string' ? v.trim() : '');

export async function findOr404(Model, id, label) {
  const item = /^[a-f0-9]{24}$/i.test(id) ? await Model.findById(id) : null;
  return item ?? fail(404, `${label} not found.`);
}

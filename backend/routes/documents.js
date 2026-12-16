import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { extractText, getDocumentProxy } from 'unpdf';
import { Doc, Chunk } from '../models.js';
import { fail, str, findOr404 } from '../utils.js';

const router = Router();
const UPLOAD_DIR = path.resolve(import.meta.dirname, '../uploads');
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });
const find = (id) => findOr404(Doc, id, 'Document');
const filePath = (doc) => path.join(UPLOAD_DIR, doc.storedFileName);

// Split text into ~800 character pieces without cutting words
function splitIntoChunks(text, size = 800) {
  const clean = text.replace(/\s+/g, ' ').trim(), parts = [];
  for (let start = 0; start < clean.length; ) {
    let end = Math.min(start + size, clean.length);
    const space = clean.lastIndexOf(' ', end);
    if (end < clean.length && space > start) end = space;
    parts.push(clean.slice(start, end).trim());
    start = end;
  }
  return parts;
}

router.post('/', upload.single('file'), async (req, res) => {
  const file = req.file, title = str(req.body?.title);
  if (!file?.size || !file.originalname.toLowerCase().endsWith('.pdf')) fail(400, 'Please upload a valid PDF file.');
  if (!title) fail(400, 'Title is required.');

  let text;
  try {
    const pdf = await getDocumentProxy(new Uint8Array(file.buffer));
    ({ text } = await extractText(pdf, { mergePages: true }));
  } catch {
    fail(400, 'Could not read this PDF file.');
  }
  const parts = splitIntoChunks(text);
  if (!parts.length) fail(400, 'No readable text found in this PDF (scanned PDFs are not supported).');

  const storedFileName = `${randomUUID()}.pdf`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, storedFileName), file.buffer);

  const doc = await Doc.create({ title, description: str(req.body.description), category: str(req.body.category),
    storedFileName, originalFileName: file.originalname, chunkCount: parts.length });
  await Chunk.insertMany(parts.map((part) => ({ documentId: doc.id, documentTitle: title, text: part })));
  res.json(doc);
});

router.get('/', async (req, res) => {
  const search = str(req.query.search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(search, 'i');
  res.json(await Doc.find(search ? { $or: [{ title: match }, { category: match }] } : {}));
});

router.get('/:id', async (req, res) => res.json(await find(req.params.id)));

router.put('/:id', async (req, res) => {
  const doc = await find(req.params.id);
  const title = str(req.body?.title);
  if (!title) fail(400, 'Title is required.');
  doc.set({ title, description: str(req.body.description), category: str(req.body.category) });
  await doc.save();
  await Chunk.updateMany({ documentId: doc.id }, { documentTitle: title });
  res.json(doc);
});

router.delete('/:id', async (req, res) => {
  const doc = await find(req.params.id);
  await Chunk.deleteMany({ documentId: doc.id });
  await doc.deleteOne();
  await fs.rm(filePath(doc), { force: true });
  res.end();
});

router.get('/:id/file', async (req, res) => {
  const doc = await find(req.params.id);
  if (!existsSync(filePath(doc))) fail(404, 'PDF file is missing on the server.');
  res.type('pdf').sendFile(filePath(doc));
});

export default router;

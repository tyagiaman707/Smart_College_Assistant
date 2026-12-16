import mongoose from 'mongoose';

// Send "id" instead of "_id" to the React app
mongoose.set('toJSON', { virtuals: true, versionKey: false, transform: (_, r) => { delete r._id; delete r.password; return r; } });

const model = (name, fields, collection) => mongoose.model(name, new mongoose.Schema(fields, { collection }));

export const User = model('User', { fullName: String, username: { type: String, unique: true }, password: String, role: String }, 'users');
export const Category = model('Category', { name: String, description: String }, 'categories');
export const Doc = model('Doc', { title: String, description: String, category: String, storedFileName: String,
  originalFileName: String, chunkCount: Number, uploadedAt: { type: Date, default: Date.now } }, 'documents');
export const Chunk = model('Chunk', { documentId: String, documentTitle: String, text: String }, 'chunks');

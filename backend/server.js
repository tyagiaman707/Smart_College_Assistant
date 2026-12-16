import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User, Category } from './models.js';
import auth from './routes/auth.js';
import categories from './routes/categories.js';
import documents from './routes/documents.js';
import chat from './routes/chat.js';

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/auth', auth);
app.use('/api/categories', categories);
app.use('/api/documents', documents);
app.use('/api/chat', chat);

// One place to turn errors into { message }
app.use((err, req, res, next) => {
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on the server.' : err.message });
});

// Demo users and categories on first run
async function seed() {
  if (!(await User.countDocuments())) {
    for (const [username, password, role] of [['admin', 'admin123', 'ADMIN'], ['student', 'student123', 'STUDENT']])
      await User.create({ username, password: await bcrypt.hash(password, 10), role });
  }
  if (!(await Category.countDocuments()))
    await Category.insertMany(['Attendance', 'Examination', 'Policies']
      .map((name) => ({ name, description: `${name} related documents` })));
}

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/smart_college');
await seed();
const port = process.env.PORT || 8080;
app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));

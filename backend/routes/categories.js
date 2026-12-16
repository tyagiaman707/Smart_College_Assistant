import { Router } from 'express';
import { Category } from '../models.js';
import { fail, str, findOr404 } from '../utils.js';

const router = Router();
const data = (body) => {
  const name = str(body?.name);
  if (!name) fail(400, 'Category name is required.');
  return { name, description: str(body.description) };
};
const find = (id) => findOr404(Category, id, 'Category');

router.get('/', async (req, res) => res.json(await Category.find()));
router.get('/:id', async (req, res) => res.json(await find(req.params.id)));
router.post('/', async (req, res) => res.json(await Category.create(data(req.body))));
router.put('/:id', async (req, res) => {
  const category = await find(req.params.id);
  res.json(await category.set(data(req.body)).save());
});
router.delete('/:id', async (req, res) => {
  await (await find(req.params.id)).deleteOne();
  res.end();
});

export default router;

import { Router } from 'express';
import { Chunk } from '../models.js';
import { fail, str } from '../utils.js';

const router = Router();
const NOT_FOUND = 'Sorry, I could not find relevant information in the uploaded college documents.';
const STOP_WORDS = new Set(('the and for are was what which who how does can will with this that from have has ' +
  'about tell please there their').split(' '));

router.post('/', async (req, res) => {
  const question = str(req.body?.question);
  if (!question) fail(400, 'Question cannot be empty.');

  // 1. Retrieve: keyword matching, keep the top 3 chunks
  const keywords = [...new Set(question.toLowerCase().split(/[^a-z0-9]+/))]
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
  const top = (await Chunk.find().lean())
    .map((chunk) => ({ chunk, score: keywords.filter((k) => chunk.text.toLowerCase().includes(k)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.chunk);

  // 2. Nothing relevant: do not call the AI
  if (!top.length) return res.json({ answer: NOT_FOUND, sources: [] });
  if (!process.env.OPENAI_API_KEY)
    fail(503, 'OpenAI API key is not configured. Set the OPENAI_API_KEY environment variable.');

  // 3. Generate: send context + question to OpenAI
  let answer;
  try {
    const reply = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.2,
        messages: [
          { role: 'system', content: 'You are a college information assistant. Answer ONLY using the context given. ' +
              `If the context does not contain the answer, reply exactly: ${NOT_FOUND}` },
          { role: 'user', content: `Context:\n${top.map((c) => c.text).join('\n---\n')}\n\nQuestion: ${question}` },
        ],
      }),
    });
    answer = (await reply.json()).choices[0].message.content;
  } catch {
    fail(503, 'The AI service is unavailable right now. Please try again later.');
  }
  res.json({ answer, sources: [...new Set(top.map((c) => c.documentTitle))] });
});

export default router;

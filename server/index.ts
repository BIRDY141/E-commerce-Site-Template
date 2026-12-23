import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import app from './app.js';
import { isSupabaseEnabled, LOCAL_UPLOADS_DIR } from './storeRepo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT) || 4000;

fs.mkdirSync(LOCAL_UPLOADS_DIR, { recursive: true });
app.use('/uploads', express.static(LOCAL_UPLOADS_DIR));

if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      next();
      return;
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  const mode = isSupabaseEnabled() ? 'Supabase Postgres + Storage' : 'Local JSON + Uploads';
  console.log(`Hawaa server listening on http://localhost:${PORT} [${mode}]`);
});

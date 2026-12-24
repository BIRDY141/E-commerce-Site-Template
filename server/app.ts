import express from 'express';
import cors from 'cors';
import multer from 'multer';
import crypto from 'crypto';
import type { Category, Order, OrderStatus, Product, StoreSettings } from '../src/types';
import { storeRepo } from './storeRepo.js';

const TOKEN_SECRET = process.env.SESSION_SECRET || 'hawaa-store-hmac-key-2026';

function makeAdminToken(pin: string): string {
  return crypto.createHmac('sha256', TOKEN_SECRET).update(pin).digest('hex');
}

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 0, resetAt: now + 15 * 60 * 1000 });
    return true;
  }
  return entry.count < 8;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    entry.count += 1;
  }
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are supported'));
    }
  },
});

export const app = express();
app.use(cors());
app.use(express.json({ limit: '4mb' }));

async function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction,
) {
  try {
    const settings = await storeRepo.getSettings();
    const token = req.header('x-admin-token');
    const activePin = settings.adminPin || process.env.ADMIN_PIN || '1234';
    if (!token || token !== makeAdminToken(activePin)) {
      res.status(401).json({ error: 'Session expired. Please sign in again.' });
      return;
    }
    next();
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Server error' });
  }
}

app.get('/api/store', async (_req, res) => {
  try {
    const data = await storeRepo.getPublicStore();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load store' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { customerName, phone, city, area, address, notes, items } = req.body as Partial<Order>;
    if (!customerName?.trim() || !phone?.trim() || !area?.trim() || !address?.trim()) {
      res
        .status(400)
        .json({ error: 'Please complete your name, phone number, area, and address.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your bag is empty.' });
      return;
    }

    const settings = await storeRepo.getSettings();
    const cleanedPhone = phone.replace(/[\s\-()]/g, '');
    let normalizedPhone = cleanedPhone;

    if (settings.theme.requireEgyptianPhone) {
      const phoneMatch = cleanedPhone.match(/^(?:\+?20|0020|0)?(1[0125]\d{8})$/);
      if (!phoneMatch || /^(\d)\1{7}$/.test(phoneMatch[1].slice(2))) {
        res.status(400).json({
          error: 'Please enter a valid 11-digit Egyptian mobile number (010/011/012/015).',
        });
        return;
      }
      normalizedPhone = `0${phoneMatch[1]}`;
    } else if (!/^\+?\d{7,15}$/.test(cleanedPhone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }

    const order = await storeRepo.createOrder({
      customerName,
      phone: normalizedPhone,
      city: city?.trim() || settings.theme.deliveryZones[0]?.name || 'Cairo',
      area,
      address,
      notes,
      items,
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to create order' });
  }
});

app.post('/api/admin/login', async (req, res) => {
  try {
    const clientIp = req.ip || 'local';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({ error: 'Too many attempts. Please wait 15 minutes.' });
      return;
    }

    const settings = await storeRepo.getSettings();
    const { pin } = req.body as { pin?: string };
    const expectedPin = settings.adminPin || process.env.ADMIN_PIN || '1234';
    if (!pin || pin.trim() !== expectedPin) {
      recordFailedLogin(clientIp);
      res.status(401).json({ error: 'Invalid passcode.' });
      return;
    }

    loginAttempts.delete(clientIp);
    res.json({ token: makeAdminToken(expectedPin) });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Login error' });
  }
});

app.get('/api/admin/dashboard', requireAdmin, async (_req, res) => {
  try {
    const data = await storeRepo.getAdminDashboard();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to load dashboard' });
  }
});

app.post('/api/upload', requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }
    const url = await storeRepo.uploadImage({
      buffer: req.file.buffer,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
    });
    res.status(201).json({ url });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Upload failed' });
  }
});

app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  try {
    const body = req.body as Partial<Category>;
    if (!body.name?.trim()) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const category = await storeRepo.createCategory(body);
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to create category' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await storeRepo.updateCategory(String(req.params.id), req.body as Partial<Category>);
    if (!updated) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update category' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await storeRepo.deleteCategory(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete category' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  try {
    const body = req.body as Partial<Product>;
    if (!body.name?.trim()) {
      res.status(400).json({ error: 'Product name is required.' });
      return;
    }
    if (!body.categoryId) {
      res.status(400).json({ error: 'Please choose a category.' });
      return;
    }
    const product = await storeRepo.createProduct(body);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to create product' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await storeRepo.updateProduct(String(req.params.id), req.body as Partial<Product>);
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update product' });
  }
});

app.post('/api/admin/products/:id/duplicate', requireAdmin, async (req, res) => {
  try {
    const copy = await storeRepo.duplicateProduct(String(req.params.id));
    if (!copy) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.status(201).json(copy);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to duplicate product' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await storeRepo.deleteProduct(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete product' });
  }
});

app.patch('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  try {
    const updated = await storeRepo.updateOrder(
      String(req.params.id),
      req.body as { status?: OrderStatus; notes?: string },
    );
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update order' });
  }
});

app.delete('/api/admin/orders/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await storeRepo.deleteOrder(String(req.params.id));
    if (!deleted) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to delete order' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  try {
    const updated = await storeRepo.updateSettings(req.body as Partial<StoreSettings>);
    res.json({
      settings: updated,
      token: makeAdminToken(updated.adminPin),
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to update settings' });
  }
});

export default app;

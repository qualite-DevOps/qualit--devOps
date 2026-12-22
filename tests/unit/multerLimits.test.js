import { describe, test, expect } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import multer from 'multer';
import fs from 'node:fs';
import path from 'node:path';
import upload, { uploadLimits } from '../../middlewares/multer.js';
import globalErrorHandler from '../../middlewares/errorHandler.js';

const app = express();
app.post('/upload', upload.single('file'), (req, res) => {
  res.status(201).json({ ok: true });
});
app.use(globalErrorHandler);

// Même middleware, mais seules les limites fields/files sont relevées
// pour déclencher LIMIT_PART_COUNT de façon isolée.
const appParts = express();
appParts.post(
  '/upload',
  multer({
    storage: multer.memoryStorage(),
    limits: { ...uploadLimits, fields: 10, files: 10 },
  }).single('file'),
  (req, res) => res.status(201).json({ ok: true })
);
appParts.use(globalErrorHandler);

const uploadDir = path.resolve('storage/uploads');

const listerFichiers = () =>
  fs.readdirSync(uploadDir).filter((nom) => nom !== '.gitkeep').sort();

describe('limites Multer (hotspot S5693)', () => {
  test('refuse un fichier de plus de 10 MiB avec HTTP 413 et sans fichier partiel', async () => {
    const avant = listerFichiers();

    const res = await request(app)
      .post('/upload')
      .field('projectId', '64b7f0c2a1b2c3d4e5f60003')
      .field('version', 'v1.0')
      .attach('file', Buffer.alloc(10 * 1024 * 1024 + 1), 'rapport.pdf');

    expect(res.status).toBe(413);
    expect(res.body.message).toMatch(/taille maximale/i);
    expect(listerFichiers()).toEqual(avant);
  });

  test('refuse un nombre excessif de champs avec HTTP 400', async () => {
    // 4 champs texte, sans fichier : fields: 3 est dépassé, parts: 4 ne l'est pas.
    const res = await request(app)
      .post('/upload')
      .field('projectId', '64b7f0c2a1b2c3d4e5f60003')
      .field('version', 'v1.0')
      .field('notes', 'ok')
      .field('champSupplementaire', 'interdit');

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Requête de téléversement invalide.');
  });

  test('refuse un nombre excessif de parties avec HTTP 400', async () => {
    const requete = request(appParts).post('/upload');
    for (const champ of ['a', 'b', 'c', 'd', 'e']) {
      requete.field(champ, 'valeur');
    }

    const res = await requete;

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Requête de téléversement invalide.');
  });

  test('les limites exportées correspondent aux valeurs attendues', () => {
    expect(uploadLimits).toEqual({
      fileSize: 10 * 1024 * 1024,
      files: 1,
      fields: 3,
      parts: 4,
      fieldSize: 1024,
    });
  });
});

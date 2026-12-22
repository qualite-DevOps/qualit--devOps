import { describe, test, expect, jest } from '@jest/globals';
import fs from 'node:fs';
import { buildUniqueFilename } from '../../middlewares/multer.js';

const UUID_V4 =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const extraireUuid = (nom) => {
  const debut = nom.indexOf('_') + 1;
  const fin = nom.lastIndexOf('.');
  return nom.slice(debut, fin === -1 ? undefined : fin);
};

describe('génération du nom de fichier Multer (hotspot S2245)', () => {
  test('contient un UUID valide et conserve le préfixe temporel', () => {
    const avant = Date.now();
    const nom = buildUniqueFilename('rapport.pdf');
    const apres = Date.now();

    const separateur = nom.indexOf('_');
    const prefixe = Number(nom.slice(0, separateur));

    expect(separateur).toBeGreaterThan(0);
    expect(prefixe).toBeGreaterThanOrEqual(avant);
    expect(prefixe).toBeLessThanOrEqual(apres);
    expect(UUID_V4.test(extraireUuid(nom))).toBe(true);
  });

  test.each([
    'rapport.pdf',
    'rapport.doc',
    'rapport.docx',
    'archive.finale.PDF',
  ])('conserve l’extension d’origine de %p', (originalname) => {
    const nom = buildUniqueFilename(originalname);
    const extension = originalname.slice(originalname.lastIndexOf('.'));

    expect(nom.endsWith(extension)).toBe(true);
    expect(nom.slice(0, -extension.length)).toMatch(
      /^\d+_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    );
  });

  test('deux générations successives produisent des noms différents', () => {
    const nowSpy = jest.spyOn(Date, 'now').mockReturnValue(1700000000000);

    try {
      const premier = buildUniqueFilename('rapport.pdf');
      const second = buildUniqueFilename('rapport.pdf');

      expect(premier).not.toBe(second);
      expect(UUID_V4.test(extraireUuid(premier))).toBe(true);
      expect(UUID_V4.test(extraireUuid(second))).toBe(true);
    } finally {
      nowSpy.mockRestore();
    }
  });

  test('le mécanisme n’utilise plus Math.random()', () => {
    const source = fs.readFileSync(
      new URL('../../middlewares/multer.js', import.meta.url),
      'utf8'
    );

    expect(source).not.toContain('Math.random');
    expect(source).toMatch(/randomUUID/);

    const randomSpy = jest.spyOn(Math, 'random').mockImplementation(() => {
      throw new Error('Math.random ne doit pas être utilisé');
    });

    try {
      expect(() => buildUniqueFilename('rapport.pdf')).not.toThrow();
    } finally {
      randomSpy.mockRestore();
    }
  });
});

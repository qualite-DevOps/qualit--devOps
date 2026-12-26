import multer from "multer";
import path from "path";
import { randomUUID } from "node:crypto";

// Génère un nom de fichier imprévisible et unique (hotspot S2245).
export const buildUniqueFilename = (originalname) => {
  const ext = path.extname(originalname);
  return `${Date.now()}_${randomUUID()}${ext}`;
};

// -----------------------------
// 1) Storage : où enregistrer ?
// -----------------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "storage/uploads"); // dossier où on stocke les fichiers
  },
  filename: (req, file, cb) => {
    cb(null, buildUniqueFilename(file.originalname));
  },
});

// -------------------------------------
// 2) File Filter : n’accepter que PDF/Word
// -------------------------------------
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(
      new Error("Seuls les fichiers PDF ou Word sont autorisés"),
      false
    );
  }

  cb(null, true);
};

// -----------------------------
// 3) Limits : taille max
// -----------------------------
export const uploadLimits = {
  fileSize: 10 * 1024 * 1024, // 10 MiB
  files: 1,
  fields: 3, // projectId, version, notes
  parts: 4, // 3 champs texte + 1 fichier
  fieldSize: 1024, // 1 KiB max par champ texte
};

// -----------------------------
// 4) Export Multer
// -----------------------------
const upload = multer({
  storage,
  fileFilter,
  limits: uploadLimits,
});

export default upload;

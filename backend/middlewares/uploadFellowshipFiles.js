import multer from "multer";
import path from "path";
import {
  ensureUploadDir,
  generateStoredFilename,
  decodeOriginalName,
  toStoredPath,
  deleteStoredFiles,
} from "../utils/uploadStorage.js";
import { FELLOWSHIP_FILE_FIELDS } from "../models/FellowshipApplication.js";

// Le proxy nginx refuse les requêtes de plus de 25 Mo : dossier
// de 10 Mo y passe avec de la marge.
export const FELLOWSHIP_FILE_MAX_MB = 10;
const MAX_BYTES = FELLOWSHIP_FILE_MAX_MB * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ensureUploadDir("fellowship")),
  filename: (req, file, cb) => cb(null, generateStoredFilename(file.originalname)),
});

const pdfOnly = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (file.mimetype === "application/pdf" && ext === ".pdf") return cb(null, true);
  cb(new Error("Seuls les fichiers PDF sont acceptés"));
};

const upload = multer({ storage, fileFilter: pdfOnly, limits: { fileSize: MAX_BYTES, files: 1 } });

const wrap = (handler) => (req, res, next) =>
  handler(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? `Le dossier doit faire au maximum ${FELLOWSHIP_FILE_MAX_MB} Mo`
          : `Erreur d'envoi : ${error.message}`;
      return res.status(400).json({ error: message });
    }
    return res.status(400).json({ error: error.message || "Fichier invalide" });
  });

export const uploadApplicationFiles = wrap(
  upload.fields(FELLOWSHIP_FILE_FIELDS.map((name) => ({ name, maxCount: 1 }))),
);

export const uploadConditionsPdf = wrap(upload.single("conditionsPdf"));

export const toStoredFile = (file) => ({
  originalName: decodeOriginalName(file.originalname),
  storedPath: toStoredPath(file.path),
  mimetype: file.mimetype,
  size: file.size,
});

// Supprime les fichiers que multer vient d'écrire quand la requête échoue ensuite.
export const discardFellowshipUploads = (req) => {
  const all = [...(req.file ? [req.file] : []), ...Object.values(req.files || {}).flat()];
  return deleteStoredFiles(all.map((f) => toStoredPath(f.path)));
};

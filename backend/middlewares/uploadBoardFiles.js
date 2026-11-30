import multer from "multer";
import path from "path";
import { config } from "../config/env.js";
import {
  ensureUploadDir,
  generateStoredFilename,
  decodeOriginalName,
  toStoredPath,
  deleteStoredFiles,
} from "../utils/uploadStorage.js";

// Liste blanche stricte : pas de SVG ni de HTML, qui peuvent embarquer du script.
const RULES = {
  photo: {
    types: { "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"], "image/webp": [".webp"] },
    error: "La photo doit être une image JPG, PNG ou WEBP",
  },
  cv: { types: { "application/pdf": [".pdf"] }, error: "Le CV doit être un PDF" },
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, ensureUploadDir("board")),
    filename: (req, file, cb) => cb(null, generateStoredFilename(file.originalname)),
  }),
  fileFilter: (req, file, cb) => {
    const rule = RULES[file.fieldname];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!rule?.types[file.mimetype]?.includes(ext)) return cb(new Error(rule?.error || "Fichier non accepté"));
    return cb(null, true);
  },
  limits: { fileSize: config.pdfMaxSizeMb * 1024 * 1024, files: 2 },
});

// Supprime les fichiers que multer vient d'écrire, quand la requête échoue ensuite.
export const discardBoardFiles = (files = {}) =>
  deleteStoredFiles(Object.values(files).flat().map((file) => toStoredPath(file.path)));

export const toStoredBoardFile = (file) => ({
  storedPath: toStoredPath(file.path),
  mimetype: file.mimetype,
  originalName: decodeOriginalName(file.originalname),
});

export const uploadBoardFiles = (req, res, next) => {
  upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "cv", maxCount: 1 },
  ])(req, res, (error) => {
    if (!error) return next();
    const message = error.code === "LIMIT_FILE_SIZE"
      ? `Chaque fichier doit faire au maximum ${config.pdfMaxSizeMb} MB`
      : error.message || "Fichier invalide";
    return res.status(400).json({ success: false, error: message });
  });
};

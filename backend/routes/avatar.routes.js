import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import User from "../models/User.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  ensureUploadDir,
  generateStoredFilename,
  toStoredPath,
  resolveStoredPath,
  deleteStoredFiles,
} from "../utils/uploadStorage.js";

const router = express.Router();

// Le navigateur réduit déjà l'image (512 px) avant l'envoi : 2 Mo laissent de la marge.
const MAX_BYTES = 2 * 1024 * 1024;
const ALLOWED = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, ensureUploadDir("avatars")),
  filename: (req, file, cb) => cb(null, generateStoredFilename(`avatar${ALLOWED[file.mimetype] || ".bin"}`)),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_BYTES, files: 1 },
  fileFilter: (req, file, cb) =>
    ALLOWED[file.mimetype] ? cb(null, true) : cb(new Error("Formats acceptés : JPEG, PNG ou WebP")),
}).single("avatar");

// Vérifie les premiers octets : le type MIME envoyé par le client ne prouve rien.
const looksLikeImage = async (filePath) => {
  const handle = await fs.promises.open(filePath, "r");
  try {
    const buf = Buffer.alloc(12);
    await handle.read(buf, 0, 12, 0);
    const jpeg = buf[0] === 0xff && buf[1] === 0xd8;
    const png = buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    const webp = buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP";
    return jpeg || png || webp;
  } finally {
    await handle.close();
  }
};

// Photo de profil du membre connecté. Elle n'est servie qu'à son propriétaire :
// elle est volontairement absente du dossier public /uploads (voir server.js).
router.get("/api/user/avatar", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("avatar").lean();
    const filePath = resolveStoredPath(user?.avatar?.storedPath);
    if (!filePath || !fs.existsSync(filePath)) return res.status(404).json({ error: "Aucune photo" });
    res.setHeader("Content-Type", user.avatar.mimetype || "image/jpeg");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");
    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.put("/api/user/avatar", authMiddleware, (req, res) => {
  upload(req, res, async (error) => {
    if (error) {
      const message =
        error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE"
          ? "La photo doit faire au maximum 2 Mo"
          : error.message || "Fichier invalide";
      return res.status(400).json({ error: message });
    }
    if (!req.file) return res.status(400).json({ error: "Aucune photo reçue" });

    try {
      if (!(await looksLikeImage(req.file.path))) {
        await deleteStoredFiles([toStoredPath(req.file.path)]);
        return res.status(400).json({ error: "Le fichier n'est pas une image valide" });
      }

      // findByIdAndUpdate : pas de revalidation du document entier (anciens comptes).
      const previous = await User.findByIdAndUpdate(
        req.user.id,
        { $set: { avatar: { storedPath: toStoredPath(req.file.path), mimetype: req.file.mimetype, updatedAt: new Date() } } },
        { new: false },
      ).select("avatar");
      if (!previous) {
        await deleteStoredFiles([toStoredPath(req.file.path)]);
        return res.status(404).json({ error: "Utilisateur non trouvé" });
      }
      await deleteStoredFiles([previous.avatar?.storedPath]);
      res.json({ message: "Photo enregistrée" });
    } catch (err) {
      await deleteStoredFiles([toStoredPath(req.file.path)]);
      res.status(500).json({ error: "Erreur serveur" });
    }
  });
});

router.delete("/api/user/avatar", authMiddleware, async (req, res) => {
  try {
    const previous = await User.findByIdAndUpdate(req.user.id, { $unset: { avatar: 1 } }, { new: false }).select("avatar");
    await deleteStoredFiles([previous?.avatar?.storedPath]);
    res.json({ message: "Photo supprimée" });
  } catch (error) {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;

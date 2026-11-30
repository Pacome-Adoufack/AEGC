import express from "express";
import mongoose from "mongoose";
import BoardMember, { BOARD_SECTIONS } from "../models/BoardMember.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import requireRole from "../middlewares/roleMiddleware.js";
import { uploadBoardFiles, toStoredBoardFile, discardBoardFiles } from "../middlewares/uploadBoardFiles.js";
import { deleteStoredFiles, sendStoredFile } from "../utils/uploadStorage.js";

// Organigramme du bureau exécutif : lecture publique, gestion par l'administration.
const router = express.Router();
const adminOnly = [authMiddleware, requireRole(["admin", "dev"])];

const TEXT_FIELDS = ["name", "roleFr", "roleEn", "titleFr", "titleEn", "bio", "section"];
const FILE_KINDS = ["photo", "cv"];

// Jamais le chemin disque : des adresses de l'API, versionnées pour le cache.
const serialize = (m) => {
  const url = (kind) =>
    m[kind]?.storedPath ? `/api/board-members/${m._id}/${kind}?v=${new Date(m.updatedAt).getTime()}` : null;
  const { _id, slug, section, name, roleFr, roleEn, titleFr, titleEn, bio, order } = m;
  return { _id, slug, section, name, roleFr, roleEn, titleFr, titleEn, bio, order, photoUrl: url("photo"), cvUrl: url("cv") };
};

const slugify = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80) || "membre";

async function freeSlug(base) {
  let slug = base;
  for (let n = 2; await BoardMember.exists({ slug }); n += 1) slug = `${base}-${n}`;
  return slug;
}

const textFields = (body = {}) =>
  Object.fromEntries(TEXT_FIELDS.filter((f) => typeof body[f] === "string").map((f) => [f, body[f].trim()]));

const invalid = (data) => {
  if (!data.name) return "Le nom est requis";
  if (!data.roleFr) return "La fonction est requise";
  if (!BOARD_SECTIONS.includes(data.section)) return "Emplacement invalide";
  return null;
};

const fail = (res, error) => {
  console.error("Erreur organigramme:", error);
  const status = error.name === "ValidationError" ? 400 : 500;
  return res.status(status).json({ success: false, error: status === 400 ? error.message : "Erreur serveur" });
};

const notFound = (res) => res.status(404).json({ success: false, error: "Membre introuvable" });

router.get("/api/board-members", async (req, res) => {
  try {
    const members = await BoardMember.find().sort({ order: 1, createdAt: 1 }).lean();
    res.json({ success: true, data: members.map(serialize) });
  } catch (error) {
    fail(res, error);
  }
});

router.get("/api/board-members/:id/:kind", async (req, res) => {
  try {
    const { id, kind } = req.params;
    if (!mongoose.isValidObjectId(id) || !FILE_KINDS.includes(kind)) return notFound(res);
    const file = (await BoardMember.findById(id).select(kind).lean())?.[kind];
    if (!file) return notFound(res);
    return sendStoredFile(res, file.storedPath, {
      contentType: file.mimetype,
      inline: kind === "cv" ? file.originalName || "cv.pdf" : undefined,
      // L'adresse change à chaque modification du membre (?v=…).
      cache: "public, max-age=86400",
    });
  } catch (error) {
    return fail(res, error);
  }
});

router.post("/api/admin/board-members", ...adminOnly, uploadBoardFiles, async (req, res) => {
  try {
    const data = textFields(req.body);
    const problem = invalid(data);
    if (problem) {
      await discardBoardFiles(req.files);
      return res.status(400).json({ success: false, error: problem });
    }
    for (const kind of FILE_KINDS) {
      const file = req.files?.[kind]?.[0];
      if (file) data[kind] = toStoredBoardFile(file);
    }
    // Un slug fourni (import de l'organigramme existant) préserve les anciennes adresses.
    data.slug = await freeSlug(slugify(req.body.slug || data.name));
    const last = await BoardMember.findOne().sort({ order: -1 }).select("order").lean();
    data.order = (last?.order ?? 0) + 1;
    const member = await BoardMember.create(data);
    return res.status(201).json({ success: true, data: serialize(member) });
  } catch (error) {
    await discardBoardFiles(req.files);
    return fail(res, error);
  }
});

// Nouvel ordre d'affichage : les identifiants, dans l'ordre voulu.
router.put("/api/admin/board-members/order", ...adminOnly, async (req, res) => {
  try {
    const ids = req.body?.ids;
    if (!Array.isArray(ids) || !ids.length || !ids.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ success: false, error: "Liste invalide" });
    }
    await BoardMember.bulkWrite(
      ids.map((id, index) => ({ updateOne: { filter: { _id: id }, update: { $set: { order: index + 1 } } } })),
    );
    return res.json({ success: true });
  } catch (error) {
    return fail(res, error);
  }
});

router.put("/api/admin/board-members/:id", ...adminOnly, uploadBoardFiles, async (req, res) => {
  try {
    const member = mongoose.isValidObjectId(req.params.id) && (await BoardMember.findById(req.params.id));
    if (!member) {
      await discardBoardFiles(req.files);
      return notFound(res);
    }
    member.set(textFields(req.body));
    const problem = invalid(member);
    if (problem) {
      await discardBoardFiles(req.files);
      return res.status(400).json({ success: false, error: problem });
    }
    const obsolete = [];
    for (const kind of FILE_KINDS) {
      const file = req.files?.[kind]?.[0];
      const remove = req.body[`remove_${kind}`] === "true";
      if (!file && !remove) continue;
      if (member[kind]?.storedPath) obsolete.push(member[kind].storedPath);
      member[kind] = file ? toStoredBoardFile(file) : null;
    }
    await member.save();
    // Les anciens fichiers ne sont supprimés qu'une fois l'enregistrement réussi.
    await deleteStoredFiles(obsolete);
    return res.json({ success: true, data: serialize(member) });
  } catch (error) {
    await discardBoardFiles(req.files);
    return fail(res, error);
  }
});

router.delete("/api/admin/board-members/:id", ...adminOnly, async (req, res) => {
  try {
    const member = mongoose.isValidObjectId(req.params.id) && (await BoardMember.findByIdAndDelete(req.params.id));
    if (!member) return notFound(res);
    await deleteStoredFiles([member.photo?.storedPath, member.cv?.storedPath]);
    return res.json({ success: true, message: "Membre supprimé" });
  } catch (error) {
    return fail(res, error);
  }
});

export default router;

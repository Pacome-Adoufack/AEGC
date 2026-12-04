import express from "express";
import User from "../models/User.js";
import FellowshipCall from "../models/FellowshipCall.js";
import FellowshipApplication, { FELLOWSHIP_FILE_FIELDS } from "../models/FellowshipApplication.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { uploadApplicationFiles, toStoredFile } from "../middlewares/uploadFellowshipFiles.js";
import { deleteStoredFiles, sendStoredFile } from "../utils/uploadStorage.js";
import { sendApplicationReceived } from "../services/fellowshipMailer.js";
import { notifyTeam } from "../services/mailer.js";
import {
  callState,
  isStaff,
  reject,
  serializeApplication,
  serializeCall,
  text,
  validId,
  withdrawApplication,
} from "../services/fellowshipHelpers.js";

// Appels AREF côté public et côté candidat. L'administration est dans fellowship.admin.routes.js.
const router = express.Router();

router.get("/api/fellowship/calls", async (req, res) => {
  try {
    const calls = await FellowshipCall.find({ isPublished: true }).sort({ deadline: -1 });
    res.json({ success: true, data: calls.map(serializeCall) });
  } catch (error) {
    console.error("Erreur appels AREF:", error);
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

router.get("/api/fellowship/calls/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ success: false, error: "Appel introuvable" });
    const call = await FellowshipCall.findOne({ _id: req.params.id, isPublished: true });
    if (!call) return res.status(404).json({ success: false, error: "Appel introuvable" });
    res.json({ success: true, data: serializeCall(call) });
  } catch {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

router.get("/api/fellowship/calls/:id/conditions", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Fichier introuvable" });
    const call = await FellowshipCall.findOne({ _id: req.params.id, isPublished: true }).lean();
    sendStoredFile(res, call?.conditionsPdf?.storedPath, {
      contentType: "application/pdf",
      inline: call?.conditionsPdf?.originalName || "conditions.pdf",
      cache: "public, max-age=300",
    });
  } catch {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

const parseApplicationFields = (body) => {
  const fields = {
    firstName: text(body.firstName),
    lastName: text(body.lastName),
    educationLevel: text(body.educationLevel),
    institution: text(body.institution),
  };
  const birthDate = new Date(body.birthDate);
  const missing = Object.entries(fields).filter(([, v]) => !v).map(([k]) => k);
  if (Number.isNaN(birthDate.getTime()) || birthDate > new Date()) missing.push("birthDate");
  return { fields: { ...fields, birthDate }, missing };
};

// Le nom et le prénom viennent du compte ; la saisie ne sert que s'ils y manquent.
const withIdentity = (body, account) => ({
  ...body,
  firstName: text(account?.firstName) || body.firstName,
  lastName: text(account?.name) || body.lastName,
});

router.post("/api/fellowship/calls/:id/applications", authMiddleware, uploadApplicationFiles, async (req, res) => {
  try {
    if (!validId(req.params.id)) return reject(req, res, 404, "Appel introuvable");
    const call = await FellowshipCall.findOne({ _id: req.params.id, isPublished: true });
    if (!call) return reject(req, res, 404, "Appel introuvable");
    if (callState(call) !== "ouvert") return reject(req, res, 400, "Cet appel n'est pas ouvert aux candidatures");
    if (await FellowshipApplication.exists({ call: call._id, applicant: req.user.id })) {
      return reject(req, res, 400, "Vous avez déjà candidaté à cet appel");
    }

    const applicant = await User.findById(req.user.id).select("email avatar firstName name").lean();
    if (!applicant?.avatar?.storedPath) {
      return reject(
        req, res, 400,
        "Ajoutez une photo de profil (Informations personnelles) avant de déposer votre candidature",
        { code: "AVATAR_REQUIRED" },
      );
    }

    const { fields, missing } = parseApplicationFields(withIdentity(req.body, applicant));
    if (missing.length) return reject(req, res, 400, `Champs manquants ou invalides : ${missing.join(", ")}`);
    if (req.body.consent !== "true") return reject(req, res, 400, "Le consentement au traitement du dossier est requis");
    if (FELLOWSHIP_FILE_FIELDS.some((f) => !req.files?.[f]?.[0])) {
      return reject(req, res, 400, "Le dossier PDF regroupant les quatre pièces est requis");
    }

    const application = await FellowshipApplication.create({
      ...fields,
      call: call._id,
      applicant: req.user.id,
      files: Object.fromEntries(FELLOWSHIP_FILE_FIELDS.map((f) => [f, toStoredFile(req.files[f][0])])),
      consentAt: new Date(),
      statusHistory: [{ status: "soumis", by: req.user.id }],
    });

    const emailSent = applicant.email
      ? await sendApplicationReceived({ to: applicant.email, firstName: fields.firstName, callTitle: call.title })
      : false;

    notifyTeam({ subject: "Nouvelle candidature AREF", lines: [["Candidat", `${fields.firstName} ${applicant.name || ""} (${applicant.email})`], ["Appel", call.title]] });

    res.status(201).json({ message: "Candidature enregistrée", emailSent, application: serializeApplication(application) });
  } catch (error) {
    console.error("Erreur candidature AREF:", error);
    const duplicate = error.code === 11000;
    const status = duplicate || error.name === "ValidationError" ? 400 : 500;
    return reject(req, res, status, duplicate ? "Vous avez déjà candidaté à cet appel" : error.message);
  }
});

router.get("/api/fellowship/my-applications", authMiddleware, async (req, res) => {
  try {
    const apps = await FellowshipApplication.find({ applicant: req.user.id, withdrawnAt: null })
      .populate("call", "title cohortYear deadline")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: apps.map((a) => serializeApplication(a)) });
  } catch {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

// Modifiable tant que l'appel est ouvert, ou quand un complément est demandé.
router.put("/api/fellowship/applications/:id", authMiddleware, uploadApplicationFiles, async (req, res) => {
  try {
    if (!validId(req.params.id)) return reject(req, res, 404, "Candidature introuvable");
    const application = await FellowshipApplication.findOne({ _id: req.params.id, applicant: req.user.id, withdrawnAt: null });
    if (!application) return reject(req, res, 404, "Candidature introuvable");

    const call = await FellowshipCall.findById(application.call);
    const canEdit =
      application.status === "complement_demande" ||
      (application.status === "soumis" && call && callState(call) === "ouvert");
    if (!canEdit) return reject(req, res, 400, "Cette candidature ne peut plus être modifiée");

    const account = await User.findById(req.user.id).select("firstName name").lean();
    const { fields, missing } = parseApplicationFields(
      withIdentity({ ...application.toObject(), ...req.body }, account),
    );
    if (missing.length) return reject(req, res, 400, `Champs manquants ou invalides : ${missing.join(", ")}`);

    const replaced = [];
    for (const f of FELLOWSHIP_FILE_FIELDS) {
      const incoming = req.files?.[f]?.[0];
      if (incoming) {
        replaced.push(application.files[f].storedPath);
        application.files[f] = toStoredFile(incoming);
      }
    }
    Object.assign(application, fields);
    if (application.status === "complement_demande") {
      application.status = "soumis";
      application.adminMessage = ""; // la demande est satisfaite ; elle reste dans l'historique
      application.statusHistory.push({ status: "soumis", message: "Complément envoyé", by: req.user.id });
    }
    await application.save();
    await deleteStoredFiles(replaced);
    res.json({ message: "Candidature mise à jour", application: serializeApplication(application) });
  } catch (error) {
    console.error("Erreur modification candidature AREF:", error);
    return reject(req, res, 500, error.message);
  }
});

// Retrait par le candidat, possible quel que soit le statut (voir withdrawApplication).
router.delete("/api/fellowship/applications/:id", authMiddleware, async (req, res) => {
  try {
    const erased = validId(req.params.id)
      && (await withdrawApplication({ _id: req.params.id, applicant: req.user.id, withdrawnAt: null }));
    if (!erased) return res.status(404).json({ error: "Candidature introuvable" });
    res.json({ message: "Candidature retirée" });
  } catch (error) {
    console.error("Erreur retrait candidature AREF:", error);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Réservé au candidat et à l'équipe, avec l'en-tête Authorization (jamais de jeton dans l'URL).
router.get("/api/fellowship/applications/:id/files/:field", authMiddleware, async (req, res) => {
  try {
    const { id, field } = req.params;
    if (!validId(id) || !FELLOWSHIP_FILE_FIELDS.includes(field)) return res.status(404).json({ error: "Fichier introuvable" });
    const application = await FellowshipApplication.findById(id).lean();
    if (!application) return res.status(404).json({ error: "Fichier introuvable" });
    if (!isStaff(req.user) && String(application.applicant) !== String(req.user.id)) {
      return res.status(403).json({ error: "Accès refusé" });
    }
    const file = application.files?.[field];
    sendStoredFile(res, file?.storedPath, {
      contentType: "application/pdf",
      inline: file?.originalName || `${field}.pdf`,
      cache: "private, no-store",
    });
  } catch {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;

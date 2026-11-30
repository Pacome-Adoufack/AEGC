import express from "express";
import User from "../models/User.js";
import FellowshipCall from "../models/FellowshipCall.js";
import FellowshipApplication, { FELLOWSHIP_STATUSES } from "../models/FellowshipApplication.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import requireRole from "../middlewares/roleMiddleware.js";
import { uploadConditionsPdf, toStoredFile, discardFellowshipUploads } from "../middlewares/uploadFellowshipFiles.js";
import { sendApplicationStatus } from "../services/fellowshipMailer.js";
import { deleteStoredFiles, sendStoredFile } from "../utils/uploadStorage.js";
import {
  endOfDay,
  eraseApplication,
  serializeApplication,
  serializeCall,
  startOfDay,
  text,
  validId,
} from "../services/fellowshipHelpers.js";

// Administration des appels AREF et évaluation des candidatures.
const router = express.Router();
const adminOnly = [authMiddleware, requireRole(["admin", "dev"])];

const callPayload = (body) => {
  const data = {
    title: text(body.title),
    cohortYear: Number(body.cohortYear),
    fellowDescription: text(body.fellowDescription),
    themes: text(body.themes),
    opensAt: startOfDay(body.opensAt),
    deadline: endOfDay(body.deadline),
    maxPages: Number(body.maxPages) || 10,
    isPublished: body.isPublished === true || body.isPublished === "true",
    contactEmail: text(body.contactEmail) || "info@aegc-web.org",
  };
  const errors = [];
  if (!data.title) errors.push("titre");
  if (!Number.isInteger(data.cohortYear) || data.cohortYear < 2000) errors.push("année de cohorte");
  if (!data.opensAt) errors.push("date d'ouverture");
  if (!data.deadline) errors.push("date de clôture");
  if (data.opensAt && data.deadline && data.deadline < data.opensAt) errors.push("clôture avant ouverture");
  return { data, errors };
};

const callNotFound = (res) => res.status(404).json({ success: false, error: "Appel introuvable" });

router.get("/api/admin/fellowship/calls", ...adminOnly, async (req, res) => {
  try {
    const calls = await FellowshipCall.find().sort({ createdAt: -1 }).populate("applicationsCount");
    res.json({ success: true, data: calls.map(serializeCall) });
  } catch {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

router.post("/api/admin/fellowship/calls", ...adminOnly, uploadConditionsPdf, async (req, res) => {
  try {
    const { data, errors } = callPayload(req.body);
    if (errors.length) {
      await discardFellowshipUploads(req);
      return res.status(400).json({ success: false, error: `À corriger : ${errors.join(", ")}` });
    }
    if (req.file) data.conditionsPdf = toStoredFile(req.file);
    const call = await FellowshipCall.create({ ...data, createdBy: req.user.id });
    res.status(201).json({ success: true, data: serializeCall(call) });
  } catch (error) {
    await discardFellowshipUploads(req);
    console.error("Erreur création appel AREF:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put("/api/admin/fellowship/calls/:id", ...adminOnly, uploadConditionsPdf, async (req, res) => {
  try {
    const call = validId(req.params.id) && (await FellowshipCall.findById(req.params.id));
    if (!call) {
      await discardFellowshipUploads(req);
      return callNotFound(res);
    }
    const { data, errors } = callPayload(req.body);
    if (errors.length) {
      await discardFellowshipUploads(req);
      return res.status(400).json({ success: false, error: `À corriger : ${errors.join(", ")}` });
    }
    const oldPdf = call.conditionsPdf?.storedPath;
    Object.assign(call, data);
    if (req.file) call.conditionsPdf = toStoredFile(req.file);
    else if (req.body.removeConditionsPdf === "true") call.conditionsPdf = undefined;
    await call.save();
    if (oldPdf && oldPdf !== call.conditionsPdf?.storedPath) await deleteStoredFiles([oldPdf]);
    res.json({ success: true, data: serializeCall(call) });
  } catch (error) {
    await discardFellowshipUploads(req);
    console.error("Erreur modification appel AREF:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Refusé s'il y a des candidatures : on dépublie à la place.
router.delete("/api/admin/fellowship/calls/:id", ...adminOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return callNotFound(res);
    if (await FellowshipApplication.exists({ call: req.params.id })) {
      return res.status(409).json({
        success: false,
        error: "Cet appel a des candidatures : dépubliez-le plutôt que de le supprimer",
      });
    }
    const call = await FellowshipCall.findByIdAndDelete(req.params.id);
    if (!call) return callNotFound(res);
    await deleteStoredFiles([call.conditionsPdf?.storedPath]);
    res.json({ success: true, message: "Appel supprimé" });
  } catch {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

router.get("/api/admin/fellowship/calls/:id/applications", ...adminOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return callNotFound(res);
    const apps = await FellowshipApplication.find({ call: req.params.id })
      .populate("applicant", "email country")
      .populate("statusHistory.by", "firstName name")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: apps.map((a) => serializeApplication(a, { withApplicant: true })) });
  } catch {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

// Photo du candidat, visible uniquement par l'équipe qui évalue le dossier.
router.get("/api/admin/fellowship/applications/:id/photo", ...adminOnly, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(404).json({ error: "Photo introuvable" });
    const application = await FellowshipApplication.findOne({ _id: req.params.id, withdrawnAt: null })
      .select("applicant")
      .lean();
    const user = application && (await User.findById(application.applicant).select("avatar").lean());
    sendStoredFile(res, user?.avatar?.storedPath, {
      contentType: user?.avatar?.mimetype || "image/jpeg",
      cache: "private, no-store",
    });
  } catch {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Ne lève jamais ; à appeler sans attendre.
async function notifyApplicant(application, status, message) {
  try {
    const [user, call] = await Promise.all([
      User.findById(application.applicant).select("email").lean(),
      FellowshipCall.findById(application.call).select("title").lean(),
    ]);
    if (!user?.email) return;
    await sendApplicationStatus({
      to: user.email,
      firstName: application.firstName,
      callTitle: call?.title,
      status,
      hasMessage: Boolean(message),
    });
  } catch (err) {
    console.error("Notification AREF impossible:", err.message);
  }
}

router.put("/api/admin/fellowship/applications/:id/status", ...adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const message = text(req.body.message);
    if (!FELLOWSHIP_STATUSES.includes(status)) return res.status(400).json({ success: false, error: "Statut invalide" });
    if (status === "complement_demande" && !message) {
      return res.status(400).json({ success: false, error: "Précisez au candidat le complément demandé" });
    }
    const notFound = () => res.status(404).json({ success: false, error: "Candidature introuvable" });
    if (!validId(req.params.id)) return notFound();

    const before = await FellowshipApplication.findById(req.params.id).select("status adminMessage").lean();
    const application = await FellowshipApplication.findOneAndUpdate(
      { _id: req.params.id, withdrawnAt: null },
      {
        $set: { status, adminMessage: message },
        $push: { statusHistory: { status, message, by: req.user.id, at: new Date() } },
      },
      { new: true },
    );
    if (!application) return notFound();
    // Enregistrer deux fois la même décision n'envoie pas deux courriels.
    if (before?.status !== status || (before?.adminMessage || "") !== message) {
      notifyApplicant(application, status, message);
    }
    res.json({ success: true, data: serializeApplication(application, { withApplicant: true }) });
  } catch {
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

router.delete("/api/admin/fellowship/applications/:id", ...adminOnly, async (req, res) => {
  try {
    const erased = validId(req.params.id) && (await eraseApplication({ _id: req.params.id }));
    if (!erased) return res.status(404).json({ success: false, error: "Candidature introuvable" });
    res.json({ success: true, message: "Candidature supprimée" });
  } catch (error) {
    console.error("Erreur suppression candidature AREF:", error);
    res.status(500).json({ success: false, error: "Erreur serveur" });
  }
});

export default router;

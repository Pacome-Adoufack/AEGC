import mongoose from "mongoose";
import FellowshipApplication, { FELLOWSHIP_DECIDED_STATUSES, FELLOWSHIP_FILE_FIELDS } from "../models/FellowshipApplication.js";
import { FELLOWSHIP_FILE_MAX_MB, discardFellowshipUploads } from "../middlewares/uploadFellowshipFiles.js";
import { deleteStoredFiles } from "../utils/uploadStorage.js";

export const text = (v) => (typeof v === "string" ? v.trim() : "");
export const validId = (id) => mongoose.isValidObjectId(id);
export const isStaff = (user) => ["admin", "dev"].includes(user.role);

// "2026-12-31" est lu en UTC ; la date de clôture inclut le jour indiqué.
const parseDay = (value, time) => {
  if (!value) return null;
  const d = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T${time}Z`) : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};
export const startOfDay = (value) => parseDay(value, "00:00:00.000");
export const endOfDay = (value) => parseDay(value, "23:59:59.999");

export const callState = (call, now = new Date()) =>
  !call.isPublished ? "brouillon" : now < call.opensAt ? "a_venir" : now > call.deadline ? "cloture" : "ouvert";

export const serializeCall = (call) => {
  const c = call.toObject ? call.toObject() : call;
  const { conditionsPdf, ...rest } = c;
  return {
    ...rest,
    state: callState(c),
    conditionsUrl: conditionsPdf?.storedPath ? `/api/fellowship/calls/${c._id}/conditions` : null,
    conditionsName: conditionsPdf?.originalName || null,
    limits: { maxPages: c.maxPages, maxFileMb: FELLOWSHIP_FILE_MAX_MB },
  };
};

export const serializeApplication = (app, { withApplicant = false } = {}) => {
  const a = app.toObject ? app.toObject() : app;
  const files = {};
  for (const field of FELLOWSHIP_FILE_FIELDS) {
    const f = a.files?.[field];
    if (f) {
      files[field] = {
        originalName: f.originalName,
        size: f.size,
        url: `/api/fellowship/applications/${a._id}/files/${field}`,
      };
    }
  }
  const out = { ...a, files };
  if (a.withdrawnAt) delete out.applicant; // la trace ne garde pas le courriel
  if (!withApplicant) delete out.statusHistory;
  return out;
};

// Refuse la requête et supprime les fichiers que multer vient d'écrire.
export const reject = async (req, res, status, error, extra = {}) => {
  await discardFellowshipUploads(req);
  return res.status(status).json({ error, ...extra });
};

const deleteDossier = (application) =>
  deleteStoredFiles(FELLOWSHIP_FILE_FIELDS.map((f) => application.files?.[f]?.storedPath));

// Efface définitivement la candidature et son dossier. Renvoie false si rien ne correspond.
export const eraseApplication = async (filter) => {
  const application = await FellowshipApplication.findOneAndDelete(filter).lean();
  if (!application) return false;
  await deleteDossier(application);
  return true;
};

// Retrait par le candidat. Avant la décision, tout est effacé. Après, il reste la trace :
// nom, institution, niveau d'études, résultat et historique ; ni dossier ni date de naissance.
export const withdrawApplication = async (filter) => {
  const archived = await FellowshipApplication.findOneAndUpdate(
    { ...filter, status: { $in: FELLOWSHIP_DECIDED_STATUSES } },
    { $set: { withdrawnAt: new Date() }, $unset: { files: 1, birthDate: 1 } },
    { new: false },
  ).lean();
  if (!archived) return eraseApplication(filter);
  await deleteDossier(archived);
  return true;
};

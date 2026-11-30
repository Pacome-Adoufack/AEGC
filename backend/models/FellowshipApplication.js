import mongoose from "mongoose";

export const FELLOWSHIP_STATUSES = ["soumis", "en_evaluation", "complement_demande", "retenu", "non_retenu"];

// Le candidat dépose un seul PDF qui regroupe, dans cet ordre : CV, lettre de motivation,
// lettre de recommandation, note de projet.
export const FELLOWSHIP_FILE_FIELDS = ["dossier"];

// Une fois ces décisions prises, l'AEGC garde une trace même si le candidat se retire.
export const FELLOWSHIP_DECIDED_STATUSES = ["retenu", "non_retenu"];

const storedFile = {
  originalName: String,
  storedPath: String,
  mimetype: String,
  size: Number,
};

const fileSchema = new mongoose.Schema(storedFile, { _id: false });

const fellowshipApplicationSchema = new mongoose.Schema(
  {
    call: { type: mongoose.Schema.Types.ObjectId, ref: "FellowshipCall", required: true },
    applicant: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    birthDate: { type: Date, required: true },
    educationLevel: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },

    files: {
      dossier: { type: fileSchema, required: true },
    },

    // Consentement au traitement du dossier, horodaté : c'est la preuve.
    consentAt: { type: Date, required: true },

    status: { type: String, enum: FELLOWSHIP_STATUSES, default: "soumis" },
    // Retrait après décision : le dossier est effacé, la ligne reste comme trace.
    withdrawnAt: { type: Date, default: null },
    // Message de l'admin visible par le candidat (complément demandé, motif...).
    adminMessage: { type: String, trim: true, default: "" },
    statusHistory: [
      {
        status: { type: String, enum: FELLOWSHIP_STATUSES },
        message: { type: String, default: "" },
        by: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

// Une candidature par personne et par appel : règle voulue, comme pour les working papers.
fellowshipApplicationSchema.index({ call: 1, applicant: 1 }, { unique: true });

export default mongoose.model("FellowshipApplication", fellowshipApplicationSchema);

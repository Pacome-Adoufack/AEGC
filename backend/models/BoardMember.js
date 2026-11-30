import mongoose from "mongoose";

// Emplacement dans l'organigramme : le président en tête, puis la direction, puis les pôles.
export const BOARD_SECTIONS = ["president", "direction", "poleFinance", "poleCommunication", "poleCouncil"];

const fileSchema = new mongoose.Schema(
  {
    storedPath: { type: String, required: true },
    mimetype: { type: String, required: true },
    originalName: { type: String, default: "" },
  },
  { _id: false },
);

// Membre du bureau exécutif, géré depuis l'administration.
const boardMemberSchema = new mongoose.Schema(
  {
    // Adresse de la page de profil (/organigrame/<slug>) : fixée à la création.
    slug: { type: String, required: true, unique: true },
    section: { type: String, enum: BOARD_SECTIONS, required: true },
    name: { type: String, required: true, trim: true, maxlength: 150 },
    roleFr: { type: String, required: true, trim: true, maxlength: 150 },
    roleEn: { type: String, trim: true, maxlength: 150, default: "" },
    titleFr: { type: String, trim: true, maxlength: 250, default: "" },
    titleEn: { type: String, trim: true, maxlength: 250, default: "" },
    bio: { type: String, trim: true, maxlength: 8000, default: "" },
    order: { type: Number, default: 0 },
    photo: { type: fileSchema, default: null },
    cv: { type: fileSchema, default: null },
  },
  { timestamps: true },
);

export default mongoose.model("BoardMember", boardMemberSchema);

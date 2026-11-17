import mongoose from "mongoose";

// Appel à candidatures du programme AREF (AEGC Research Fellow).
// Même idée que WorkingPaper : un admin ouvre un appel, les candidats y répondent.
const trimmed = { type: String, trim: true, default: "" };

const fellowshipCallSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    cohortYear: { type: Number, required: true },
    // Description du fellow recherché : affichée en tête de l'appel.
    fellowDescription: trimmed,

    // Le texte de présentation du programme (objectifs, public, architecture, processus)
    // est identique d'un appel à l'autre : il vit dans la page Bourse, pas dans l'appel.
    // Thèmes : texte libre, pas une liste fermée.
    themes: trimmed,

    opensAt: { type: Date, required: true },
    deadline: { type: Date, required: true },

    // Limites annoncées aux candidats (le poids est contrôlé côté serveur).
    maxPages: { type: Number, default: 10 },

    // Brouillon tant que non publié : invisible du public.
    isPublished: { type: Boolean, default: false },

    // PDF des conditions de l'appel, téléchargeable par tous.
    conditionsPdf: {
      originalName: String,
      storedPath: String,
      mimetype: String,
      size: Number,
    },

    contactEmail: { type: String, trim: true, default: "info@aegc-web.org" },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

fellowshipCallSchema.virtual("applicationsCount", {
  ref: "FellowshipApplication",
  localField: "_id",
  foreignField: "call",
  count: true,
});

fellowshipCallSchema.set("toJSON", { virtuals: true });
fellowshipCallSchema.set("toObject", { virtuals: true });

export default mongoose.model("FellowshipCall", fellowshipCallSchema);

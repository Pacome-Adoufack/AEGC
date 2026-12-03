import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import { config } from "../config/env.js";
import { sendEmail } from "../services/smtp.js";
import { sendMail } from "../services/mailer.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// Champs du profil que la personne peut modifier elle-même. Le courriel, le
// rôle et le mot de passe n'en font pas partie.
const EDITABLE_PROFILE_FIELDS = [
  "name",
  "firstName",
  "gender",
  "telefonNummer",
  "country",
  "city",
  "university",
];

// Profil du membre connecté, pour préremplir les formulaires.
router.get("/api/user/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("firstName name university").lean();
    if (!user) return res.status(404).json({ error: "Utilisateur non trouvé" });
    res.json({ user: { firstName: user.firstName, name: user.name, university: user.university } });
  } catch {
    res.status(500).json({ error: "Erreur serveur" });
  }
});

// Mise à jour du profil par son propriétaire.
// findByIdAndUpdate et non user.save() : save() revaliderait tout le document
// et échouerait pour les anciens comptes dont un champ est aujourd'hui requis.
router.put("/api/user/profile", authMiddleware, async (req, res) => {
  const updates = {};
  for (const field of EDITABLE_PROFILE_FIELDS) {
    const value = req.body[field];
    if (typeof value !== "string" || !value.trim()) {
      return res.status(400).json({ error: `Champ requis : ${field}` });
    }
    updates[field] = value.trim();
  }

  try {
    const user = await User.findByIdAndUpdate(req.user.id, { $set: updates }, { new: true });
    if (!user) return res.status(404).json({ error: "Utilisateur non trouvé" });

    res.json({
      message: "Profil mis à jour",
      user: {
        id: user._id,
        name: user.name,
        firstName: user.firstName,
        email: user.email,
        country: user.country,
        city: user.city,
        telefonNummer: user.telefonNummer,
        gender: user.gender,
        university: user.university,
        role: user.role || "user",
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Register - Inscription publique (crée un USER par défaut)
router.post("/register", async (req, res) => {
  const {
    name,
    firstName,
    email,
    gender,
    telefonNummer,
    country,
    city,
    university,
    password,
  } = req.body;

  if (
    !name ||
    !firstName ||
    !email ||
    !gender ||
    !telefonNummer ||
    !country ||
    !city ||
    !university ||
    !password
  ) {
    return res.status(400).json({ error: "Tous les champs sont requis" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      firstName,
      email,
      gender,
      telefonNummer,
      country,
      city,
      university,
      password: hashedPassword,
      role: "user", // Par défaut
      // Case à cocher du formulaire. Non cochée = refus explicite, enregistré
      // comme tel : la personne a été sollicitée et a dit non.
      newsletterOptIn: req.body.newsletterOptIn === true || req.body.newsletterOptIn === "true",
      newsletterOptInAt: new Date(),
      newsletterToken: crypto.randomBytes(24).toString("hex"),
    });

    sendMail({
      to: user.email,
      subject: "Bienvenue à l'AEGC",
      heading: "Bienvenue à l'AEGC",
      firstName: user.firstName,
      paragraphs: ["Votre compte a bien été créé. Vous pouvez dès maintenant vous connecter, déposer une candidature ou une soumission, et devenir membre depuis votre espace."],
      link: { path: "/login", label: "me connecter" },
    });

    res.status(201).json({
      message: "Utilisateur créé avec succès",
      user: {
        name: user.name,
        firstName: user.firstName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email et mot de passe requis" });
  }

  try {
    const user = await User.findOne({ email: email });
    if (!user) {
      return res.status(401).json({ error: "Utilisateur non trouvé" });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "Identifiants invalides" });
    }

    // Inclure le rôle dans le token JWT
    const payload = {
      id: user._id,
      role: user.role || "user", // Compatibilité
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET_KEY);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        firstName: user.firstName,
        email: user.email,
        country: user.country,
        city: user.city,
        telefonNummer: user.telefonNummer,
        gender: user.gender,
        university: user.university,
        role: user.role || "user",
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Forgot Password
router.post("/forgot-password", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "E-Mail requis" });
  }
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: "Utilisateur non trouvé" });
    }

    const resetPasswordToken = crypto.randomBytes(32).toString("hex");
    const resetPasswordExpires = Date.now() + 1000 * 60 * 60 * 24; // 24h
    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpires = resetPasswordExpires;
    // Sans revalidation : un ancien compte aurait un champ aujourd'hui requis
    // manquant, et save() refuserait d'enregistrer le jeton.
    await user.save({ validateBeforeSave: false });

    await sendEmail({
      to: user.email,
      subject: "Réinitialiser le mot de passe",
      html: `
          <div style="font-family: 'Helvetica Neue', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; background-color: #ffffff; border: 1px solid #e0e0e0; border-radius: 12px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);">
            <h1 style="color: #2d3e50; text-align: center; font-size: 24px; font-weight: 600; margin-bottom: 20px;">
              Réinitialiser le mot de passe
            </h1>
            <p style="color: #333333; font-size: 16px; line-height: 1.6; text-align: center; margin-bottom: 20px;">
              Tu as demandé à ce que ton mot de passe soit réinitialisé. Veuillez cliquer sur le bouton ci-dessous pour réinitialiser votre mot de passe :
            </p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${config.frontendUrl}/passwort-reset/${resetPasswordToken}"
                style="background-color: #4CAF50; color: white; padding: 14px 32px; text-decoration: none; font-size: 18px; font-weight: 600; border-radius: 8px; display: inline-block; transition: background-color 0.3s;">
                Réinitialiser le mot de passe
              </a>
            </div>
            <p style="color: #555555; font-size: 14px; line-height: 1.4; text-align: center;">
                Si vous n'avez pas demandé cette réinitialisation, vous pouvez ignorer cet e-mail. Votre mot de passe ne sera pas modifié.
            </p>
            <footer style="text-align: center; font-size: 12px; color: #999999; margin-top: 40px;">
              <p style="margin: 0;">© 2026 AEGC. Tous droits réservés.</p>
            </footer>
          </div>
        `,
    });
    res.status(200).json({ message: "E-Mail de réinitialisation envoyé" });
  } catch (error) {
    console.error("Erreur de réinitialisation:", error);
    res.status(500).json({
      error: "Une erreur est survenue. Veuillez réessayer plus tard.",
    });
  }
});

// Reset Password
router.post("/reset-password/:token", async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: "Mot de passe requis" });
  }
  if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(password)) {
    return res.status(400).json({
      error: "Le mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.",
    });
  }
  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ error: "Token invalide ou expiré" });
    }

    user.password = await bcrypt.hash(password, 10);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save({ validateBeforeSave: false });
    res.status(200).json({ message: "Mot de passe réinitialisé avec succès" });
  } catch (error) {
    console.error("Erreur:", error);
    res.status(500).json({ error: "Erreur serveur interne" });
  }
});

// Vérifier la validité du token
router.get("/reset-password/:token", async (req, res) => {
  const { token } = req.params;
  try {
    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) {
      return res.status(400).json({ error: "Token invalide ou expiré" });
    }
    res.status(200).json({ message: "Token valide" });
  } catch (error) {
    console.error("Erreur:", error.message);
    res.status(500).json({ error: "Erreur serveur interne" });
  }
});

export default router;

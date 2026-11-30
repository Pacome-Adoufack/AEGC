import React, { lazy, Suspense, useState, useEffect } from "react";
import "./styles/App.css";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastProvider } from "./components/common/Toast.jsx";
import Header from "./components/common/Header.jsx";
import Footer from "./components/common/Footer.jsx";
import { LEGACY_PATHS } from "./data/boardMembers";
import NewsletterConsentBanner from "./components/common/NewsletterConsentBanner";
const Unsubscribe = lazy(() => import("./components/pages/Unsubscribe.jsx"));

// Pages
const Home = lazy(() => import("./components/pages/Home.jsx"));
const About = lazy(() => import("./components/pages/About.jsx"));
const Research = lazy(() => import("./components/pages/Research.jsx"));
const JournalsView = lazy(() => import("./components/pages/JournalsView.jsx"));
const Programmation = lazy(() => import("./components/pages/Programmation.jsx"));
const Contact = lazy(() => import("./components/pages/Contact.jsx"));
const Subscribe = lazy(() => import("./components/pages/Subscribe.jsx"));
const Seminar = lazy(() => import("./components/pages/Seminar.jsx"));
const Picture = lazy(() => import("./components/pages/Picture.jsx"));
const OrgChart = lazy(() => import("./components/pages/OrgChart.jsx"));
const Ethics = lazy(() => import("./components/pages/Ethics.jsx"));
const AllAnnouncements = lazy(() => import("./components/pages/AllAnnouncements.jsx"));
const Faq = lazy(() => import("./components/pages/Faq.jsx"));
const Development = lazy(() => import("./components/pages/Development.jsx"));
const Formation = lazy(() => import("./components/pages/Formation.jsx"));
const FormationsCard = lazy(() => import("./components/pages/FormationsCard.jsx"));
const Price = lazy(() => import("./components/pages/Price.jsx"));
const UserProfile = lazy(() => import("./components/pages/UserProfile.jsx"));
const InfoPersonelle = lazy(() => import("./components/pages/InfoPersonelle.jsx"));
const DevDashboard = lazy(() => import("./components/pages/DevDashboard.jsx"));
const AdminDashboard = lazy(() => import("./components/pages/AdminDashboard.jsx"));
const SubmissionForm = lazy(() => import("./components/pages/SubmissionForm.jsx"));
const MySubmissions = lazy(() => import("./components/pages/MySubmissions.jsx"));
const AdminWorkingPapers = lazy(() => import("./components/pages/AdminWorkingPapers.jsx"));
const SubmissionResubmit = lazy(() => import("./components/pages/SubmissionResubmit.jsx"));

// Bourse (named export)
const BourseModule = lazy(() => import("./components/pages/Bourse.jsx").then((m) => ({ default: m.Bourse })));

// Auth
const Register = lazy(() => import("./components/auth/Register.jsx"));
const Login = lazy(() => import("./components/auth/Login.jsx"));
const ForgotPassword = lazy(() => import("./components/auth/ForgotPassword.jsx"));
const ResetPassword = lazy(() => import("./components/auth/ResetPassword.jsx"));

// Reservations
const Reservation = lazy(() => import("./components/reservations/Reservation.jsx"));
const ReservationFormation = lazy(() => import("./components/reservations/ReservationFormation.jsx"));

// Reviews
const Review = lazy(() => import("./components/reviews/Review.jsx"));
const JanuarReview = lazy(() => import("./components/reviews/JanuarReview.jsx"));
const MaiReview = lazy(() => import("./components/reviews/MaiReview.jsx"));
const DecemberReview = lazy(() => import("./components/reviews/DecemberReview.jsx"));

// Membership
const MesFormationsReservees = lazy(() => import("./components/membership/MesFormationsReservees.jsx"));
const MesActivitesReservees = lazy(() => import("./components/membership/MesActivitesReservees.jsx"));
const MembershipPayment = lazy(() => import("./components/membership/MembershipPayment.jsx"));
const MembershipSuccess = lazy(() => import("./components/membership/MembershipSuccess.jsx"));

// Working papers
const WorkingPapersMain = lazy(() => import("./components/working-papers/WorkingPapersMain.jsx"));
const WorkingPaperDetail = lazy(() => import("./components/working-papers/WorkingPaperDetail.jsx"));
const WorkingPapersHistory = lazy(() => import("./components/working-papers/WorkingPapersHistory.jsx"));

// Members
const MemberProfile = lazy(() => import("./components/pages/MemberProfile.jsx"));

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    // Les anciennes versions gardaient ici les mots de passe en clair : on les efface.
    localStorage.removeItem("savedCredentials");
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  return (
    <ToastProvider>
      <div className="app-layout">
        <Router>
          <div className="app-container">
            <Header isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />
            <Suspense fallback={<div style={{ padding: "2rem", textAlign: "center" }}>Chargement...</div>}>
              <Routes>
                <Route path="/" element={<Home setIsLoggedIn={setIsLoggedIn} />} />
                <Route path="/desinscription/:token" element={<Unsubscribe />} />
                <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />
                <Route path="/home" element={<Home isLoggedIn={isLoggedIn} />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgotpassword" element={<ForgotPassword />} />
                <Route path="/passwort-reset/:token" element={<ResetPassword />} />
                <Route path="/research" element={<Research />} />
                <Route path="/about" element={<About />} />
                <Route path="/reservation/:activityId" element={<Reservation />} />
                <Route path="/journal view" element={<JournalsView />} />
                <Route path="/review" element={<Review />} />
                <Route path="/review/:janvier" element={<JanuarReview />} />
                <Route path="/review/:mai" element={<MaiReview />} />
                <Route path="/review/:décembre" element={<DecemberReview />} />
                <Route path="/programmation" element={<Programmation />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/subscribe" element={<Subscribe />} />
                <Route path="/seminaire" element={<Seminar />} />
                <Route path="/picture" element={<Picture />} />
                <Route path="/organigrame" element={<OrgChart />} />
                <Route path="/organigrame/:slug" element={<MemberProfile />} />
                {Object.entries(LEGACY_PATHS).map(([from, slug]) => (
                  <Route key={from} path={from} element={<Navigate to={`/organigrame/${slug}`} replace />} />
                ))}
                <Route path="/ethique" element={<Ethics />} />
                <Route path="/actualites" element={<AllAnnouncements />} />
                <Route path="/questionnaire" element={<Faq />} />
                <Route path="/development" element={<Development />} />
                <Route path="/formations" element={<Formation />} />
                <Route path="/price" element={<Price />} />
                <Route path="/bourse" element={<BourseModule />} />
                <Route path="/userprofile" element={<UserProfile />} />
                <Route path="/formations-details/:formationId" element={<FormationsCard />} />
                <Route path="/inscription-formation/:formationId" element={<ReservationFormation />} />
                <Route path="/informations personnelles" element={<InfoPersonelle />} />
                <Route path="/appercu des formations" element={<MesFormationsReservees />} />
                <Route path="/appercu des webinaires" element={<MesActivitesReservees />} />
                <Route path="/dev-dashboard" element={<DevDashboard />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="/membership/payment" element={<MembershipPayment />} />
                <Route path="/membership/success" element={<MembershipSuccess />} />
                <Route path="/working-papers" element={<WorkingPapersMain />} />
                {/* Avant /:id, sinon « history » serait pris pour un identifiant d'appel. */}
                <Route path="/working-papers/history" element={<WorkingPapersHistory />} />
                <Route path="/working-papers/:id" element={<WorkingPaperDetail />} />
                <Route path="/working-papers/:id/submit" element={<SubmissionForm />} />
                <Route path="/fellowship" element={<Navigate to="/bourse" replace />} />
                <Route path="/mes-candidatures-aref" element={<Navigate to="/my-submissions" replace />} />
                <Route path="/my-submissions" element={<MySubmissions />} />
                <Route path="/my-submissions/:id/resubmit" element={<SubmissionResubmit />} />
                <Route path="/admin/working-papers" element={<AdminWorkingPapers />} />
                <Route path="/dispatcher/working-papers" element={<AdminWorkingPapers />} />
              </Routes>
              {/* Dans Suspense : masqué tant que la page charge. */}
              {isLoggedIn && <NewsletterConsentBanner />}
            </Suspense>
          </div>
        </Router>
        <Footer />
      </div>
    </ToastProvider>
  );
}

export default App;

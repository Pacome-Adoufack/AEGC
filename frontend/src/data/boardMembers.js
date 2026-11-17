// Membres du bureau exécutif : source unique de l'organigramme et des pages de profil.
// Pour ajouter ou modifier un membre, on ne touche qu'à ce fichier (+ une photo dans src/assets).
// `bio` : texte brut, un retour à la ligne = un nouveau paragraphe, **gras** possible.
// `cv` : lien du CV, ou null pour ne pas afficher le bouton.
import photo0 from "../assets/president image.png";
import photo1 from "../assets/vice president.png";
import photo2 from "../assets/sg.png";
import photo3 from "../assets/tresorier.png";
import photo4 from "../assets/commissaire image.png";
import photo5 from "../assets/rh.png";
import photo6 from "../assets/communication.jpeg";
import photo8 from "../assets/relation exterieure.jpeg";
import photo9 from "../assets/administrative.png";
import photo10 from "../assets/censeurOne.png";
import photo11 from "../assets/censeur two.png";
import cvBalla from "../assets/balla cv.pdf?url";
import photo12 from "../assets/conseiller one.png";
import photo13 from "../assets/conseiller two.png";

export const BOARD_MEMBERS = [
  {
    slug: "president",
    role: "president",
    pole: null,
    name: "Aristide Merlin Ngono",
    title: { fr: "PhD en Économie de la santé", en: "PhD in Health Economics" },
    photo: photo0,
    cv: "/pdf/CV_Aristide_Ngono__ (3).pdf",
    bio: "Dr Aristide Merlin Ngono est docteur en économie mathématique, spécialisé en économie de la santé. Il a soutenu sa thèse à l'Université de Dschang (Cameroun) sur le thème : Les effets des mesures de lutte contre la COVID-19 sur la résilience économique des pays d'Afrique subsaharienne. Il est actuellement chercheur au Centre d'Études et de Recherches en Économie et Gestion (CEREG), et président de l'Association des Économistes et Gestionnaires du Cameroun (AEGC). Ses travaux portent principalement sur l'économie de la santé, la résilience économique, les politiques publiques en contexte pandémique, les inégalités d'accès aux soins et l'impact institutionnel sur le développement. Il est également impliqué dans plusieurs projets de recherche internationaux, notamment un programme franco-roumain sur l'accès aux soins en Europe, et un partenariat scientifique entre la France, le Portugal et le Cameroun sur la réponse à la crise COVID-19. Lauréat de plusieurs prix et bourses (bourse COIMBRA, Erasmus Mundus, concours de la meilleure thèse en économie d'Afrique centrale), Dr Ngono a été chercheur invité dans plusieurs institutions académiques, dont l'Université de Poitiers (France), l'ENSAE d'Abidjan (Côte d'Ivoire), et a récemment participé à des conférences internationales en France, aux États-Unis et en Afrique. Parallèlement à ses activités de recherche, il enseigne l'analyse économique appliquée et les techniques quantitatives. Il intervient régulièrement comme formateur sur des logiciels, notamment ceux de conception et d'analyse de données (Stata, SPSS, R-Studio, Python, Eviews, NVIVO, SmartPLS, Kobotoolbox, Google Forms).\nCoordonnées : Tél. : 0684215039 / 237697881782\naristidemerlin1994@gmail.com",
  },
  {
    slug: "vice-president",
    role: "vicePresident",
    pole: null,
    name: "Daave Franklin MVOGO II OSSEDE",
    title: { fr: "PhD en analyse de politiques économiques", en: "PhD in Economic Policy Analysis" },
    photo: photo1,
    cv: null,
    bio: "Daave Franklin MVOGO II OSSEDE est un chercheur en économie, titulaire d'un doctorat PhD obtenu à l'université de Dschang (à l'ouest Cameroun) option: analyse des politiques économiques. Il analyse dans sa thèse l'effet du développement financier sur l'entrepreneuriat dans les pays en développement se situant dans un dualisme entre l'entrepreneuriat d'opportunité et l'entrepreneuriat de nécessité. Dès lors, ses travaux de recherche portent sur l'économie du développement en général, et sur l'entrepreneuriat en particulier. Son objectif est d'amener les pays en développement à booster leur production nationale au moyen de certains instruments économiques, afin d'assurer la consommation interne et accroitre la compétitivité internationale. Outre ses recherches, il est actuellement enseignant assistant à l'Institut Universitaire Siantou (IUS) où il concilie recherche, enseignement et tâches administratives. Grâce à son grand amour pour la recherche et sa passion à la promouvoir dans son pays et dans l'ensemble des pays africains, il est également vice-président de l'Association des Economistes et Gestionnaires du Cameroun (AEGC). Avec toute l'équipe, il travaille en étroite collaboration valorisant ainsi la recherche à partir de plusieurs activités qu'organise l'association. Il a aussi travaillé au sein du gouvernement où il a exercé en qualité de chargé des études économétriques au cabinet du Ministère des petites et Moyennes Entreprises, de l'Economie Sociale et de l'Artisanat (MINPEMEESA).",
  },
  {
    slug: "secretary-general",
    role: "secretaryGeneral",
    pole: null,
    name: "Blaise BEYENE ONDOUA",
    title: { fr: "PhD en Économie mathématique", en: "PhD in Mathematical Economics" },
    photo: photo2,
    cv: "/pdf/CV ONDOUA BEYENE Blaise.pdf",
    bio: "Économiste-statisticien et Data Analyst, Blaise ONDOUA BEYENE est titulaire d'un Doctorat (PhD) en économie mathématique, statistique et économétrie, avec une formation d'Analyste Statisticien (AS) acquise à l'Institut Sous régional de Statistique et d'Economie Appliquée (ISSEA). Il est passionné par les problématiques de développement socio-économique, de durabilité et d'évaluation d'impact. Auteur de plus de dix-sept articles scientifiques publiés dans des revues internationales à comité de lecture, il a développé une expertise reconnue en data mining, text mining, web mining, analyse causale et modélisation économétrique avancée, notamment à partir d'approches paramétriques et non paramétriques et à inférence causale. Ses compétences en statistique couvrent l'ensemble du cycle de production statistique, de la planification et la conception d'outils de collecte (quantitatifs et qualitatifs), jusqu'au traitement et à l'analyse avancée des données à l'aide de logiciels spécialisés tels que Stata, R, SPSS, Python, Nvivo et SQL. Il mobilise ces compétences et celle de chercheur pour produire des Policy briefs clairs et orientés vers l'action, accessibles aux décideurs des organisations. Consultant expert en montage, suivi et évaluation de projets humanitaires et de développement, Blaise ONDOUA BEYENE maîtrise également la gestion stratégique de projets, la mobilisation de ressources, le suivi-évaluation, ainsi que la communication scientifique et organisationnelle, essentielle à la prise de décision et à la valorisation des résultats. Il a contribué à de nombreux projets financés par des bailleurs de fonds et mis en œuvre par des organisations nationales et internationales telles que le PNUD, UNICEF, CERAPE, PNDP et la Fondation Tri-National de la Sangha (FTNS). Blaise ONDOUA BEYENE met ses compétences au service des institutions, organisations et centres de recherche qui souhaitent renforcer leur capacité analytique, évaluer l'impact de leurs interventions et concevoir des solutions durables et inclusives.",
  },
  {
    slug: "treasurer",
    role: "treasurer",
    pole: "poleFinance",
    name: "Inès Pérolde ZEH",
    title: { fr: "PhD en économie des ressources humaines", en: "PhD in Human Resource Economics" },
    photo: photo3,
    cv: "/pdf/CVZEH June 2025_105451.pdf",
    bio: "Inès Pérolde ZEH est enseignante à l'Université de Bertoua, Cameroun. Après l'obtention d'une licence en Monnaie, Banque et Finance à l'Université de Yaoundé 2, elle obtient un Master 2 en Economie des Ressource Humaines (Nouveau Programme de Troisième Cycle Interuniversitaire-NPTCI CCCO Bénin 2016) et un PhD dans la même option (African Economic Research Consortium-AERC, Kenya) à travers le programme de PhD Collaboratif. Lors de sa formation JFE (AERC, Kenya 2018), elle se spécialise en Economie du Développement et en Econométrie. Ses domaines d'intérêt actuels sont le genre en relation avec l'économie agricole, la microéconométrie du développement mais pas que. Elle est responsable du Département de Microéconomie de l'AEGC.",
  },
  {
    slug: "auditor",
    role: "auditor",
    pole: "poleFinance",
    name: "Jean Patrick Ulrich MANY AYISSI",
    title: { fr: "Maître en Ingénierie Économique et Financière", en: "Master in Economic and Financial Engineering" },
    photo: photo4,
    cv: "/pdf/CV Many (2).pdf",
    bio: "MANY Patrick est un Ingénieur Économiste et Financier. Il a soutenu son mémoire à l'Université de Yaoundé 2 SOA (Cameroun) sur le thème : Effets de la culture sur le capital humain et la croissance économique en Afrique subsaharienne . Il est actuellement commissaire aux comptes de l'Association des Économistes et Gestionnaires du Cameroun (AEGC). Ses travaux portent principalement sur les industries culturelles et créatives ainsi que les risques bancaires. Il a récemment participé à la 1er édition des olympiades du marché financier d'Afrique Centrale organisée par la Commission de surveillance des marchés financiers d'Afrique Centrale (COSUMAF) au Cameroun. Parallèlement à ses activités de recherche, il intervient régulièrement dans les activités de la Conférence Banque Finance (Cobaf) du côté de l'université Catholique d'Afrique Centrale. Il est également créateur de visuels (flyers, spot vidéo, affiches …).\nCoordonnées: (+237) 656367040\nmany_patrick@yahoo.com",
  },
  {
    slug: "hr-manager",
    role: "hrManager",
    pole: "poleFinance",
    name: "Cyril Pierre Kinfack",
    title: { fr: "PhD(s) en Sciences et techniques de Gestion", en: "PhD candidate in Management Science and Techniques" },
    photo: photo5,
    cv: "/pdf/CURRICULUM VITAE Pierre Cyrille KINFACK-1.pdf",
    bio: "Pierre Cyrille KINFACK est doctorant en Gestion des Ressources Humaines à l'Université de Yaoundé II, spécialisé dans les thématiques du management humain, des TIC et du télétravail. Sa thèse porte sur le lien entre télétravail et bien-être au travail dans le contexte des universités camerounaises. Il cumule une solide expérience académique et professionnelle : plus de cinq années d'enseignement (IPES et université), l'encadrement d'étudiants (rapports de stage, mémoires), et des fonctions de direction académique et administrative à l'ISAAPE. Son expertise s'étend également à l'analyse de données qualitatives (Nvivo, Maxqda). Auteur et co-auteur de plusieurs publications scientifiques dans le domaine du management public, du télétravail et de la transformation organisationnelle, il est membre actif de laboratoires et réseaux de recherche tels que ERMASMOP-Afrique, LaReMap et CEDIMES. Doté d'un sens du contact, d'une forte capacité d'adaptation et de rigueur scientifique, il allie compétences en gestion académique, recherche scientifique et management organisationnel.",
  },
  {
    slug: "communications",
    role: "communications",
    pole: "poleCommunication",
    name: "Erwan VOUNDI",
    title: { fr: "Étudiant chercheur et analyste financier", en: "Research student and financial analyst" },
    photo: photo6,
    cv: "/pdf/CV Erwan Voundi .pdf",
    bio: "Étudiant chercheur et Analyste financier Erwan Voundi est une jeune professionnel du secteur de la finance. Passionné de l'analyse des données et de la Business intelligence,Erwan est un économiste junior à l'association des Économistes et gestionnaires du Cameroun en tant que Responsable de la communication..",
  },
  {
    slug: "projects",
    role: "projects",
    pole: "poleCommunication",
    name: "Léopold DJEUDJANG TEUNKWA",
    title: { fr: "Ingénieur économiste et financier, expert en analyse et évaluation des projets", en: "Economic and financial engineer, project analysis and evaluation expert" },
    photo: null,
    cv: "/pdf/CV_DJEUDJANG_TEUNKWA_LEOPOLD_Juin_2025.pdf",
    bio: "",
  },
  {
    slug: "external-relations",
    role: "externalRelations",
    pole: "poleCommunication",
    name: "Marius Parfait Tebou Tedong",
    title: { fr: "Pricing actuary P&C, data analyst", en: "P&C pricing actuary, data analyst" },
    photo: photo8,
    cv: "/pdf/CV_tebou Marius.pdf",
    bio: "Actuaire qualifié et membre de l'Institut des Actuaires de Belgique (IA|BE), je suis diplômé en sciences actuarielles de l'Université libre de Bruxelles (ULB). Actuellement Risk Underwriting Officer chez AXA Partners, j'interviens sur les sujets techniques et de gouvernance liés à la tarification, à la souscription et à la performance des portefeuilles. Passionné par l'analyse de données et la modélisation actuarielle, j'ai développé une expertise approfondie en pricing P&C (Automobiles, habitations, etc...), en machine learning, en deep learning et en suivi de la rentabilité technique grâce à mes expériences précédentes chez Allianz BeNeLux et dans divers projets analytiques. Mon approche conjugue rigueur technique, sens des affaires et capacité à vulgariser les concepts actuariels pour un public non technique.",
  },
  {
    slug: "administrative-affairs",
    role: "administrativeAffairs",
    pole: "poleCommunication",
    name: "Raphael ELOUNDOU NGONO",
    title: { fr: "Magistrat des Comptes", en: "Judge at the Audit Court" },
    photo: photo9,
    cv: null,
    bio: "Raphael ELOUNDOU NGONO est Magistrat, diplômé de l'École Nationale d'Administration et de Magistrature (ENAM). Il a d'abord été chercheur à la Direction de Recherche et des Investissements à Afriland First Bank avant d'intégrer L'ENAM en 2017. Titulaire de deux (02) Master 2, un en Ingénierie Economique et Financière obtenu à l'Université de Yaoundé 2- SOA et l'autre en Droit, Economie et Finance obtenu à l'Université de Rennes 1 en France. Il est l'auteur de 03 ouvrages de qualité à savoir : Finances publiques publié en 2020, Le Baobab en Economie aux concours d'entrée dans les grandes écoles publié en 2022 et Les Grandes Questions Contemporaines en culture générale publié 2024. Actuellement étudiant en Gestion des Politiques Economiques à l'Université de Clermont Ferrand. Avec son engouement, son amour pour le travail bien fait et sa passion pour l'économie et les finances publiques, il est moniteur dans divers groupes de préparation aux concours d'entrée à l'ENAM, à l'EMIA, à l'ENSET et à la NASLA.",
  },
  {
    slug: "censor-1",
    role: "censorMain",
    pole: "poleCouncil",
    name: "Dr Salim Yazid Hamed",
    title: { fr: "Docteur en sciences économiques, option ingénierie économique et financière", en: "PhD in Economics, Economic and Financial Engineering" },
    photo: photo10,
    cv: null,
    bio: "**Yazid Hamed Salim** est docteur en sciences économiques, option ingénierie économique et financière, diplômé de l'Université de Yaoundé II. Sa thèse de doctorat, intitulée « Essais sur la finance islamique dans les pays membres de l'Organisation de la Coopération Islamique (OCI) », porte sur les déterminants de la performance des banques islamiques, l'impact des financements islamiques sur la croissance économique, ainsi que leur rôle dans la réduction des inégalités. Chercheur en économie appliquée et en finance, ses travaux s'articulent autour de la finance islamique, de la gouvernance bancaire, des politiques de développement financier dans les pays de l'OCI, ainsi que des enjeux institutionnels et éthiques liés à l'intégration des principes de la charia dans les systèmes financiers contemporains. Auteur de plusieurs publications scientifiques, il est également engagé dans la formation aux outils d'analyse et de traitement des données économiques et sociales, notamment les logiciels Stata, SPSS, EViews, R, et Kobotoolbox. En parallèle de ses activités de recherche, il occupe la fonction de censeur au sein de l'Association des Économistes et Gestionnaires du Cameroun (AEGC), où il œuvre pour la promotion de l'analyse économique rigoureuse et le renforcement des capacités des jeunes chercheurs.\nTèl:+237 696 076 012 / +237 670 111 189\nhamedyazid1992@gmail.com",
  },
  {
    slug: "censor-2",
    role: "censorDeputy",
    pole: "poleCouncil",
    name: "Gaëtan Aime BALLA MEKONGO",
    title: { fr: "Maître en Ingénierie Économique et Financière", en: "Master in Economic and Financial Engineering" },
    photo: photo11,
    cv: cvBalla,
    bio: "**M BALLA MEKONGO Gaëtan Aime** est maître en ingénierie économie et financière,soutenue à l'université de Yaoundé 2 soa (Cameroun) et en partenariat avec l'université de Rennes (France) sur l'impact de l'innovation financière sur la croissance économique en zone CEMAC: une spécification du modèle de PAGANO. il est un jeune entrepreneur et membre de l'association des économistes et gestionnaires du Cameroun (AEGC) Coordonnées\nTel:237 697258504\nMail:\nMekongogaetan@gmail.com\nGaetanmekongo@iCloud.com",
  },
  {
    slug: "advisor-1",
    role: "advisor",
    pole: "poleCouncil",
    name: "Georges NGNOUWAL ELOUNDOU",
    title: { fr: "PhD en Économie mathématique", en: "PhD in Mathematical Economics" },
    photo: photo12,
    cv: null,
    bio: "Georges est chercheur au Centre d'Économie de la Sorbonne et affilié à l'Université de Sorbonne Paris Nord. Il est également enseignant contractuel et chercheur associé à l'institut S4ICE, spécialisé dans les questions d'entrepreneuriat et de politiques économiques durables. Ses travaux portent sur l'impact des technologies de l'information, des réseaux sociaux et des infrastructures sur la croissance, le bien-être, la pauvreté et l'autonomisation, avec un intérêt particulier pour l'entrepreneuriat et l'économie informelle. Il a publié dans des revues internationales sur des sujets comme la pauvreté énergétique, les médias sociaux, l'informalité, et la participation politique des femmes. Son approche allie rigueur empirique et engagement pour des politiques publiques inclusives. Il mobilise des approches quantitatives, qualitative et mixtes rigoureuses et participe à des réseaux de recherche internationaux en faveur de politiques publiques inclusives et durables.",
  },
  {
    slug: "advisor-2",
    role: "advisor",
    pole: "poleCouncil",
    name: "Michèle Pierrette SIGNIN TCHOUPE",
    title: { fr: "PhD student en Sciences de gestion", en: "PhD student in Management Sciences" },
    photo: photo13,
    cv: "/pdf/CV michele.pdf",
    bio: "Michèle Pierrette SIGNIN TCHOUPE est membre et conseiller de l'Association des Économistes et des Gestionnaires du Cameroun. Sa tâche au sein du bureau exécutif consiste à participer à la définition des orientations stratégiques de l'association, intervenir dans l'organisation des activités et des évènements organisés par l'association et enfin contribuer à la mise en place du système de gouvernance de l'association. Elle est également Academic Member de l'European Corporate Governance Institute (ECGI). Elle rédige actuellement une thèse de Doctorat (Ph.D) en cotutelle entre l'Université de Douala au Cameroun et l'Université de Corse Pascal Paoli en France. Ses recherches portent sur la gouvernance d'entreprise et le management africain, en particulier dans les entreprises familiales, les Start-up et les PME. Ses travaux lui ont déjà permis de participer à des colloques au niveau national et international, de prendre part à des projets de recherche dans d'autres universités africaines et de bénéficier d'une bourse de mobilité dans un laboratoire de recherche en France grâce au programme « Pépinière Doctorale en SeGes » en zone CEMAC.",
  },
];

// Ordre et libellés des pôles dans l'organigramme (la direction n'a pas de pôle).
export const POLE_KEYS = ["poleFinance", "poleCommunication", "poleCouncil"];

// Anciennes adresses des pages de profil -> nouvelle adresse.
export const LEGACY_PATHS = {
  "/president": "president",
  "/vice president": "vice-president",
  "/secretaire general": "secretary-general",
  "/tresorier": "treasurer",
  "/commissaire aux comptes": "auditor",
  "/responsable GRH": "hr-manager",
  "/communication one": "communications",
  "/charges des projets": "projects",
  "/relations exterieures": "external-relations",
  "/responsable des affaires administratives et diplomatiques": "administrative-affairs",
  "/censeur one": "censor-1",
  "/censeur two": "censor-2",
  "/conseiller one": "advisor-1",
  "/conseiller two": "advisor-2"
};

export const memberBySlug = (slug) => BOARD_MEMBERS.find((m) => m.slug === slug);
export const profilePath = (member) => `/organigrame/${member.slug}`;

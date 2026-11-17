import { ILOVEPDF_URL } from "../../utils/fellowship";

// Présentation du programme AREF. Ce texte est le même pour tous les appels
// (source : « Guide officiel du programme »). Les dates propres à une cohorte
// ne figurent pas ici : elles sont dans chaque appel.
const OBJECTIVES = [
    "Accompagner individuellement chaque Fellow par un mentor expérimenté, du cadrage de l'idée de recherche jusqu'à la soumission d'un article scientifique.",
    "Renforcer les compétences méthodologiques, en particulier en évaluation d'impact des politiques publiques.",
    "Favoriser la publication d'articles dans des revues reconnues (rang 1 visé, rang 2 au minimum).",
    "Créer un espace de diffusion des résultats à travers les colloques et séminaires de l'AEGC et de ses partenaires.",
    "Constituer un vivier de jeunes chercheurs de haut niveau pour le débat économique et managérial national.",
    "Bâtir un réseau d'anciens Fellows (alumni) actif et solidaire.",
];

const AUDIENCE = [
    "Doctorants inscrits dans une université camerounaise, régionale (CEMAC/CEDEAO) ou de la diaspora.",
    "Titulaires d'un Master de recherche souhaitant construire un premier article scientifique.",
    "Jeunes enseignants-chercheurs ou chercheurs en début de carrière, rattachés à une institution académique ou à un centre de recherche.",
    "Jeunes cadres des administrations publiques, institutions financières ou organisations de développement, porteurs d'un projet de recherche appliquée.",
];

const ARCHITECTURE = [
    ["Format", "Entièrement en ligne : visioconférence, plateforme de suivi, échanges par courriel."],
    ["Durée", "Sept mois : un mois de formation méthodologique intensive, puis six mois de mentorat individualisé."],
    ["Encadrement", "Chaque mentor suit un à deux Fellows, pour garantir la qualité du suivi."],
    ["Financement", "Aucune subvention de recherche. Les Lauréats voient leurs frais de déplacement pris en charge pour présenter leur article au workshop annuel d'octobre."],
    ["Périodicité", "Une cohorte par an ; les dates de chaque cohorte sont précisées dans l'appel."],
    ["À l'issue", "Attestation de participation pour tous ; distinction de « Lauréat AEGC Research Fellows » pour les articles aboutis présentés au workshop."],
];

const PROCESS = [
    "Consultez la liste des membres du Comité Scientifique habilités à encadrer, avec leurs domaines d'expertise.",
    "Contactez directement le mentor pressenti et présentez-lui brièvement votre projet.",
    "S'il accepte, il vous remet une lettre de recommandation attestant de son engagement pour toute la durée du programme.",
    "Constituez votre dossier complet et déposez-le avant la date de clôture de l'appel.",
    "Phase 1 : présélection sur pièces par le Comité Scientifique.",
    "Phase 2 : audition orale à distance pour les candidats présélectionnés.",
    "Publication de la liste des Fellows retenus ; chaque candidat est informé individuellement.",
];

const DOSSIER = [
    ["Curriculum Vitae", "CV académique et professionnel actualisé, 2 pages maximum : formation, publications, expériences de recherche."],
    ["Lettre de motivation", "Environ une page et demie : parcours, motivation, adéquation du projet avec les thèmes prioritaires."],
    ["Lettre de recommandation", "Émise par le membre du Comité Scientifique contacté, attestant de son accord pour vous encadrer pendant les 7 mois."],
    ["Note de projet de recherche", "5 pages : titre, contexte et problématique, objectifs, hypothèses, contribution attendue, méthodologie, résultats attendus, implications pour les décideurs, calendrier sur les sept mois, références."],
];

const CRITERIA = [
    ["Pertinence thématique", "Adéquation avec les thèmes prioritaires du programme."],
    ["Qualité scientifique", "Clarté de la problématique, solidité des hypothèses, pertinence de la méthodologie."],
    ["Faisabilité", "Projet réalisable en 7 mois avec les moyens d'un candidat non financé."],
    ["Potentiel de publication", "Probabilité raisonnable d'aboutir à un article de rang 1 ou 2."],
    ["Engagement du mentor", "Lettre de recommandation signée, attestant de sa disponibilité."],
    ["Motivation et profil", "Cohérence entre le parcours, la lettre de motivation et le projet."],
];

const List = ({ items }) => (
    <ul className="aref-prog-list">{items.map((t) => <li key={t}>{t}</li>)}</ul>
);

const Facts = ({ rows }) => (
    <dl className="aref-prog-facts">
        {rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
    </dl>
);

// Onglet « Le programme » de la page Bourse.
export default function ProgramOverview({ onSeeCalls }) {
    return (
        <article className="aref-prog">
            <p className="aref-prog-lead">
                <strong>AEGC Research Fellows (AREF)</strong> est un programme de mentorat virtuel de
                l&apos;Association des Économistes et Gestionnaires du Cameroun, destiné aux jeunes chercheurs en
                économie et en gestion. Chaque Fellow est accompagné pendant sept mois par un mentor de son choix,
                membre du Comité Scientifique, pour mener un projet de recherche jusqu&apos;à un article publiable dans
                une revue à comité de lecture.
            </p>

            <nav className="aref-prog-toc" aria-label="Sommaire du programme">
                {[["principe", "Principe"], ["objectifs", "Objectifs"], ["public", "Public cible"], ["architecture", "Architecture"],
                  ["processus", "Candidature"], ["dossier", "Dossier"], ["selection", "Sélection"]].map(([id, label]) => (
                    <a key={id} href={`#aref-${id}`}>{label}</a>
                ))}
            </nav>

            <section id="aref-principe">
                <h3>Principe</h3>
                <p>
                    Le programme est entièrement dématérialisé et n&apos;accorde aucune subvention de recherche : il
                    apporte un accompagnement méthodologique et rédactionnel. Il met en binôme des jeunes chercheurs
                    avec des chercheurs confirmés, dans le but de viser une publication de rang 1 (priorité) ou de rang 2
                    (minimum).
                </p>
            </section>

            <section id="aref-objectifs">
                <h3>Objectifs</h3>
                <p><strong>Objectif général :</strong> renforcer les capacités de recherche des jeunes économistes et
                    gestionnaires camerounais pour produire des connaissances rigoureuses et utiles à l&apos;action
                    publique et à la pratique managériale, et favoriser leur insertion dans les réseaux scientifiques.</p>
                <List items={OBJECTIVES} />
            </section>

            <section id="aref-public">
                <h3>Public cible</h3>
                <p>Le programme s&apos;adresse aux jeunes chercheurs en sciences économiques et en sciences de gestion :</p>
                <List items={AUDIENCE} />
                <p>
                    Il faut disposer d&apos;une idée ou d&apos;un projet de recherche original, non déjà publié, et être
                    prêt à s&apos;investir pleinement pendant sept mois, entièrement à distance.
                </p>
            </section>

            <section id="aref-architecture">
                <h3>Architecture du programme</h3>
                <Facts rows={ARCHITECTURE} />
            </section>

            <section id="aref-processus">
                <h3>Processus de candidature</h3>
                <p>
                    La candidature repose sur un parrainage scientifique : c&apos;est le candidat qui sollicite le mentor
                    de son choix.
                </p>
                <ol className="aref-prog-steps">{PROCESS.map((t) => <li key={t}>{t}</li>)}</ol>
                <p className="aref-prog-note">
                    Aucune candidature n&apos;est examinée sans la lettre de recommandation du mentor : son accord
                    préalable est une condition de recevabilité.
                </p>
            </section>

            <section id="aref-dossier">
                <h3>Composition du dossier</h3>
                <Facts rows={DOSSIER} />
                <p className="aref-prog-note">
                    Les quatre pièces sont regroupées dans un seul fichier PDF, dans l'ordre ci-dessus. Les limites de
                    poids et de pages sont rappelées dans chaque appel. Pour fusionner ou réduire vos PDF, vous pouvez utiliser{" "}
                    <a href={ILOVEPDF_URL} target="_blank" rel="noreferrer">iLovePDF</a>.
                </p>
            </section>

            <section id="aref-selection">
                <h3>Critères et processus de sélection</h3>
                <p>
                    Le Comité Scientifique évalue chaque dossier complet (au moins deux membres, grille commune), puis
                    auditionne les candidats présélectionnés (20 à 30 minutes, à distance). La note d&apos;audition
                    est combinée à celle du dossier pour établir le classement final.
                </p>
                <Facts rows={CRITERIA} />
            </section>

            <div className="aref-prog-cta">
                <button type="button" className="view-button" onClick={onSeeCalls}>
                    Voir les appels et candidater
                </button>
            </div>
        </article>
    );
}

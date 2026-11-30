import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import "../../styles/PortraitLightbox.css";

// Portrait en grand. <dialog> gère la touche Échap, le focus et passe au-dessus de l'en-tête.
export default function PortraitLightbox({ src, caption, onClose }) {
    const { t } = useTranslation();
    const ref = useRef(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog.open) dialog.showModal();
    }, []);

    return (
        // Un clic hors de la photo ferme la fenêtre.
        <dialog ref={ref} className="portrait-lightbox" onClose={onClose} onClick={onClose} aria-label={caption}>
            <figure onClick={(e) => e.stopPropagation()}>
                <img src={src} alt={caption} />
                <figcaption>{caption}</figcaption>
            </figure>
            <button type="button" className="portrait-lightbox-close" onClick={onClose} aria-label={t("organization.closePhoto")}>
                &times;
            </button>
        </dialog>
    );
}

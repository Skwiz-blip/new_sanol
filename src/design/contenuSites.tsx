import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from 'react';
import { EMPLACEMENTS } from '../data/emplacements';
import { PHOTOS, type Photo, type PhotoId } from '../data/photos';
import { SITE, type Telephone } from '../data/site';

/**
 * Ce que le back-office a changé sur ce site : la photo de certains
 * emplacements, et les coordonnées.
 *
 * Le moteur le sert sur /api/contenu-sites. La page prérendue affiche
 * toujours les valeurs du code ; les changements s'appliquent juste
 * après le chargement (depuis la copie gardée par le navigateur, avant le
 * premier affichage, puis depuis le moteur). Si le moteur ne répond pas,
 * le site reste tel qu'il est.
 */
const API = import.meta.env.VITE_API_URL ?? '';
const SITE_ID = 'groupe';
const MEMOIRE = `sanol.contenu.${SITE_ID}`;

type Remplacement = { photo: string } | { media: number; src: string; alt?: string; focus?: string };
type CoordonneesModifiees = Partial<
  Record<'siege' | 'depot' | 'centre' | 'horairesDepot' | 'email' | 'facebook', string>
> & { telephones?: string[] };
type Contenu = { images: Record<string, Remplacement>; coordonnees: CoordonneesModifiees };

const VIDE: Contenu = { images: {}, coordonnees: {} };
const ContenuContexte = createContext<Contenu>(VIDE);

const lire = (brut: unknown): Contenu => {
  const d = (brut ?? {}) as { images?: Record<string, Record<string, Remplacement>>; coordonnees?: CoordonneesModifiees };
  return { images: d.images?.[SITE_ID] ?? {}, coordonnees: d.coordonnees ?? {} };
};

export function ContenuSitesProvider({ children }: { children: ReactNode }) {
  const [contenu, setContenu] = useState<Contenu>(VIDE);

  // Avant le premier affichage : la dernière version connue, sans attendre le réseau.
  useLayoutEffect(() => {
    try {
      const memo = localStorage.getItem(MEMOIRE);
      if (memo) setContenu(lire(JSON.parse(memo)));
    } catch {
      // stockage indisponible : on attend le moteur
    }
  }, []);

  useEffect(() => {
    let vivant = true;
    fetch(`${API}/api/contenu-sites`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null))
      .then((d) => {
        if (!d || !vivant) return;
        setContenu(lire(d));
        try {
          localStorage.setItem(MEMOIRE, JSON.stringify(d));
        } catch {
          // navigation privée : rien à garder
        }
      })
      .catch(() => {});
    return () => {
      vivant = false;
    };
  }, []);

  return <ContenuContexte.Provider value={contenu}>{children}</ContenuContexte.Provider>;
}

/** La photo d'un emplacement, telle qu'elle doit s'afficher maintenant. */
export function resoudrePhoto(place: string, images: Record<string, Remplacement>): { photo: Photo; defaut: Photo } {
  const prevue: PhotoId = EMPLACEMENTS[place]?.photo ?? 'agent';
  const defaut = PHOTOS[prevue];
  const r = images[place];
  if (r && 'photo' in r && r.photo in PHOTOS) return { photo: PHOTOS[r.photo as PhotoId], defaut };
  if (r && 'media' in r && typeof r.src === 'string' && r.src.startsWith('/api/medias/file/')) {
    return { photo: { src: API + r.src, alt: r.alt || defaut.alt, focus: r.focus ?? '50% 50%' }, defaut };
  }
  return { photo: defaut, defaut };
}

export const useImages = () => useContext(ContenuContexte).images;

export function usePhoto(place: string) {
  return resoudrePhoto(place, useImages());
}

const lienTel = (affiche: string) => `tel:${affiche.replace(/[^\d+]/g, '')}`;

/** Les coordonnées affichées : celles du back-office quand elles existent, sinon celles du code. */
export function useCoordonnees() {
  const c = useContext(ContenuContexte).coordonnees;
  const telephones: Telephone[] = c.telephones?.length
    ? c.telephones.map((affiche) => ({ affiche, lien: lienTel(affiche) }))
    : [...SITE.telephones];
  return {
    siege: c.siege || SITE.siege,
    depot: c.depot || SITE.depot,
    centre: c.centre || SITE.centre,
    horairesDepot: c.horairesDepot || SITE.horairesDepot,
    email: c.email || SITE.email,
    facebook: c.facebook || SITE.facebook,
    telephones,
  };
}

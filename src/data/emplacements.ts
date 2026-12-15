import { CHAINE, ENTITES, FORMATS } from './contenu';
import type { PhotoId } from './photos';

/**
 * Les emplacements d'images du site : chaque endroit où une photo s'affiche.
 *
 * C'est la liste que présente le back-office (écran « Images des sites ») :
 * pour chaque emplacement, la photo prévue ici, que l'on peut remplacer par
 * une autre photo du site ou par une image de la médiathèque. Sans choix
 * enregistré, le site affiche la photo prévue ici.
 *
 * Après un ajout ou un changement dans ce fichier, relancer
 * `npm run catalogue-images` à la racine du dépôt : le back-office lit une
 * copie de cette liste.
 */
export type Emplacement = {
  /** La page où l'emplacement se trouve. */
  page: string;
  /** La section, telle qu'on la reconnaît en regardant la page. */
  section: string;
  /** La photo prévue. */
  photo: PhotoId;
  /** Les autres pages qui affichent la même image. */
  aussi?: string[];
};

const AUTRES_PAGES_ENTITES: Record<string, string[]> = {
  'depot-gpl': ['Le Groupe', 'Sanol Gaz', 'Stations-service'],
  'sanol-gaz': ['Le Groupe', 'Dépôt GPL', 'Stations-service'],
  stations: ['Le Groupe', 'Dépôt GPL', 'Sanol Gaz'],
};

const serie = (prefixe: string, page: string, section: string, photos: PhotoId[]): [string, Emplacement][] =>
  photos.map((photo, k) => [`${prefixe}.${k + 1}`, { page, section: `${section}, photo ${k + 1}`, photo }]);

export const EMPLACEMENTS: Record<string, Emplacement> = {
  'accueil.ouverture.1': { page: 'Accueil', section: 'Ouverture, vue 1 : Dépôt GPL', photo: 'sphere' },
  'accueil.ouverture.2': { page: 'Accueil', section: 'Ouverture, vue 2 : Centre Emplisseur', photo: 'sanolGaz' },
  'accueil.ouverture.3': { page: 'Accueil', section: 'Ouverture, vue 3 : Stations-service', photo: 'stationSanol' },
  'accueil.groupe': { page: 'Accueil', section: 'Le Groupe', photo: 'agent' },
  ...Object.fromEntries(
    ENTITES.map((e): [string, Emplacement] => [
      `entite.${e.slug}`,
      { page: 'Accueil', section: `Nos entités : ${e.marque}`, photo: e.photo, aussi: AUTRES_PAGES_ENTITES[e.slug] },
    ]),
  ),
  'chiffres.garanties': { page: 'Accueil', section: 'Le dépôt en chiffres', photo: 'camionSphere', aussi: ['Dépôt GPL'] },
  'trading.graphique': {
    page: 'Accueil',
    section: 'Trading & Supply Chain',
    photo: 'tradingGraphique',
    aussi: ['Trading & Supply Chain'],
  },
  ...Object.fromEntries(
    serie('accueil.galerie.haut', 'Accueil', 'En images, rangée du haut', [
      'sanolGaz',
      'baiesDrone',
      'centreEmplisseur',
      'operateurs',
      'stationSanol',
      'camionsBaies',
      'conduites',
    ]),
  ),
  ...Object.fromEntries(
    serie('accueil.galerie.bas', 'Accueil', 'En images, rangée du bas', [
      'equipeBaies',
      'superette',
      'stationPompiste',
      'raccordement',
      'shopRayons',
      'flexibles',
    ]),
  ),

  'groupe.bandeau': { page: 'Le Groupe', section: 'Bandeau', photo: 'sphere' },
  'groupe.siege': { page: 'Le Groupe', section: 'Le siège', photo: 'siegeHaut' },

  'depot.bandeau': { page: 'Dépôt GPL', section: 'Bandeau', photo: 'sphere' },
  'depot.activite.1': { page: 'Dépôt GPL', section: 'Activités : la réception', photo: 'navireApproche' },
  'depot.activite.2': { page: 'Dépôt GPL', section: 'Activités : le stockage', photo: 'baiesDrone' },
  'depot.activite.3': { page: 'Dépôt GPL', section: 'Activités : la distribution', photo: 'operateurs' },
  ...Object.fromEntries(
    CHAINE.map((c): [string, Emplacement] => [
      `chaine.${c.rang}`,
      { page: 'Dépôt GPL', section: `La chaîne, étape ${c.rang} : ${c.titre}`, photo: c.photo },
    ]),
  ),
  ...Object.fromEntries(
    serie('depot.mosaique', 'Dépôt GPL', 'Mosaïque', ['agent', 'camionsBaies', 'operateurs', 'equipeBaies', 'baies']),
  ),

  'sanolgaz.bandeau': { page: 'Sanol Gaz', section: 'Bandeau', photo: 'sanolGaz' },
  'sanolgaz.emplissage': { page: 'Sanol Gaz', section: 'Le Centre Emplisseur', photo: 'centreEmplisseur' },
  ...Object.fromEntries(
    FORMATS.map((f, k): [string, Emplacement] => [
      `sanolgaz.format.${k + 1}`,
      { page: 'Sanol Gaz', section: `Formats : bouteille de ${f.valeur}`, photo: f.photo },
    ]),
  ),

  'stations.bandeau': { page: 'Stations-service', section: 'Bandeau', photo: 'stationPompiste' },
  'stations.shop.1': { page: 'Stations-service', section: 'Les shops, photo 1', photo: 'superette' },
  'stations.shop.2': { page: 'Stations-service', section: 'Les shops, photo 2', photo: 'shopRayons' },

  'trading.bandeau': { page: 'Trading & Supply Chain', section: 'Bandeau', photo: 'tradingPoste' },

  'contact.bandeau': { page: 'Contact', section: 'Bandeau', photo: 'siege' },

  'transition.accueil': { page: 'Transitions entre pages', section: 'Vers l’accueil', photo: 'agent' },
  'transition.groupe': { page: 'Transitions entre pages', section: 'Vers Le Groupe', photo: 'siegeHaut' },
  'transition.depot': { page: 'Transitions entre pages', section: 'Vers Dépôt GPL', photo: 'baiesDrone' },
  'transition.sanolgaz': { page: 'Transitions entre pages', section: 'Vers Sanol Gaz', photo: 'centreEmplisseur' },
  'transition.stations': { page: 'Transitions entre pages', section: 'Vers Stations-service', photo: 'stationSanol' },
  'transition.trading': { page: 'Transitions entre pages', section: 'Vers Trading & Supply Chain', photo: 'navireQuai' },
  'transition.contact': { page: 'Transitions entre pages', section: 'Vers Contact', photo: 'equipeBaies' },
};

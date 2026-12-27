import { Request, Response } from 'express';
import {
  ajouterNombrePassagers,
  creerMission,
  demarrerMission,
  listerMissions,
  listerMissionsDuChauffeur,
  obtenirMissionParId,
  signalerPanneMission,
  terminerMission
} from './missions.service';
import { ErreurApp } from '../../utils/erreur';
import { RequeteAuthentifiee } from '../../middleware/authentifier';

/** Convertit un paramètre d’URL en identifiant numérique valide. */
function convertirId(valeur: string): number {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErreurApp('Identifiant invalide', 400);
  }
  return id;
}

/** Convertit une valeur en entier, ou lève une erreur. */
function convertirNombre(valeur: unknown): number {
  const nombre = Number(valeur);
  if (!Number.isInteger(nombre)) {
    throw new ErreurApp('Valeur numerique invalide', 400);
  }
  return nombre;
}

/** Lit une chaîne depuis le corps de requête. */
function lireTexte(valeur: unknown): string | undefined {
  return typeof valeur === 'string' ? valeur : undefined;
}

/** Crée une mission après validation des champs obligatoires. */
export async function creerNouvelleMission(req: Request, res: Response): Promise<void> {
  const corps = req.body as Record<string, unknown>;
  const titre = lireTexte(corps.titre);
  const description = lireTexte(corps.description);
  const lieuDepart = lireTexte(corps.lieuDepart);
  const lieuArrivee = lireTexte(corps.lieuArrivee);
  const dateMission = lireTexte(corps.dateMission);
  const heureDepart = lireTexte(corps.heureDepart);
  const statut = lireTexte(corps.statut);
  const latitudeDepart = corps.latitudeDepart;
  const longitudeDepart = corps.longitudeDepart;
  const latitudeArrivee = corps.latitudeArrivee;
  const longitudeArrivee = corps.longitudeArrivee;
  const idChauffeur = corps.idChauffeur;
  const idVehicule = corps.idVehicule;

  if (
    !titre ||
    !description ||
    !lieuDepart ||
    !lieuArrivee ||
    latitudeDepart === undefined ||
    longitudeDepart === undefined ||
    latitudeArrivee === undefined ||
    longitudeArrivee === undefined ||
    !dateMission ||
    !heureDepart ||
    idChauffeur === undefined ||
    idVehicule === undefined
  ) {
    throw new ErreurApp('Tous les champs de la mission sont obligatoires', 400);
  }

  const mission = await creerMission({
    titre,
    description,
    lieuDepart,
    lieuArrivee,
    latitudeDepart: Number(latitudeDepart),
    longitudeDepart: Number(longitudeDepart),
    latitudeArrivee: Number(latitudeArrivee),
    longitudeArrivee: Number(longitudeArrivee),
    dateMission,
    heureDepart,
    idChauffeur: Number(idChauffeur),
    idVehicule: Number(idVehicule),
    statut: typeof statut === 'string' ? statut : undefined
  });

  res.status(201).json({
    message: 'Mission creee',
    mission
  });
}

/**
 * Liste les missions.
 * Un chauffeur ne voit que les siennes ; un admin voit tout.
 */
export async function recupererToutesLesMissions(req: RequeteAuthentifiee, res: Response): Promise<void> {
  const statut = typeof req.query.statut === 'string' ? req.query.statut : undefined;

  if (req.utilisateur?.role === 'chauffeur') {
    const missions = await listerMissionsDuChauffeur(req.utilisateur.id, statut);
    res.json({ missions });
    return;
  }

  const missions = await listerMissions(statut);
  res.json({ missions });
}

/** Renvoie le détail d’une mission (accès restreint pour le chauffeur). */
export async function recupererMission(req: RequeteAuthentifiee, res: Response): Promise<void> {
  const mission = await obtenirMissionParId(convertirId(String(req.params.id)));
  if (!mission) {
    throw new ErreurApp('Mission introuvable', 404);
  }

  if (req.utilisateur?.role === 'chauffeur' && Number(mission.id_chauffeur) !== req.utilisateur.id) {
    throw new ErreurApp('Acces refuse', 403);
  }

  res.json({ mission });
}

/** Démarre une mission pour le chauffeur connecté. */
export async function demarrerMissionControleur(req: RequeteAuthentifiee, res: Response): Promise<void> {
  if (req.utilisateur?.role !== 'chauffeur') {
    throw new ErreurApp('Seul le chauffeur peut demarrer la mission', 403);
  }

  const mission = await demarrerMission(convertirId(String(req.params.id)), req.utilisateur.id);
  res.json({
    message: 'Mission demarree',
    mission
  });
}

/** Termine une mission (administrateur). */
export async function terminerMissionControleur(req: Request, res: Response): Promise<void> {
  const mission = await terminerMission(convertirId(String(req.params.id)));
  res.json({
    message: 'Mission terminee',
    mission
  });
}

/** Enregistre le nombre de passagers pour une mission en cours. */
export async function ajouterPassagersControleur(req: RequeteAuthentifiee, res: Response): Promise<void> {
  if (req.utilisateur?.role !== 'chauffeur') {
    throw new ErreurApp('Seul le chauffeur peut modifier le nombre de passagers', 403);
  }

  const nombrePassagers = convertirNombre((req.body as { nombrePassagers?: unknown }).nombrePassagers);
  if (nombrePassagers <= 0) {
    throw new ErreurApp('Le nombre de passagers doit etre positif', 400);
  }

  const mission = await ajouterNombrePassagers(convertirId(String(req.params.id)), req.utilisateur.id, nombrePassagers);
  res.json({
    message: 'Nombre de passagers enregistre',
    mission
  });
}

/** Signale une panne sur une mission affectée au chauffeur. */
export async function signalerPanneControleur(req: RequeteAuthentifiee, res: Response): Promise<void> {
  if (req.utilisateur?.role !== 'chauffeur') {
    throw new ErreurApp('Seul le chauffeur peut signaler une panne', 403);
  }

  const { motif, description } = req.body as { motif?: string; description?: string };
  if (!motif || !description) {
    throw new ErreurApp('Le motif et la description sont obligatoires', 400);
  }

  const panne = await signalerPanneMission(convertirId(String(req.params.id)), req.utilisateur.id, motif, description);
  res.status(201).json({
    message: 'Panne signalee',
    panne
  });
}

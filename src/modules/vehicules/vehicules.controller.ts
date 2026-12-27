import { Request, Response } from 'express';
import {
  affecterChauffeurAuVehicule,
  ajouterVehicule,
  desactiverVehicule,
  listerVehicules,
  modifierVehicule,
  obtenirVehiculeParId
} from './vehicules.service';
import { ErreurApp } from '../../utils/erreur';

/** Convertit un paramètre d’URL en identifiant numérique valide. */
function convertirId(valeur: string): number {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErreurApp('Identifiant invalide', 400);
  }
  return id;
}

/**
 * Lit l’identifiant chauffeur depuis le corps de requête.
 * Accepte un nombre, null (retrait d’affectation) ou undefined (non fourni).
 */
function lireIdChauffeur(valeur: unknown): number | null | undefined {
  if (valeur === undefined) return undefined;
  if (valeur === null || valeur === '' || valeur === 'null') return null;
  const id = Number(valeur);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErreurApp('Identifiant chauffeur invalide', 400);
  }
  return id;
}

/** Crée un véhicule après validation des champs obligatoires. */
export async function creerVehicule(req: Request, res: Response): Promise<void> {
  const corps = req.body as Record<string, unknown>;
  const marque = typeof corps.marque === 'string' ? corps.marque : undefined;
  const modele = typeof corps.modele === 'string' ? corps.modele : undefined;
  const plaque = typeof corps.plaque === 'string' ? corps.plaque : undefined;
  const typeVehicule = typeof corps.typeVehicule === 'string' ? corps.typeVehicule : undefined;
  const etat = typeof corps.etat === 'string' ? corps.etat : undefined;
  const statut = typeof corps.statut === 'string' ? corps.statut : undefined;
  const capacite = corps.capacite;
  const idChauffeur = lireIdChauffeur(corps.idChauffeur);

  if (!marque || !modele || !plaque || !typeVehicule || capacite === undefined) {
    throw new ErreurApp('Tous les champs du vehicule sont obligatoires', 400);
  }

  const capaciteNombre = Number(capacite);
  if (!Number.isFinite(capaciteNombre) || capaciteNombre <= 0) {
    throw new ErreurApp('La capacite doit etre un nombre positif', 400);
  }

  const vehicule = await ajouterVehicule({
    marque,
    modele,
    plaque,
    typeVehicule,
    capacite: capaciteNombre,
    etat: typeof etat === 'string' ? etat : undefined,
    statut: typeof statut === 'string' ? statut : undefined,
    idChauffeur: idChauffeur === undefined ? null : idChauffeur
  });

  res.status(201).json({
    message: 'Vehicule cree',
    vehicule
  });
}

/** Liste les véhicules, éventuellement filtrés par statut. */
export async function recupererVehicules(req: Request, res: Response): Promise<void> {
  const statut = typeof req.query.statut === 'string' ? req.query.statut : undefined;
  const vehicules = await listerVehicules(statut);
  res.json({ vehicules });
}

/** Renvoie le détail d’un véhicule. */
export async function recupererVehicule(req: Request, res: Response): Promise<void> {
  const vehicule = await obtenirVehiculeParId(convertirId(String(req.params.id)));
  if (!vehicule) {
    throw new ErreurApp('Vehicule introuvable', 404);
  }
  res.json({ vehicule });
}

/** Met à jour un véhicule existant. */
export async function mettreAJourVehicule(req: Request, res: Response): Promise<void> {
  const corps = req.body as Record<string, unknown>;
  const capacite = corps.capacite === undefined ? undefined : Number(corps.capacite);
  const idChauffeur = lireIdChauffeur(corps.idChauffeur);

  if (capacite !== undefined && (!Number.isFinite(capacite) || capacite <= 0)) {
    throw new ErreurApp('La capacite doit etre un nombre positif', 400);
  }

  const vehicule = await modifierVehicule(convertirId(String(req.params.id)), {
    marque: typeof corps.marque === 'string' ? corps.marque : undefined,
    modele: typeof corps.modele === 'string' ? corps.modele : undefined,
    plaque: typeof corps.plaque === 'string' ? corps.plaque : undefined,
    typeVehicule: typeof corps.typeVehicule === 'string' ? corps.typeVehicule : undefined,
    capacite,
    etat: typeof corps.etat === 'string' ? corps.etat : undefined,
    statut: typeof corps.statut === 'string' ? corps.statut : undefined,
    ...(Object.prototype.hasOwnProperty.call(corps, 'idChauffeur') ? { idChauffeur } : {})
  });

  res.json({
    message: 'Vehicule mis a jour',
    vehicule
  });
}

/** Affecte un chauffeur à un véhicule, ou retire l’affectation (idChauffeur = null). */
export async function affecterChauffeur(req: Request, res: Response): Promise<void> {
  const corps = req.body as Record<string, unknown>;
  if (!Object.prototype.hasOwnProperty.call(corps, 'idChauffeur')) {
    throw new ErreurApp('idChauffeur est obligatoire (nombre ou null)', 400);
  }

  const idChauffeur = lireIdChauffeur(corps.idChauffeur);
  const vehicule = await affecterChauffeurAuVehicule(
    convertirId(String(req.params.id)),
    idChauffeur === undefined ? null : idChauffeur
  );

  res.json({
    message: idChauffeur ? 'Chauffeur affecte au vehicule' : 'Affectation retiree',
    vehicule
  });
}

/** Désactive un véhicule (soft delete). */
export async function supprimerVehicule(req: Request, res: Response): Promise<void> {
  const vehicule = await desactiverVehicule(convertirId(String(req.params.id)));
  res.json({
    message: 'Vehicule desactive',
    vehicule
  });
}

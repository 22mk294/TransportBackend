import { Request, Response } from 'express';
import {
  ajouterChauffeur,
  desactiverChauffeur,
  listerChauffeurs,
  modifierChauffeur,
  obtenirChauffeurParId
} from './chauffeurs.service';
import { ErreurApp } from '../../utils/erreur';

/** Convertit un paramètre d’URL en identifiant numérique valide. */
function convertirId(valeur: string): number {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErreurApp('Identifiant invalide', 400);
  }
  return id;
}

/** Crée un chauffeur après validation des champs obligatoires. */
export async function creerChauffeur(req: Request, res: Response): Promise<void> {
  const corps = req.body as Record<string, unknown>;
  const nom = typeof corps.nom === 'string' ? corps.nom : undefined;
  const postnom = typeof corps.postnom === 'string' ? corps.postnom : undefined;
  const prenom = typeof corps.prenom === 'string' ? corps.prenom : undefined;
  const telephone = typeof corps.telephone === 'string' ? corps.telephone : undefined;
  const adresse = typeof corps.adresse === 'string' ? corps.adresse : undefined;
  const email = typeof corps.email === 'string' ? corps.email : undefined;
  const motDePasse = typeof corps.motDePasse === 'string' ? corps.motDePasse : undefined;
  const statut = typeof corps.statut === 'string' ? corps.statut : undefined;

  if (!nom || !postnom || !prenom || !telephone || !adresse || !email || !motDePasse) {
    throw new ErreurApp('Tous les champs du chauffeur sont obligatoires', 400);
  }

  const chauffeur = await ajouterChauffeur({
    nom,
    postnom,
    prenom,
    telephone,
    adresse,
    email,
    motDePasse,
    statut
  });

  res.status(201).json({
    message: 'Chauffeur cree',
    chauffeur
  });
}

/** Liste les chauffeurs, éventuellement filtrés par recherche. */
export async function recupererChauffeurs(req: Request, res: Response): Promise<void> {
  const recherche = typeof req.query.recherche === 'string' ? req.query.recherche : undefined;
  const chauffeurs = await listerChauffeurs(recherche);
  res.json({ chauffeurs });
}

/** Renvoie le détail d’un chauffeur. */
export async function recupererChauffeur(req: Request, res: Response): Promise<void> {
  const chauffeur = await obtenirChauffeurParId(convertirId(String(req.params.id)));
  if (!chauffeur) {
    throw new ErreurApp('Chauffeur introuvable', 404);
  }
  res.json({ chauffeur });
}

/** Met à jour un chauffeur existant. */
export async function mettreAJourChauffeur(req: Request, res: Response): Promise<void> {
  const corps = req.body as Record<string, unknown>;
  const chauffeur = await modifierChauffeur(convertirId(String(req.params.id)), {
    nom: typeof corps.nom === 'string' ? corps.nom : undefined,
    postnom: typeof corps.postnom === 'string' ? corps.postnom : undefined,
    prenom: typeof corps.prenom === 'string' ? corps.prenom : undefined,
    telephone: typeof corps.telephone === 'string' ? corps.telephone : undefined,
    adresse: typeof corps.adresse === 'string' ? corps.adresse : undefined,
    email: typeof corps.email === 'string' ? corps.email : undefined,
    motDePasse: typeof corps.motDePasse === 'string' ? corps.motDePasse : undefined,
    statut: typeof corps.statut === 'string' ? corps.statut : undefined
  });

  res.json({
    message: 'Chauffeur mis a jour',
    chauffeur
  });
}

/** Désactive un chauffeur (soft delete). */
export async function supprimerChauffeur(req: Request, res: Response): Promise<void> {
  const chauffeur = await desactiverChauffeur(convertirId(String(req.params.id)));
  res.json({
    message: 'Chauffeur desactive',
    chauffeur
  });
}

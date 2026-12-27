import { Request, Response } from 'express';
import { connecterUtilisateur } from './authentification.service';
import { ErreurApp } from '../../utils/erreur';
import { RequeteAuthentifiee } from '../../middleware/authentifier';

/**
 * Connexion d’un administrateur ou d’un chauffeur.
 * Vérifie le corps de la requête puis délègue l’auth au service.
 */
export async function connexion(req: Request, res: Response): Promise<void> {
  const { email, motDePasse } = req.body as { email?: string; motDePasse?: string };
  if (!email || !motDePasse) {
    throw new ErreurApp('Email et mot de passe sont obligatoires', 400);
  }

  const resultat = await connecterUtilisateur(email, motDePasse);
  res.json({
    message: 'Connexion reussie',
    ...resultat
  });
}

/**
 * Déconnexion : côté API on confirme simplement la fin de session.
 * Le client doit supprimer le jeton localement.
 */
export async function deconnexion(_req: RequeteAuthentifiee, res: Response): Promise<void> {
  res.json({
    message: 'Deconnexion reussie'
  });
}

/** Renvoie l’utilisateur authentifié extrait du jeton JWT. */
export async function sessionCourante(req: RequeteAuthentifiee, res: Response): Promise<void> {
  res.json({
    utilisateur: req.utilisateur ?? null
  });
}

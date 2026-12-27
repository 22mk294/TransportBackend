import { NextFunction, Request, Response } from 'express';
import { ErreurApp } from '../utils/erreur';
import { verifierJeton } from '../utils/jeton';

export type RequeteAuthentifiee = Request & {
  utilisateur?: {
    id: number;
    role: 'administrateur' | 'chauffeur';
    nom: string;
    email: string;
  };
};

export function authentifier(req: RequeteAuthentifiee, _res: Response, next: NextFunction): void {
  const enTete = req.headers.authorization;
  if (!enTete || !enTete.startsWith('Bearer ')) {
    next(new ErreurApp('Jeton manquant', 401));
    return;
  }

  try {
    const jeton = enTete.slice(7);
    req.utilisateur = verifierJeton(jeton);
    next();
  } catch {
    next(new ErreurApp('Jeton invalide', 401));
  }
}

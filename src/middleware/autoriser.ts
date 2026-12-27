import { NextFunction, Response } from 'express';
import { ErreurApp } from '../utils/erreur';
import { RequeteAuthentifiee } from './authentifier';

export function autoriser(...rolesAutorisés: Array<'administrateur' | 'chauffeur'>) {
  return (req: RequeteAuthentifiee, _res: Response, next: NextFunction): void => {
    if (!req.utilisateur) {
      next(new ErreurApp('Utilisateur non authentifie', 401));
      return;
    }

    if (!rolesAutorisés.includes(req.utilisateur.role)) {
      next(new ErreurApp('Acces refuse', 403));
      return;
    }

    next();
  };
}

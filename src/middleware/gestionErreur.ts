import { NextFunction, Request, Response } from 'express';
import { DatabaseError } from 'pg';
import { ErreurApp } from '../utils/erreur';

export function gestionErreur(
  erreur: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (erreur instanceof ErreurApp) {
    res.status(erreur.codeHttp).json({
      message: erreur.message
    });
    return;
  }

  if (erreur instanceof DatabaseError) {
    if (erreur.code === '23505') {
      res.status(409).json({
        message: 'Cette donnee existe deja'
      });
      return;
    }

    if (erreur.code === '23503') {
      res.status(400).json({
        message: 'Reference invalide'
      });
      return;
    }
  }

  console.error(erreur);
  res.status(500).json({
    message: 'Erreur interne du serveur'
  });
}

import { Request, Response } from 'express';
import { mettreAJourStatutPanne, obtenirPanneParId, listerPannes } from './pannes.service';
import { ErreurApp } from '../../utils/erreur';

/** Convertit un paramètre d’URL en identifiant numérique valide. */
function convertirId(valeur: string): number {
  const id = Number(valeur);
  if (!Number.isInteger(id) || id <= 0) {
    throw new ErreurApp('Identifiant invalide', 400);
  }
  return id;
}

/** Liste toutes les pannes. */
export async function recupererPannes(_req: Request, res: Response): Promise<void> {
  const pannes = await listerPannes();
  res.json({ pannes });
}

/** Renvoie le détail d’une panne. */
export async function recupererPanne(req: Request, res: Response): Promise<void> {
  const panne = await obtenirPanneParId(convertirId(String(req.params.id)));
  if (!panne) {
    throw new ErreurApp('Panne introuvable', 404);
  }
  res.json({ panne });
}

/** Met à jour le statut d’une panne (signalée, en traitement, résolue). */
export async function modifierStatutPanne(req: Request, res: Response): Promise<void> {
  const { statut } = req.body as { statut?: string };
  if (!statut) {
    throw new ErreurApp('Le statut est obligatoire', 400);
  }

  const panne = await mettreAJourStatutPanne(convertirId(String(req.params.id)), statut);
  res.json({
    message: 'Statut de panne mis a jour',
    panne
  });
}

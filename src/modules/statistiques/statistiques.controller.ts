import { Request, Response } from 'express';
import { obtenirStatistiques } from './statistiques.service';

/** Renvoie les statistiques du tableau de bord administrateur. */
export async function recupererTableauDeBord(_req: Request, res: Response): Promise<void> {
  const statistiques = await obtenirStatistiques();
  res.json({ statistiques });
}

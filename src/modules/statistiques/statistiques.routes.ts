import { Router } from 'express';
import { recupererTableauDeBord } from './statistiques.controller';
import { authentifier } from '../../middleware/authentifier';
import { autoriser } from '../../middleware/autoriser';
import { envelopperAsynchrone } from '../../utils/async';

/** Routes des statistiques (réservées à l’administrateur). */
export const routesStatistiques = Router();

routesStatistiques.use(authentifier, autoriser('administrateur'));

/** Tableau de bord : agrégats missions, passagers, pannes, classements. */
routesStatistiques.get('/tableau-de-bord', envelopperAsynchrone(recupererTableauDeBord));

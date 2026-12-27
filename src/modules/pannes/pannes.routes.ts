import { Router } from 'express';
import { modifierStatutPanne, recupererPanne, recupererPannes } from './pannes.controller';
import { authentifier } from '../../middleware/authentifier';
import { autoriser } from '../../middleware/autoriser';
import { envelopperAsynchrone } from '../../utils/async';

/** Routes de suivi des pannes (réservées à l’administrateur). */
export const routesPannes = Router();

routesPannes.use(authentifier, autoriser('administrateur'));

/** Liste des pannes. */
routesPannes.get('/', envelopperAsynchrone(recupererPannes));

/** Détail d’une panne. */
routesPannes.get('/:id', envelopperAsynchrone(recupererPanne));

/** Mise à jour du statut d’une panne. */
routesPannes.patch('/:id/statut', envelopperAsynchrone(modifierStatutPanne));

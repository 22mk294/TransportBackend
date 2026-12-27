import { Router } from 'express';
import {
  creerChauffeur,
  mettreAJourChauffeur,
  recupererChauffeur,
  recupererChauffeurs,
  supprimerChauffeur
} from './chauffeurs.controller';
import { authentifier } from '../../middleware/authentifier';
import { autoriser } from '../../middleware/autoriser';
import { envelopperAsynchrone } from '../../utils/async';

/** Routes de gestion des chauffeurs (réservées à l’administrateur). */
export const routesChauffeurs = Router();

routesChauffeurs.use(authentifier, autoriser('administrateur'));

/** Liste des chauffeurs (recherche optionnelle via ?recherche=). */
routesChauffeurs.get('/', envelopperAsynchrone(recupererChauffeurs));

/** Détail d’un chauffeur. */
routesChauffeurs.get('/:id', envelopperAsynchrone(recupererChauffeur));

/** Création d’un chauffeur. */
routesChauffeurs.post('/', envelopperAsynchrone(creerChauffeur));

/** Mise à jour d’un chauffeur. */
routesChauffeurs.put('/:id', envelopperAsynchrone(mettreAJourChauffeur));

/** Désactivation d’un chauffeur. */
routesChauffeurs.patch('/:id/desactiver', envelopperAsynchrone(supprimerChauffeur));

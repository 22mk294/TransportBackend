import { Router } from 'express';
import {
  affecterChauffeur,
  creerVehicule,
  mettreAJourVehicule,
  recupererVehicule,
  recupererVehicules,
  supprimerVehicule
} from './vehicules.controller';
import { authentifier } from '../../middleware/authentifier';
import { autoriser } from '../../middleware/autoriser';
import { envelopperAsynchrone } from '../../utils/async';

/** Routes de gestion des véhicules (réservées à l’administrateur). */
export const routesVehicules = Router();

routesVehicules.use(authentifier, autoriser('administrateur'));

/** Liste des véhicules (filtre statut optionnel). */
routesVehicules.get('/', envelopperAsynchrone(recupererVehicules));

/** Détail d’un véhicule. */
routesVehicules.get('/:id', envelopperAsynchrone(recupererVehicule));

/** Création d’un véhicule. */
routesVehicules.post('/', envelopperAsynchrone(creerVehicule));

/** Mise à jour d’un véhicule. */
routesVehicules.put('/:id', envelopperAsynchrone(mettreAJourVehicule));

/** Affectation ou retrait d’un chauffeur sur un véhicule. */
routesVehicules.patch('/:id/affecter-chauffeur', envelopperAsynchrone(affecterChauffeur));

/** Désactivation d’un véhicule. */
routesVehicules.patch('/:id/desactiver', envelopperAsynchrone(supprimerVehicule));

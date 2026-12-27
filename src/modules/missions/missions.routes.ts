import { Router } from 'express';
import {
  ajouterPassagersControleur,
  creerNouvelleMission,
  demarrerMissionControleur,
  recupererMission,
  recupererToutesLesMissions,
  signalerPanneControleur,
  terminerMissionControleur
} from './missions.controller';
import { authentifier } from '../../middleware/authentifier';
import { autoriser } from '../../middleware/autoriser';
import { envelopperAsynchrone } from '../../utils/async';

/** Routes des missions (admin et chauffeur selon l’action). */
export const routesMissions = Router();

routesMissions.use(authentifier);

/** Liste des missions (filtrées pour le chauffeur connecté). */
routesMissions.get('/', envelopperAsynchrone(recupererToutesLesMissions));

/** Détail d’une mission. */
routesMissions.get('/:id', envelopperAsynchrone(recupererMission));

/** Création d’une mission (administrateur). */
routesMissions.post('/', autoriser('administrateur'), envelopperAsynchrone(creerNouvelleMission));

/** Démarrage d’une mission (chauffeur). */
routesMissions.patch('/:id/demarrer', autoriser('chauffeur'), envelopperAsynchrone(demarrerMissionControleur));

/** Clôture d’une mission (administrateur). */
routesMissions.patch('/:id/terminer', autoriser('administrateur'), envelopperAsynchrone(terminerMissionControleur));

/** Enregistrement du nombre de passagers (chauffeur). */
routesMissions.patch('/:id/passagers', autoriser('chauffeur'), envelopperAsynchrone(ajouterPassagersControleur));

/** Signalement d’une panne sur une mission (chauffeur). */
routesMissions.post('/:id/panne', autoriser('chauffeur'), envelopperAsynchrone(signalerPanneControleur));

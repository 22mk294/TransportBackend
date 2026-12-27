import { Router } from 'express';
import { connexion, deconnexion, sessionCourante } from './authentification.controller';
import { authentifier } from '../../middleware/authentifier';
import { envelopperAsynchrone } from '../../utils/async';

/** Routes d’authentification : connexion, déconnexion et session. */
export const routesAuthentification = Router();

/** Connexion (publique) — échange email / mot de passe contre un jeton JWT. */
routesAuthentification.post('/connexion', envelopperAsynchrone(connexion));

/** Déconnexion (authentifiée) — confirme la fin de session côté client. */
routesAuthentification.post('/deconnexion', authentifier, envelopperAsynchrone(deconnexion));

/** Session courante (authentifiée) — renvoie l’utilisateur lié au jeton. */
routesAuthentification.get('/session', authentifier, envelopperAsynchrone(sessionCourante));

import cors from 'cors';
import express from 'express';
import { routesAuthentification } from './modules/authentification/authentification.routes';
import { routesChauffeurs } from './modules/chauffeurs/chauffeurs.routes';
import { routesMissions } from './modules/missions/missions.routes';
import { routesPannes } from './modules/pannes/pannes.routes';
import { routesStatistiques } from './modules/statistiques/statistiques.routes';
import { routesVehicules } from './modules/vehicules/vehicules.routes';
import { gestionErreur } from './middleware/gestionErreur';

export const application = express();

application.use(cors());
application.use(express.json());

application.get('/sante', (_req, res) => {
  res.json({
    message: 'Backend Transpo en marche'
  });
});

application.use('/api/authentification', routesAuthentification);
application.use('/api/chauffeurs', routesChauffeurs);
application.use('/api/vehicules', routesVehicules);
application.use('/api/missions', routesMissions);
application.use('/api/pannes', routesPannes);
application.use('/api/statistiques', routesStatistiques);

application.use(gestionErreur);

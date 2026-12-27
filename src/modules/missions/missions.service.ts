import { connexionBaseDeDonnees } from '../../config/baseDeDonnees';
import { ErreurApp } from '../../utils/erreur';

/** Données attendues pour créer une mission. */
export type MissionEntree = {
  titre: string;
  description: string;
  lieuDepart: string;
  lieuArrivee: string;
  latitudeDepart: number;
  longitudeDepart: number;
  latitudeArrivee: number;
  longitudeArrivee: number;
  dateMission: string;
  heureDepart: string;
  idChauffeur: number;
  idVehicule: number;
  statut?: string;
};

/** Statuts possibles d’une mission. */
const STATUTS_MISSION = [
  'en_attente',
  'envoyee_au_chauffeur',
  'demarree',
  'terminee',
  'bloquee_pour_panne'
] as const;

export type StatutMission = (typeof STATUTS_MISSION)[number];

/** Statuts considérés comme une occupation (chauffeur / véhicule déjà pris). */
const STATUTS_OCCUPATION = ['en_attente', 'envoyee_au_chauffeur', 'demarree'] as const;

/** Valide un statut de mission ou lève une erreur. */
function validerStatutMission(statut?: string): string | undefined {
  if (!statut) {
    return undefined;
  }

  if (!STATUTS_MISSION.includes(statut as StatutMission)) {
    throw new ErreurApp('Statut de mission invalide', 400);
  }

  return statut;
}

/** Vérifie qu’un chauffeur est actif et libre de mission. */
async function obtenirChauffeurDisponible(idChauffeur: number): Promise<void> {
  const resultat = await connexionBaseDeDonnees.query(
    "SELECT id, statut FROM chauffeurs WHERE id = $1 AND statut = 'actif' LIMIT 1",
    [idChauffeur]
  );
  if (!resultat.rows[0]) {
    throw new ErreurApp('Chauffeur indisponible', 409);
  }

  const missionEnCours = await connexionBaseDeDonnees.query(
    'SELECT id FROM missions WHERE id_chauffeur = $1 AND statut = ANY($2::text[]) LIMIT 1',
    [idChauffeur, [...STATUTS_OCCUPATION]]
  );
  if (missionEnCours.rows[0]) {
    throw new ErreurApp('Ce chauffeur est deja occupe', 409);
  }
}

/** Vérifie qu’un véhicule est disponible et libre de mission. */
async function obtenirVehiculeDisponible(idVehicule: number): Promise<void> {
  const resultat = await connexionBaseDeDonnees.query(
    "SELECT id, statut FROM vehicules WHERE id = $1 AND statut = 'disponible' LIMIT 1",
    [idVehicule]
  );
  if (!resultat.rows[0]) {
    throw new ErreurApp('Vehicule indisponible', 409);
  }

  const missionEnCours = await connexionBaseDeDonnees.query(
    'SELECT id FROM missions WHERE id_vehicule = $1 AND statut = ANY($2::text[]) LIMIT 1',
    [idVehicule, [...STATUTS_OCCUPATION]]
  );
  if (missionEnCours.rows[0]) {
    throw new ErreurApp('Ce vehicule est deja occupe', 409);
  }
}

/** Crée une mission après contrôle de disponibilité chauffeur / véhicule. */
export async function creerMission(donnees: MissionEntree) {
  const statut = validerStatutMission(donnees.statut) ?? 'envoyee_au_chauffeur';
  if (statut === 'demarree' || statut === 'terminee' || statut === 'bloquee_pour_panne') {
    throw new ErreurApp('Statut initial de mission invalide', 400);
  }

  await obtenirChauffeurDisponible(donnees.idChauffeur);
  await obtenirVehiculeDisponible(donnees.idVehicule);

  const resultat = await connexionBaseDeDonnees.query(
    `INSERT INTO missions
      (titre, description, lieu_depart, lieu_arrivee, latitude_depart, longitude_depart, latitude_arrivee, longitude_arrivee,
       date_mission, heure_depart, id_chauffeur, id_vehicule, statut)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING id, titre, description, lieu_depart, lieu_arrivee,
       latitude_depart, longitude_depart, latitude_arrivee, longitude_arrivee,
       date_mission::text AS date_mission, heure_depart::text AS heure_depart,
       id_chauffeur, id_vehicule, statut, nombre_passagers, date_creation`,
    [
      donnees.titre,
      donnees.description,
      donnees.lieuDepart,
      donnees.lieuArrivee,
      donnees.latitudeDepart,
      donnees.longitudeDepart,
      donnees.latitudeArrivee,
      donnees.longitudeArrivee,
      donnees.dateMission,
      donnees.heureDepart,
      donnees.idChauffeur,
      donnees.idVehicule,
      statut
    ]
  );

  return resultat.rows[0];
}

/** Liste toutes les missions (filtre statut optionnel). */
export async function listerMissions(statut?: string) {
  const statutValide = validerStatutMission(statut);
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT m.id, m.titre, m.description, m.lieu_depart, m.lieu_arrivee,
      m.latitude_depart, m.longitude_depart, m.latitude_arrivee, m.longitude_arrivee,
      m.date_mission::text AS date_mission, m.heure_depart::text AS heure_depart,
      m.id_chauffeur, m.id_vehicule, m.statut, m.nombre_passagers, m.date_creation,
      c.nom AS chauffeur_nom, c.postnom AS chauffeur_postnom, c.prenom AS chauffeur_prenom, c.email AS chauffeur_email,
      v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.plaque AS vehicule_plaque
     FROM missions m
     INNER JOIN chauffeurs c ON c.id = m.id_chauffeur
     INNER JOIN vehicules v ON v.id = m.id_vehicule
     ${statutValide ? 'WHERE m.statut = $1' : ''}
     ORDER BY m.id DESC`,
    statutValide ? [statutValide] : []
  );
  return resultat.rows;
}

/** Liste les missions affectées à un chauffeur. */
export async function listerMissionsDuChauffeur(idChauffeur: number, statut?: string) {
  const statutValide = validerStatutMission(statut);
  const valeurs: Array<number | string> = [idChauffeur];
  let filtreStatut = '';

  if (statutValide) {
    valeurs.push(statutValide);
    filtreStatut = 'AND m.statut = $2';
  }

  const resultat = await connexionBaseDeDonnees.query(
    `SELECT m.id, m.titre, m.description, m.lieu_depart, m.lieu_arrivee,
      m.latitude_depart, m.longitude_depart, m.latitude_arrivee, m.longitude_arrivee,
      m.date_mission::text AS date_mission, m.heure_depart::text AS heure_depart,
      m.id_chauffeur, m.id_vehicule, m.statut, m.nombre_passagers, m.date_creation,
      c.nom AS chauffeur_nom, c.postnom AS chauffeur_postnom, c.prenom AS chauffeur_prenom, c.email AS chauffeur_email,
      v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.plaque AS vehicule_plaque
     FROM missions m
     INNER JOIN chauffeurs c ON c.id = m.id_chauffeur
     INNER JOIN vehicules v ON v.id = m.id_vehicule
     WHERE m.id_chauffeur = $1
     ${filtreStatut}
     ORDER BY m.id DESC`,
    valeurs
  );
  return resultat.rows;
}

/** Récupère une mission avec infos chauffeur et véhicule. */
export async function obtenirMissionParId(id: number) {
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT m.id, m.titre, m.description, m.lieu_depart, m.lieu_arrivee,
      m.latitude_depart, m.longitude_depart, m.latitude_arrivee, m.longitude_arrivee,
      m.date_mission::text AS date_mission, m.heure_depart::text AS heure_depart,
      m.id_chauffeur, m.id_vehicule, m.statut, m.nombre_passagers, m.date_creation,
      c.nom AS chauffeur_nom, c.postnom AS chauffeur_postnom, c.prenom AS chauffeur_prenom, c.email AS chauffeur_email,
      v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.plaque AS vehicule_plaque
     FROM missions m
     INNER JOIN chauffeurs c ON c.id = m.id_chauffeur
     INNER JOIN vehicules v ON v.id = m.id_vehicule
     WHERE m.id = $1
     LIMIT 1`,
    [id]
  );
  return resultat.rows[0] ?? null;
}

/** Démarre une mission et passe le véhicule en statut « en mission ». */
export async function demarrerMission(id: number, idChauffeur: number) {
  const mission = await obtenirMissionParId(id);
  if (!mission) {
    throw new ErreurApp('Mission introuvable', 404);
  }

  if (Number(mission.id_chauffeur) !== idChauffeur) {
    throw new ErreurApp('Cette mission ne vous appartient pas', 403);
  }

  if (mission.statut !== 'envoyee_au_chauffeur') {
    throw new ErreurApp('La mission ne peut pas etre demarree', 409);
  }

  await connexionBaseDeDonnees.query(
    "UPDATE vehicules SET statut = 'en mission' WHERE id = $1",
    [mission.id_vehicule]
  );

  const resultat = await connexionBaseDeDonnees.query(
    `UPDATE missions SET statut = 'demarree' WHERE id = $1
     RETURNING id, titre, description, lieu_depart, lieu_arrivee,
       latitude_depart, longitude_depart, latitude_arrivee, longitude_arrivee,
       date_mission::text AS date_mission, heure_depart::text AS heure_depart,
       id_chauffeur, id_vehicule, statut, nombre_passagers, date_creation`,
    [id]
  );

  return resultat.rows[0];
}

/** Termine une mission et libère le véhicule s’il était en mission. */
export async function terminerMission(id: number) {
  const mission = await obtenirMissionParId(id);
  if (!mission) {
    throw new ErreurApp('Mission introuvable', 404);
  }

  if (!['demarree', 'bloquee_pour_panne'].includes(mission.statut)) {
    throw new ErreurApp('La mission ne peut pas etre terminee', 409);
  }

  const resultat = await connexionBaseDeDonnees.query(
    `UPDATE missions SET statut = 'terminee' WHERE id = $1
     RETURNING id, titre, description, lieu_depart, lieu_arrivee,
       latitude_depart, longitude_depart, latitude_arrivee, longitude_arrivee,
       date_mission::text AS date_mission, heure_depart::text AS heure_depart,
       id_chauffeur, id_vehicule, statut, nombre_passagers, date_creation`,
    [id]
  );

  await connexionBaseDeDonnees.query(
    "UPDATE vehicules SET statut = 'disponible' WHERE id = $1 AND statut = 'en mission'",
    [mission.id_vehicule]
  );

  return resultat.rows[0];
}

/** Enregistre le nombre de passagers pendant une mission en cours. */
export async function ajouterNombrePassagers(id: number, idChauffeur: number, nombrePassagers: number) {
  if (!Number.isInteger(nombrePassagers) || nombrePassagers <= 0) {
    throw new ErreurApp('Le nombre de passagers doit etre un nombre positif', 400);
  }

  const mission = await obtenirMissionParId(id);
  if (!mission) {
    throw new ErreurApp('Mission introuvable', 404);
  }

  if (Number(mission.id_chauffeur) !== idChauffeur) {
    throw new ErreurApp('Cette mission ne vous appartient pas', 403);
  }

  if (!['demarree', 'bloquee_pour_panne'].includes(mission.statut)) {
    throw new ErreurApp('Le nombre de passagers ne peut etre saisi que pendant la mission', 409);
  }

  const resultat = await connexionBaseDeDonnees.query(
    `UPDATE missions SET nombre_passagers = $2 WHERE id = $1
     RETURNING id, titre, description, lieu_depart, lieu_arrivee,
       latitude_depart, longitude_depart, latitude_arrivee, longitude_arrivee,
       date_mission::text AS date_mission, heure_depart::text AS heure_depart,
       id_chauffeur, id_vehicule, statut, nombre_passagers, date_creation`,
    [id, nombrePassagers]
  );
  return resultat.rows[0];
}

/**
 * Signale une panne : crée l’enregistrement, bloque la mission
 * et passe le véhicule en statut « en panne ».
 */
export async function signalerPanneMission(
  id: number,
  idChauffeur: number,
  motif: string,
  description: string
) {
  if (!motif.trim()) {
    throw new ErreurApp('Le motif de la panne est obligatoire', 400);
  }

  if (!description.trim()) {
    throw new ErreurApp('La description de la panne est obligatoire', 400);
  }

  const mission = await obtenirMissionParId(id);
  if (!mission) {
    throw new ErreurApp('Mission introuvable', 404);
  }

  if (Number(mission.id_chauffeur) !== idChauffeur) {
    throw new ErreurApp('Cette mission ne vous appartient pas', 403);
  }

  if (!['envoyee_au_chauffeur', 'demarree'].includes(mission.statut)) {
    throw new ErreurApp('La panne ne peut pas etre signalee pour cette mission', 409);
  }

  const panne = await connexionBaseDeDonnees.query(
    `INSERT INTO pannes (id_mission, id_chauffeur, id_vehicule, motif, description, statut)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, idChauffeur, mission.id_vehicule, motif, description, 'signalee']
  );

  await connexionBaseDeDonnees.query(
    "UPDATE missions SET statut = 'bloquee_pour_panne' WHERE id = $1",
    [id]
  );

  await connexionBaseDeDonnees.query(
    "UPDATE vehicules SET statut = 'en panne' WHERE id = $1",
    [mission.id_vehicule]
  );

  return panne.rows[0];
}

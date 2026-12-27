import { connexionBaseDeDonnees } from '../../config/baseDeDonnees';
import { ErreurApp } from '../../utils/erreur';

/** Liste toutes les pannes avec infos mission, chauffeur et véhicule. */
export async function listerPannes() {
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT p.*, 
      m.titre AS mission_titre,
      c.nom AS chauffeur_nom,
      v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.plaque AS vehicule_plaque
     FROM pannes p
     INNER JOIN missions m ON m.id = p.id_mission
     INNER JOIN chauffeurs c ON c.id = p.id_chauffeur
     INNER JOIN vehicules v ON v.id = p.id_vehicule
     ORDER BY p.id DESC`
  );
  return resultat.rows;
}

/** Récupère une panne par identifiant. */
export async function obtenirPanneParId(id: number) {
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT p.*, 
      m.titre AS mission_titre,
      c.nom AS chauffeur_nom,
      v.marque AS vehicule_marque, v.modele AS vehicule_modele, v.plaque AS vehicule_plaque
     FROM pannes p
     INNER JOIN missions m ON m.id = p.id_mission
     INNER JOIN chauffeurs c ON c.id = p.id_chauffeur
     INNER JOIN vehicules v ON v.id = p.id_vehicule
     WHERE p.id = $1
     LIMIT 1`,
    [id]
  );
  return resultat.rows[0] ?? null;
}

/**
 * Met à jour le statut d’une panne.
 * Si résolue, le véhicule repasse en « disponible ».
 */
export async function mettreAJourStatutPanne(id: number, statut: string) {
  if (!['signalee', 'en traitement', 'resolue'].includes(statut)) {
    throw new ErreurApp('Statut de panne invalide', 400);
  }

  const panneExistante = await obtenirPanneParId(id);
  if (!panneExistante) {
    throw new ErreurApp('Panne introuvable', 404);
  }

  const resultat = await connexionBaseDeDonnees.query(
    'UPDATE pannes SET statut = $2 WHERE id = $1 RETURNING *',
    [id, statut]
  );

  if (statut === 'resolue') {
    await connexionBaseDeDonnees.query(
      "UPDATE vehicules SET statut = 'disponible' WHERE id = $1 AND statut = 'en panne'",
      [panneExistante.id_vehicule]
    );
  }

  return resultat.rows[0];
}

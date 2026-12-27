import { connexionBaseDeDonnees } from '../../config/baseDeDonnees';

/**
 * Agrège les statistiques du tableau de bord administrateur :
 * missions (jour / semaine / mois), passagers, pannes, classements.
 */
export async function obtenirStatistiques() {
  const [missionsParJour, missionsTermineesParJour, missionsParSemaine, missionsParMois, totalPassagers, totalPannes, vehiculesPlusUtilises, chauffeursPlusUtilises] =
    await Promise.all([
      // Missions créées par jour (30 derniers jours)
      connexionBaseDeDonnees.query(
        `SELECT DATE(date_creation) AS jour, COUNT(*)::int AS total
         FROM missions
         GROUP BY DATE(date_creation)
         ORDER BY jour DESC
         LIMIT 30`
      ),
      // Missions terminées par jour
      connexionBaseDeDonnees.query(
        `SELECT DATE(date_creation) AS jour, COUNT(*)::int AS total
         FROM missions
         WHERE statut = 'terminee'
         GROUP BY DATE(date_creation)
         ORDER BY jour DESC
         LIMIT 30`
      ),
      // Missions par semaine
      connexionBaseDeDonnees.query(
        `SELECT DATE_TRUNC('week', date_creation) AS semaine, COUNT(*)::int AS total
         FROM missions
         GROUP BY DATE_TRUNC('week', date_creation)
         ORDER BY semaine DESC
         LIMIT 12`
      ),
      // Missions par mois
      connexionBaseDeDonnees.query(
        `SELECT DATE_TRUNC('month', date_creation) AS mois, COUNT(*)::int AS total
         FROM missions
         GROUP BY DATE_TRUNC('month', date_creation)
         ORDER BY mois DESC
         LIMIT 12`
      ),
      // Total des passagers transportés
      connexionBaseDeDonnees.query(
        'SELECT COALESCE(SUM(nombre_passagers), 0)::int AS total FROM missions'
      ),
      // Nombre total de pannes
      connexionBaseDeDonnees.query(
        'SELECT COUNT(*)::int AS total FROM pannes'
      ),
      // Top 10 des véhicules les plus utilisés
      connexionBaseDeDonnees.query(
        `SELECT v.id, v.marque, v.modele, v.plaque, COUNT(*)::int AS total_missions
         FROM missions m
         INNER JOIN vehicules v ON v.id = m.id_vehicule
         GROUP BY v.id, v.marque, v.modele, v.plaque
         ORDER BY total_missions DESC
         LIMIT 10`
      ),
      // Top 10 des chauffeurs les plus sollicités
      connexionBaseDeDonnees.query(
        `SELECT c.id, c.nom, c.postnom, c.prenom, COUNT(*)::int AS total_missions
         FROM missions m
         INNER JOIN chauffeurs c ON c.id = m.id_chauffeur
         GROUP BY c.id, c.nom, c.postnom, c.prenom
         ORDER BY total_missions DESC
         LIMIT 10`
      )
    ]);

  return {
    missionsParJour: missionsParJour.rows,
    missionsTermineesParJour: missionsTermineesParJour.rows,
    missionsParSemaine: missionsParSemaine.rows,
    missionsParMois: missionsParMois.rows,
    totalPassagers: totalPassagers.rows[0]?.total ?? 0,
    totalPannes: totalPannes.rows[0]?.total ?? 0,
    vehiculesPlusUtilises: vehiculesPlusUtilises.rows,
    chauffeursPlusUtilises: chauffeursPlusUtilises.rows
  };
}

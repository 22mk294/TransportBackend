import { connexionBaseDeDonnees } from '../../config/baseDeDonnees';
import { ErreurApp } from '../../utils/erreur';

/** Données attendues pour créer ou modifier un véhicule. */
export type VehiculeEntree = {
  marque: string;
  modele: string;
  plaque: string;
  typeVehicule: string;
  capacite: number;
  etat?: string;
  statut?: string;
  idChauffeur?: number | null;
};

/** Colonnes communes véhicule + chauffeur affecté. */
const COLONNES_VEHICULE = `
  v.id, v.marque, v.modele, v.plaque, v.type_vehicule, v.capacite, v.etat, v.statut,
  v.id_chauffeur, v.date_creation,
  c.nom AS chauffeur_nom, c.postnom AS chauffeur_postnom, c.prenom AS chauffeur_prenom,
  c.email AS chauffeur_email, c.telephone AS chauffeur_telephone, c.statut AS chauffeur_statut
`;

/**
 * Vérifie qu’un chauffeur peut être affecté :
 * actif, existant, et non déjà lié à un autre véhicule.
 */
async function verifierChauffeurAssignable(idChauffeur: number, idVehiculeExclu?: number): Promise<void> {
  const chauffeur = await connexionBaseDeDonnees.query(
    "SELECT id, statut FROM chauffeurs WHERE id = $1 LIMIT 1",
    [idChauffeur]
  );
  if (!chauffeur.rows[0]) {
    throw new ErreurApp('Chauffeur introuvable', 404);
  }
  if (chauffeur.rows[0].statut !== 'actif') {
    throw new ErreurApp('Seul un chauffeur actif peut etre affecte', 409);
  }

  const dejaAffecte = await connexionBaseDeDonnees.query(
    `SELECT id FROM vehicules
     WHERE id_chauffeur = $1
     ${idVehiculeExclu ? 'AND id <> $2' : ''}
     LIMIT 1`,
    idVehiculeExclu ? [idChauffeur, idVehiculeExclu] : [idChauffeur]
  );
  if (dejaAffecte.rows[0]) {
    throw new ErreurApp('Ce chauffeur a deja une affectation et ne peut pas etre affecte ailleurs', 409);
  }
}

/** Crée un véhicule, avec affectation chauffeur optionnelle. */
export async function ajouterVehicule(donnees: VehiculeEntree) {
  if (donnees.idChauffeur) {
    await verifierChauffeurAssignable(donnees.idChauffeur);
  }

  const resultat = await connexionBaseDeDonnees.query(
    `INSERT INTO vehicules
      (marque, modele, plaque, type_vehicule, capacite, etat, statut, id_chauffeur)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [
      donnees.marque,
      donnees.modele,
      donnees.plaque,
      donnees.typeVehicule,
      donnees.capacite,
      donnees.etat ?? 'bon etat',
      donnees.statut ?? 'disponible',
      donnees.idChauffeur ?? null
    ]
  );

  return obtenirVehiculeParId(resultat.rows[0].id);
}

/** Liste les véhicules (filtre statut optionnel), avec chauffeur joint. */
export async function listerVehicules(statut?: string) {
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT ${COLONNES_VEHICULE}
     FROM vehicules v
     LEFT JOIN chauffeurs c ON c.id = v.id_chauffeur
     ${statut ? 'WHERE v.statut = $1' : ''}
     ORDER BY v.id DESC`,
    statut ? [statut] : []
  );
  return resultat.rows;
}

/** Récupère un véhicule par identifiant. */
export async function obtenirVehiculeParId(id: number) {
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT ${COLONNES_VEHICULE}
     FROM vehicules v
     LEFT JOIN chauffeurs c ON c.id = v.id_chauffeur
     WHERE v.id = $1
     LIMIT 1`,
    [id]
  );
  return resultat.rows[0] ?? null;
}

/** Met à jour un véhicule (champs partiels autorisés). */
export async function modifierVehicule(id: number, donnees: Partial<VehiculeEntree>) {
  if (donnees.idChauffeur) {
    await verifierChauffeurAssignable(donnees.idChauffeur, id);
  }

  const resultat = await connexionBaseDeDonnees.query(
    `UPDATE vehicules SET
      marque = COALESCE($2, marque),
      modele = COALESCE($3, modele),
      plaque = COALESCE($4, plaque),
      type_vehicule = COALESCE($5, type_vehicule),
      capacite = COALESCE($6, capacite),
      etat = COALESCE($7, etat),
      statut = COALESCE($8, statut),
      id_chauffeur = CASE
        WHEN $9::boolean THEN $10
        ELSE id_chauffeur
      END
     WHERE id = $1
     RETURNING id`,
    [
      id,
      donnees.marque ?? null,
      donnees.modele ?? null,
      donnees.plaque ?? null,
      donnees.typeVehicule ?? null,
      donnees.capacite ?? null,
      donnees.etat ?? null,
      donnees.statut ?? null,
      Object.prototype.hasOwnProperty.call(donnees, 'idChauffeur'),
      donnees.idChauffeur ?? null
    ]
  );

  if (!resultat.rows[0]) {
    throw new ErreurApp('Vehicule introuvable', 404);
  }

  return obtenirVehiculeParId(id);
}

/** Affecte un chauffeur à un véhicule, ou retire l’affectation. */
export async function affecterChauffeurAuVehicule(idVehicule: number, idChauffeur: number | null) {
  const vehicule = await obtenirVehiculeParId(idVehicule);
  if (!vehicule) {
    throw new ErreurApp('Vehicule introuvable', 404);
  }

  if (idChauffeur !== null) {
    await verifierChauffeurAssignable(idChauffeur, idVehicule);
  }

  await connexionBaseDeDonnees.query(
    'UPDATE vehicules SET id_chauffeur = $2 WHERE id = $1',
    [idVehicule, idChauffeur]
  );

  return obtenirVehiculeParId(idVehicule);
}

/** Désactive un véhicule (statut « inactif ») sans le supprimer. */
export async function desactiverVehicule(id: number) {
  const resultat = await connexionBaseDeDonnees.query(
    "UPDATE vehicules SET statut = 'inactif' WHERE id = $1 RETURNING id",
    [id]
  );
  if (!resultat.rows[0]) {
    throw new ErreurApp('Vehicule introuvable', 404);
  }
  return obtenirVehiculeParId(id);
}

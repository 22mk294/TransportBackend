import { connexionBaseDeDonnees } from '../../config/baseDeDonnees';
import { ErreurApp } from '../../utils/erreur';
import { hacherMotDePasse } from '../../utils/motDePasse';

/** Données attendues pour créer ou modifier un chauffeur. */
export type ChauffeurEntree = {
  nom: string;
  postnom: string;
  prenom: string;
  telephone: string;
  adresse: string;
  email: string;
  motDePasse: string;
  statut?: string;
};

/** Construit la clause SQL de recherche textuelle (nom, postnom, prénom, email). */
function construireFiltreRecherche(recherche?: string): { clause: string; valeurs: Array<string> } {
  if (!recherche) {
    return { clause: '', valeurs: [] };
  }

  return {
    clause: 'WHERE nom ILIKE $1 OR postnom ILIKE $1 OR prenom ILIKE $1 OR email ILIKE $1',
    valeurs: [`%${recherche}%`]
  };
}

/** Crée un chauffeur avec mot de passe haché. */
export async function ajouterChauffeur(donnees: ChauffeurEntree) {
  const motDePasse = await hacherMotDePasse(donnees.motDePasse);
  const resultat = await connexionBaseDeDonnees.query(
    `INSERT INTO chauffeurs
      (nom, postnom, prenom, telephone, adresse, email, mot_de_passe, statut)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, nom, postnom, prenom, telephone, adresse, email, statut, date_creation`,
    [
      donnees.nom,
      donnees.postnom,
      donnees.prenom,
      donnees.telephone,
      donnees.adresse,
      donnees.email,
      motDePasse,
      donnees.statut ?? 'actif'
    ]
  );
  return resultat.rows[0];
}

/** Liste les chauffeurs, avec filtre de recherche optionnel. */
export async function listerChauffeurs(recherche?: string) {
  const filtre = construireFiltreRecherche(recherche);
  const resultat = await connexionBaseDeDonnees.query(
    `SELECT id, nom, postnom, prenom, telephone, adresse, email, statut, date_creation
     FROM chauffeurs
     ${filtre.clause}
     ORDER BY id DESC`,
    filtre.valeurs
  );
  return resultat.rows;
}

/** Récupère un chauffeur par identifiant. */
export async function obtenirChauffeurParId(id: number) {
  const resultat = await connexionBaseDeDonnees.query(
    'SELECT id, nom, postnom, prenom, telephone, adresse, email, statut, date_creation FROM chauffeurs WHERE id = $1 LIMIT 1',
    [id]
  );
  return resultat.rows[0] ?? null;
}

/** Met à jour les informations d’un chauffeur (champs partiels autorisés). */
export async function modifierChauffeur(id: number, donnees: Partial<ChauffeurEntree>) {
  const chauffeur = await obtenirChauffeurParId(id);
  if (!chauffeur) {
    throw new ErreurApp('Chauffeur introuvable', 404);
  }

  const motDePasse = donnees.motDePasse ? await hacherMotDePasse(donnees.motDePasse) : null;
  const resultat = await connexionBaseDeDonnees.query(
    `UPDATE chauffeurs SET
      nom = COALESCE($2, nom),
      postnom = COALESCE($3, postnom),
      prenom = COALESCE($4, prenom),
      telephone = COALESCE($5, telephone),
      adresse = COALESCE($6, adresse),
      email = COALESCE($7, email),
      mot_de_passe = COALESCE($8, mot_de_passe),
      statut = COALESCE($9, statut)
     WHERE id = $1
     RETURNING id, nom, postnom, prenom, telephone, adresse, email, statut, date_creation`,
    [
      id,
      donnees.nom ?? null,
      donnees.postnom ?? null,
      donnees.prenom ?? null,
      donnees.telephone ?? null,
      donnees.adresse ?? null,
      donnees.email ?? null,
      motDePasse,
      donnees.statut ?? null
    ]
  );
  return resultat.rows[0];
}

/** Désactive un chauffeur (statut « inactif ») sans le supprimer. */
export async function desactiverChauffeur(id: number) {
  const resultat = await connexionBaseDeDonnees.query(
    "UPDATE chauffeurs SET statut = 'inactif' WHERE id = $1 RETURNING id, nom, postnom, prenom, telephone, adresse, email, statut, date_creation",
    [id]
  );
  if (!resultat.rows[0]) {
    throw new ErreurApp('Chauffeur introuvable', 404);
  }
  return resultat.rows[0];
}

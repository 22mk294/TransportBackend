import { connexionBaseDeDonnees } from '../../config/baseDeDonnees';
import { variables } from '../../config/variables';
import { ErreurApp } from '../../utils/erreur';
import { comparerMotDePasse, hacherMotDePasse } from '../../utils/motDePasse';
import { genererJeton, RoleUtilisateur } from '../../utils/jeton';

/** Ligne utilisateur renvoyée par PostgreSQL (administrateur ou chauffeur). */
type LigneUtilisateur = {
  id: number;
  nom: string;
  email: string;
  mot_de_passe: string;
};

/** Recherche un administrateur actif par email. */
async function chercherAdministrateur(email: string): Promise<LigneUtilisateur | null> {
  const resultat = await connexionBaseDeDonnees.query<LigneUtilisateur>(
    'SELECT id, nom, email, mot_de_passe FROM administrateurs WHERE email = $1 LIMIT 1',
    [email]
  );
  return resultat.rows[0] ?? null;
}

/** Recherche un chauffeur actif par email. */
async function chercherChauffeur(email: string): Promise<LigneUtilisateur | null> {
  const resultat = await connexionBaseDeDonnees.query<LigneUtilisateur>(
    'SELECT id, nom, email, mot_de_passe FROM chauffeurs WHERE email = $1 AND statut = $2 LIMIT 1',
    [email, 'actif']
  );
  return resultat.rows[0] ?? null;
}

/**
 * Crée l’administrateur par défaut au démarrage s’il n’existe pas encore.
 * Utile pour le premier lancement de l’application.
 */
export async function assurerAdministrateurDefaut(): Promise<void> {
  const existant = await chercherAdministrateur(variables.adminDefautEmail);
  if (existant) {
    return;
  }

  const motDePasse = await hacherMotDePasse(variables.adminDefautMotDePasse);
  await connexionBaseDeDonnees.query(
    'INSERT INTO administrateurs (nom, email, mot_de_passe) VALUES ($1, $2, $3)',
    ['Administrateur', variables.adminDefautEmail, motDePasse]
  );
}

/**
 * Authentifie un utilisateur (administrateur ou chauffeur) et renvoie un jeton JWT.
 * On tente d’abord un administrateur, puis un chauffeur actif.
 */
export async function connecterUtilisateur(email: string, motDePasse: string): Promise<{
  jeton: string;
  role: RoleUtilisateur;
  id: number;
  nom: string;
  email: string;
}> {
  // Tentative de connexion en tant qu’administrateur
  const administrateur = await chercherAdministrateur(email);
  if (administrateur) {
    const motDePasseValide = await comparerMotDePasse(motDePasse, administrateur.mot_de_passe);
    if (!motDePasseValide) {
      throw new ErreurApp('Identifiants invalides', 401);
    }

    return {
      jeton: genererJeton({
        id: administrateur.id,
        role: 'administrateur',
        nom: administrateur.nom,
        email: administrateur.email
      }),
      role: 'administrateur',
      id: administrateur.id,
      nom: administrateur.nom,
      email: administrateur.email
    };
  }

  // Tentative de connexion en tant que chauffeur
  const chauffeur = await chercherChauffeur(email);
  if (chauffeur) {
    const motDePasseValide = await comparerMotDePasse(motDePasse, chauffeur.mot_de_passe);
    if (!motDePasseValide) {
      throw new ErreurApp('Identifiants invalides', 401);
    }

    return {
      jeton: genererJeton({
        id: chauffeur.id,
        role: 'chauffeur',
        nom: chauffeur.nom,
        email: chauffeur.email
      }),
      role: 'chauffeur',
      id: chauffeur.id,
      nom: chauffeur.nom,
      email: chauffeur.email
    };
  }

  // Aucun compte trouvé pour cet email
  throw new ErreurApp('Identifiants invalides', 401);
}

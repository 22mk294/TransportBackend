import { application } from './app';
import { connexionBaseDeDonnees, fermerConnexionBaseDeDonnees } from './config/baseDeDonnees';
import { appliquerMigrations } from './config/migrations';
import { variables } from './config/variables';
import { assurerAdministrateurDefaut } from './modules/authentification/authentification.service';

async function attendre(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function verifierConnexionBaseDeDonnees(): Promise<void> {
  const tentatives = 10;
  for (let tentative = 1; tentative <= tentatives; tentative += 1) {
    try {
      await connexionBaseDeDonnees.query('SELECT 1');
      return;
    } catch (erreur) {
      if (tentative === tentatives) {
        throw erreur;
      }
      await attendre(2000);
    }
  }
}

async function demarrerServeur(): Promise<void> {
  await verifierConnexionBaseDeDonnees();
  await appliquerMigrations();
  await assurerAdministrateurDefaut();

  application.listen(variables.port, () => {
    console.log(`Backend Transpo en marche sur le port ${variables.port}`);
  });
}

void demarrerServeur().catch(async (erreur) => {
  console.error(erreur);
  await fermerConnexionBaseDeDonnees();
  process.exit(1);
});

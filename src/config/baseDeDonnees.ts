import { Pool } from 'pg';
import { variables } from './variables';

export const connexionBaseDeDonnees = new Pool({
  connectionString: variables.baseDeDonneesUrl
});

export async function fermerConnexionBaseDeDonnees(): Promise<void> {
  await connexionBaseDeDonnees.end();
}

import { connexionBaseDeDonnees } from './baseDeDonnees';

export async function appliquerMigrations(): Promise<void> {
  await connexionBaseDeDonnees.query(`
    ALTER TABLE vehicules
    ADD COLUMN IF NOT EXISTS id_chauffeur INTEGER REFERENCES chauffeurs(id) ON DELETE SET NULL
  `);

  await connexionBaseDeDonnees.query(`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'vehicules_id_chauffeur_key'
      ) THEN
        ALTER TABLE vehicules ADD CONSTRAINT vehicules_id_chauffeur_key UNIQUE (id_chauffeur);
      END IF;
    END $$;
  `);
}

import dotenv from 'dotenv';

dotenv.config();

function lireNombre(valeur: string | undefined, defaut: number): number {
  const nombre = Number(valeur);
  return Number.isFinite(nombre) ? nombre : defaut;
}

export const variables = {
  port: lireNombre(process.env.PORT, 4000),
  baseDeDonneesUrl: process.env.DATABASE_URL ?? 'postgres://transpo:transpo@localhost:5432/transpo',
  jetonSecret: process.env.JWT_SECRET ?? 'change-moi',
  roundsHachage: lireNombre(process.env.BCRYPT_SALT_ROUNDS, 10),
  adminDefautEmail: process.env.ADMIN_DEFAUT_EMAIL ?? 'admin@transpo.local',
  adminDefautMotDePasse: process.env.ADMIN_DEFAUT_MOT_DE_PASSE ?? 'Admin123!'
};

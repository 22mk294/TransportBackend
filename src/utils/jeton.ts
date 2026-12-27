import jwt from 'jsonwebtoken';
import { variables } from '../config/variables';

export type RoleUtilisateur = 'administrateur' | 'chauffeur';

export type ChargeJeton = {
  id: number;
  role: RoleUtilisateur;
  nom: string;
  email: string;
};

export function genererJeton(charge: ChargeJeton): string {
  return jwt.sign(charge, variables.jetonSecret, { expiresIn: '7d' });
}

export function verifierJeton(jeton: string): ChargeJeton {
  return jwt.verify(jeton, variables.jetonSecret) as ChargeJeton;
}

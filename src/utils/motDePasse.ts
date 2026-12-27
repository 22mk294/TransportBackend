import bcrypt from 'bcryptjs';
import { variables } from '../config/variables';

export async function hacherMotDePasse(motDePasse: string): Promise<string> {
  return bcrypt.hash(motDePasse, variables.roundsHachage);
}

export async function comparerMotDePasse(motDePasse: string, hachage: string): Promise<boolean> {
  return bcrypt.compare(motDePasse, hachage);
}

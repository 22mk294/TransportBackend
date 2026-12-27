CREATE TABLE IF NOT EXISTS administrateurs (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  mot_de_passe TEXT NOT NULL,
  date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chauffeurs (
  id SERIAL PRIMARY KEY,
  nom VARCHAR(120) NOT NULL,
  postnom VARCHAR(120) NOT NULL,
  prenom VARCHAR(120) NOT NULL,
  telephone VARCHAR(30) NOT NULL,
  adresse TEXT NOT NULL,
  email VARCHAR(180) NOT NULL UNIQUE,
  mot_de_passe TEXT NOT NULL,
  statut VARCHAR(20) NOT NULL DEFAULT 'actif',
  date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vehicules (
  id SERIAL PRIMARY KEY,
  marque VARCHAR(120) NOT NULL,
  modele VARCHAR(120) NOT NULL,
  plaque VARCHAR(60) NOT NULL UNIQUE,
  type_vehicule VARCHAR(120) NOT NULL,
  capacite INTEGER NOT NULL CHECK (capacite > 0),
  etat TEXT NOT NULL DEFAULT 'bon etat',
  statut VARCHAR(20) NOT NULL DEFAULT 'disponible',
  id_chauffeur INTEGER UNIQUE REFERENCES chauffeurs(id) ON DELETE SET NULL,
  date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS missions (
  id SERIAL PRIMARY KEY,
  titre VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  lieu_depart TEXT NOT NULL,
  lieu_arrivee TEXT NOT NULL,
  latitude_depart NUMERIC(10, 7) NOT NULL,
  longitude_depart NUMERIC(10, 7) NOT NULL,
  latitude_arrivee NUMERIC(10, 7) NOT NULL,
  longitude_arrivee NUMERIC(10, 7) NOT NULL,
  date_mission DATE NOT NULL,
  heure_depart TIME NOT NULL,
  id_chauffeur INTEGER NOT NULL REFERENCES chauffeurs(id),
  id_vehicule INTEGER NOT NULL REFERENCES vehicules(id),
  statut VARCHAR(40) NOT NULL DEFAULT 'envoyee_au_chauffeur',
  nombre_passagers INTEGER NOT NULL DEFAULT 0 CHECK (nombre_passagers >= 0),
  date_creation TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pannes (
  id SERIAL PRIMARY KEY,
  id_mission INTEGER NOT NULL REFERENCES missions(id) ON DELETE CASCADE,
  id_chauffeur INTEGER NOT NULL REFERENCES chauffeurs(id),
  id_vehicule INTEGER NOT NULL REFERENCES vehicules(id),
  motif TEXT NOT NULL,
  description TEXT NOT NULL,
  statut VARCHAR(20) NOT NULL DEFAULT 'signalee',
  date_signalement TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS index_chauffeurs_statut ON chauffeurs(statut);
CREATE INDEX IF NOT EXISTS index_vehicules_statut ON vehicules(statut);
CREATE INDEX IF NOT EXISTS index_missions_statut ON missions(statut);
CREATE INDEX IF NOT EXISTS index_pannes_statut ON pannes(statut);

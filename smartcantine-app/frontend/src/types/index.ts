/**
 * types/index.ts — Shared TypeScript types for SmartCanteen access management
 */

export type Role = "admin" | "predictor" | "reader";
export type Permission = "read_data" | "upload_data" | "run_prediction" | "manage_users" | "settings";
export type UserStatus = "active" | "pending" | "suspended";
export type InvitationStatus = "pending" | "accepted" | "expired";

export interface User {
  ulid: string;
  email: string;
  full_name: string;
  role: Role;
  status: UserStatus;
  avatar_color: string | null;
  created_at: string;
  updated_at: string;
  last_login_at: string | null;
  /** Comptes créés sans SMTP : redirection vers changement de mot de passe obligatoire */
  must_change_password?: boolean;
}

export interface Invitation {
  ulid: string;
  email: string;
  role: Role;
  invited_by_name: string | null;
  accepted_at: string | null;
  expires_at: string;
  created_at: string;
  status: InvitationStatus;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
}

export interface UserListResponse {
  items: User[];
  total: number;
  page: number;
  limit: number;
}

export interface InvitationListResponse {
  items: Invitation[];
  total: number;
}

/** Réponse POST /invitations quand le backend est en mode sans SMTP */
export interface InvitationCredentialsPayload {
  email: string;
  password: string;
  temporary: boolean;
}

export interface UserCreatedNoSmtpResponse {
  user: User;
  credentials: InvitationCredentialsPayload;
}

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiErrorResponse {
  error: ApiError;
}

// ─────────────────────────────────────────────────────────────────────────────
// IA / Prédictions (smartcanteen-ai-backend)
// ─────────────────────────────────────────────────────────────────────────────

export type AiJourSemaine =
  | "Lundi"
  | "Mardi"
  | "Mercredi"
  | "Jeudi"
  | "Vendredi"
  | "Samedi"
  | "Dimanche";

export type AiMenuType =
  | "standard"
  | "poisson"
  | "vegetarien"
  | "pizza"
  | "pates"
  | "fete"
  | "eco"
  | "gourmet";

export interface AiPredictionRequest {
  jour_semaine: AiJourSemaine;
  mois: number;
  nb_inscrits: number;
  nb_absents_prevus: number;
  menu_type: AiMenuType;
  stock_disponible_kg: number;
  quantite_produite_kg: number;
  portion_moyenne_kg: number;
}

export interface AiPredictionResponse {
  repas_prevus: number;
  quantite_recommandee: number;
  gaspillage_estime: number;
  alertes: string[];
  message: string;
}

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  admin: ["read_data", "upload_data", "run_prediction", "manage_users", "settings"],
  predictor: ["read_data", "run_prediction"],
  reader: ["read_data"],
};

export const ROLE_LABELS: Record<Role, { label: string; description: string; color: string }> = {
  admin: {
    label: "Admin",
    description: "Accès complet à toutes les fonctionnalités",
    color: "#7F77DD",
  },
  predictor: {
    label: "Prédicateur",
    description: "Peut lancer des prédictions, lecture seule sur les données",
    color: "#378ADD",
  },
  reader: {
    label: "Lecteur",
    description: "Consultation des données uniquement",
    color: "#888780",
  },
};

export const PERMISSION_LABELS: Record<Permission, string> = {
  read_data: "Voir les données",
  upload_data: "Upload de données",
  run_prediction: "Lancer des prédictions",
  manage_users: "Gérer les membres",
  settings: "Paramètres",
};

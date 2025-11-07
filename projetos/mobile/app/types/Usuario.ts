// Usuario.ts
export interface Usuario {
    _id: string;
    nome: string;
    email: string;
    fotoPerfil?: string;
    fotoCapa?: string;
    sobre?: string;
    isAdmin: boolean
}
  
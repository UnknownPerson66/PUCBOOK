export interface ComunidadeRequestBody {
    nome: string;
    descricao: string;
    categoria: string;
    regras?: string;
    fotoPerfilComunidade?: string;
    autor_id: string;
    membros: string[];
}
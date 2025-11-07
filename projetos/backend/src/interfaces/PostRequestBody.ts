
export interface PostRequestBody {
    autor_id: string;
    comunidade_id: string;
    conteudo: string;
    midia?: string; // midia é opcional, já que pode não ser enviado
}
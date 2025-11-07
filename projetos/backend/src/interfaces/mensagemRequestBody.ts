export interface MensagemRequestBody {
    usuarioRemetente_id: string;
    usuarioDestinatario_id: string;
    conteudo: string;
}
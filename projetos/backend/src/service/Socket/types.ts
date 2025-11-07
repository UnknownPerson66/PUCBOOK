export interface HistoricoRequest {
  usuarioId: string;
  destinatarioId: string;
}


export interface EnviarPayload {
  remetenteId: string;
  destinatarioId: string;
  texto: string;
}

export interface MensagemInterfacePop {
  _id: string;
  nome: string;
}
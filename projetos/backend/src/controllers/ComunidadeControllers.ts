import { Request, Response } from 'express';
import  Comunidade  from "src/models/comunidade";
import multer, { Multer } from 'multer';
import { ComunidadeService } from 'src/service/comunidadeService';

export class ComunidadeControllers {
  private comunidadeService: ComunidadeService; // Propriedade declarada

  constructor() {
    this.comunidadeService = new ComunidadeService(); // Inicialização no construtor
  }

public async createComunidade(request: Request, response: Response): Promise<Response> {
  const { nome, descricao, categoria, regras, autor_id, membros } = request.body;
  const fotoPath = request.file?.filename; // Corrigido de 'req' para 'request'

  try {
    const comunidadeExistente = await Comunidade.findOne({ nome });
    if (comunidadeExistente) {
      return response.status(400).json({ message: "Essa comunidade já existe" });
    }

    const newComunidade = await Comunidade.create({ 
      nome, 
      descricao,
      categoria,
      regras: regras || "",
      fotoPerfilComunidade: fotoPath ? `/uploads/${fotoPath}` : "",
      autor_id, 
      membros 
    });

    return response.status(201).json(newComunidade);
  } catch (error) {
    return response.status(500).json({ message: "Erro ao criar comunidade", error: (error as Error).message });
  }
}

  public async deleteComunidade(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;

    try {
      const comunidadeDeletada = await Comunidade.findByIdAndDelete(id);
      if (!comunidadeDeletada) {
        return response.status(404).json({ message: "Comunidade não encontrada" });
      }
      return response.status(200).json({ message: "Comunidade deletada com sucesso" });
    } catch (error) {
      return response.status(500).json({ message: "Erro ao deletar comunidade", error: (error as Error).message });
    }
  }

  public async ListarComunidade(request: Request, response: Response): Promise<Response> {
    try {
      const comunidades = await Comunidade.find();
      return response.json(comunidades);
    } catch (error) {
      return response.status(500).json({ message: "Erro ao buscar comunidades", error: (error as Error).message });
    }
  }

  public async ListarEspecificaComunidade(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;

    try {
      const comunidade = await Comunidade.findOne({ _id: id });
      if (!comunidade) {
        return response.status(404).json({ message: "Comunidade não encontrada" });
      }
      return response.status(200).json({ comunidade });
    } catch (error) {
      return response.status(500).json({ message: "Erro ao buscar comunidade", error: (error as Error).message });
    }
  }

  public async listarMembros(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    try {
      const result = await this.comunidadeService.listarMembros(id);
      return response.status(200).json(result);
    } catch (error) {
      return response.status(500).json({ 
        message: "Erro ao buscar membros",
        error: (error as Error).message 
      });
    }
  }

   public async verificarMembro(request: Request, response: Response): Promise<Response> {
    const { id, userId } = request.params;
    try {
      const comunidade = await Comunidade.findById(id).select('membros');
      if (!comunidade) {
        return response.status(404).json({ message: "Comunidade não encontrada" });
      }
      const isMember = comunidade.membros
        .map(m => m.toString())
        .includes(userId);
      return response.status(200).json({ isMember });
    } catch (error) {
      return response
        .status(500)
        .json({ message: "Erro ao verificar membro", error: (error as Error).message });
    }
  }

  // 2) Entrar na comunidade sem duplicar
  public async entrarComunidade(request: Request, response: Response): Promise<Response> {
    const { id } = request.params;
    const { usuario_id } = request.body;
    try {
      const comunidade = await Comunidade.findByIdAndUpdate(
        id,
        { $addToSet: { membros: usuario_id } },   // addToSet evita duplicata
        { new: true, select: 'membros' }
      );
      if (!comunidade) {
        return response.status(404).json({ message: "Comunidade não encontrada" });
      }
      return response.status(200).json({ membros: comunidade.membros });
    } catch (error) {
      return response
        .status(500)
        .json({ message: "Erro ao entrar na comunidade", error: (error as Error).message });
    }
  }

public async uploadFotoPerfilComunidade(req: Request, res: Response): Promise<Response> {

  const { id } = req.params;
  const fotoPath = req.file?.filename;

  if (!fotoPath) {
    return res.status(400).json({ message: "Arquivo de imagem não enviado" });
  }

  try {
    const comunidade = await Comunidade.findById(id);
    if (!comunidade) {
      return res.status(404).json({ message: "Comunidade não encontrada" });
    }

    comunidade.fotoPerfilComunidade = `/uploads/${fotoPath}`;
    await comunidade.save();

    return res.status(200).json({
      message: "Foto da comunidade atualizada",
      fotoPerfilComunidade: comunidade.fotoPerfilComunidade
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao atualizar foto da comunidade",
      error: (error as Error).message
    });
  }
}

public async listarComunidadesDoUsuario(request: Request, response: Response): Promise<Response> {
    const { userId } = request.params;
    try {
        const comunidades = await Comunidade.find({ membros: userId })
            .select('nome fotoPerfilComunidade');
        return response.status(200).json(comunidades);
    } catch (error) {
        return response.status(500).json({
            message: "Erro ao buscar comunidades do usuário",
            error: (error as Error).message
        });
    }
}

}

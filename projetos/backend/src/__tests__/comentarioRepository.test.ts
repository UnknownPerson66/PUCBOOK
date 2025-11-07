import { ComentarioService } from "../service/comentarioService";
import { ComentarioRepository } from "../repository/comentarioRepository";
import { IComentario } from "../models/comentario";

jest.mock("../repository/comentarioRepository");

describe("ComentarioService", () => {
  const comentarioMock: IComentario = {
    _id: "123456789",
    usuario_id: "user1",
    post_id: "post1",
    texto: "Este é um comentário de teste",
    createdAt: new Date(),
  } as IComentario;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("deve criar um comentário", async () => {
    (ComentarioRepository.create as jest.Mock).mockResolvedValue(comentarioMock);

    const result = await ComentarioService.createComentario(comentarioMock);

    expect(ComentarioRepository.create).toHaveBeenCalledWith(comentarioMock);
    expect(result).toEqual(comentarioMock);
  });

  test("deve buscar todos os comentários", async () => {
    (ComentarioRepository.findAll as jest.Mock).mockResolvedValue([comentarioMock]);

    const result = await ComentarioService.getComentarios();

    expect(ComentarioRepository.findAll).toHaveBeenCalledTimes(1);
    expect(result).toEqual([comentarioMock]);
  });

  test("deve deletar um comentário existente", async () => {
    (ComentarioRepository.deleteById as jest.Mock).mockResolvedValue(true);

    const result = await ComentarioService.deleteComentario("123456789");

    expect(ComentarioRepository.deleteById).toHaveBeenCalledWith("123456789");
    expect(result).toBe(true);
  });

  test("deve lançar um erro ao tentar deletar um comentário inexistente", async () => {
    (ComentarioRepository.deleteById as jest.Mock).mockResolvedValue(false);

    await expect(ComentarioService.deleteComentario("999")).rejects.toThrow("Comentário não encontrado");

    expect(ComentarioRepository.deleteById).toHaveBeenCalledWith("999");
  });
});
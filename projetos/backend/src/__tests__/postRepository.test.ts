import mongoose from "mongoose";
import Post from "../models/post";
import postRepository, { PostRepository } from "../repository/postRepository";

// Mock do model Post
jest.mock("../models/post");

const mockedPost = Post as jest.Mocked<typeof Post>;

describe("PostRepository", () => {
    const autorId = new mongoose.Types.ObjectId();
    const comunidadeId = new mongoose.Types.ObjectId();
    const postId = new mongoose.Types.ObjectId().toHexString();

    afterEach(() => {
        jest.clearAllMocks();
    });

    describe("criarPost", () => {
        it("deve criar uma nova postagem", async () => {
            const postData = { autor_id: autorId, comunidade_id: comunidadeId, conteudo: "conteudo", midia: "midia.jpg" };
            mockedPost.create.mockResolvedValue(postData as any);

            const result = await postRepository.criarPost(autorId, comunidadeId, "conteudo", "midia.jpg");
            expect(mockedPost.create).toHaveBeenCalledWith({
                autor_id: autorId,
                comunidade_id: comunidadeId,
                conteudo: "conteudo",
                midia: "midia.jpg",
            });
            expect(result).toEqual(postData);
        });
    });

    describe("obterPosts", () => {
        it("deve retornar todas as postagens", async () => {
            const posts = [{ _id: postId, conteudo: "abc" }];
            const populateMock = jest.fn().mockReturnThis();
            const leanMock = jest.fn().mockReturnThis();
            const execMock = jest.fn().mockResolvedValue(posts);

            mockedPost.find.mockReturnValue({ populate: populateMock, lean: leanMock, exec: execMock } as any);

            const result = await postRepository.obterPosts();
            expect(result).toEqual(posts);
            expect(populateMock).toHaveBeenCalledWith({ path: "autor_id", select: "nome fotoPerfil" });
        });
    });

    describe("obterPostPorId", () => {
        it("deve retornar uma postagem pelo ID", async () => {
            mockedPost.findById.mockResolvedValue({ _id: postId, conteudo: "abc" } as any);
            const result = await postRepository.obterPostPorId(postId);
            expect(result).toEqual({ _id: postId, conteudo: "abc" });
        });

        it("deve lançar erro para ID inválido", async () => {
            await expect(postRepository.obterPostPorId("invalid")).rejects.toThrow("ID inválido");
        });
    });

    describe("atualizarPost", () => {
        it("deve atualizar o conteúdo de uma postagem", async () => {
            mockedPost.findByIdAndUpdate.mockResolvedValue({ _id: postId, conteudo: "novo" } as any);
            const result = await postRepository.atualizarPost(postId, "novo");
            expect(mockedPost.findByIdAndUpdate).toHaveBeenCalledWith(postId, { conteudo: "novo" }, { new: true });
            expect(result).toEqual({ _id: postId, conteudo: "novo" });
        });
    });

    describe("deletarPost", () => {
        it("deve deletar uma postagem", async () => {
            mockedPost.findByIdAndDelete.mockResolvedValue({ _id: postId } as any);
            const result = await postRepository.deletarPost(postId);
            expect(mockedPost.findByIdAndDelete).toHaveBeenCalledWith(postId);
            expect(result).toEqual({ _id: postId });
        });
    });

    describe("likePost", () => {
        it("deve incrementar curtidas", async () => {
            mockedPost.findByIdAndUpdate.mockResolvedValue({ _id: postId, curtidas: 1 } as any);
            const result = await postRepository.likePost(postId);
            expect(mockedPost.findByIdAndUpdate).toHaveBeenCalledWith(
                postId,
                { $inc: { curtidas: 1 } },
                { new: true }
            );
            expect(result).toEqual({ _id: postId, curtidas: 1 });
        });
    });

    describe("unlikePost", () => {
        it("deve decrementar curtidas", async () => {
            mockedPost.findByIdAndUpdate.mockResolvedValue({ _id: postId, curtidas: 0 } as any);
            const result = await postRepository.unlikePost(postId);
            expect(mockedPost.findByIdAndUpdate).toHaveBeenCalledWith(
                postId,
                { $inc: { curtidas: -1 } },
                { new: true }
            );
            expect(result).toEqual({ _id: postId, curtidas: 0 });
        });
    });

    describe("adicionarMidia", () => {
        it("deve adicionar mídia a uma postagem", async () => {
            mockedPost.findByIdAndUpdate.mockResolvedValue({ _id: postId, midia: "file.jpg" } as any);
            const result = await postRepository.adicionarMidia(postId, "file.jpg");
            expect(mockedPost.findByIdAndUpdate).toHaveBeenCalledWith(
                postId,
                { midia: "file.jpg" },
                { new: true }
            );
            expect(result).toEqual({ _id: postId, midia: "file.jpg" });
        });
    });

    describe("removerMidia", () => {
        it("deve remover mídia de uma postagem", async () => {
            mockedPost.findByIdAndUpdate.mockResolvedValue({ _id: postId } as any);
            const result = await postRepository.removerMidia(postId);
            expect(mockedPost.findByIdAndUpdate).toHaveBeenCalledWith(
                postId,
                { $unset: { midia: "" } },
                { new: true }
            );
            expect(result).toEqual({ _id: postId });
        });
    });

    describe("obterPostsRaw", () => {
        it("deve retornar posts sem populate", async () => {
            const posts = [{ _id: postId, conteudo: "raw" }];
            const execMock = jest.fn().mockResolvedValue(posts);
            mockedPost.find.mockReturnValue({ exec: execMock } as any);

            const result = await postRepository.obterPostsRaw();
            expect(result).toEqual(posts);
        });
    });
});
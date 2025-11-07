openapi: 3.0.0
info:
  title: API de Comunidades e Usuários
  description: API para gerenciamento de comunidades, usuários, mensagens, curtidas, amizades e mais.
  version: 1.0.0

servers:
  - url: http://localhost:3000

paths:
  /usuarios:
    get:
      summary: Consulta todos os usuários
      operationId: getUsuarios
      responses:
        '200':
          description: Lista de usuários
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: integer
                    nome:
                      type: string
                    email:
                      type: string
    post:
      summary: Cria um novo usuário
      operationId: createUsuario
      responses:
        '201':
          description: Usuário criado com sucesso
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: integer
                  nome:
                    type: string
                  email:
                    type: string
  /usuarios/{id}:
    put:
      summary: Edita um usuário específico
      operationId: editUsuario
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Usuário atualizado
    delete:
      summary: Deleta um usuário específico
      operationId: deleteUsuario
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Usuário deletado

  /membros-comunidade:
    post:
      summary: Cria um novo membro para a comunidade
      operationId: createMembroComunidade
      responses:
        '201':
          description: Membro criado com sucesso
    get:
      summary: Lista todos os membros de uma comunidade
      operationId: ListarMembrosComunidade
      responses:
        '200':
          description: Lista de membros da comunidade
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: integer
                    nome:
                      type: string
    delete:
      summary: Remove um membro da comunidade
      operationId: deleteMembroComunidade
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Membro removido com sucesso
  /membros-comunidade/{id}:
    get:
      summary: Recupera um membro específico de uma comunidade
      operationId: ListarMembroEspecificaComunidade
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Membro encontrado
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: integer
                  nome:
                    type: string

  /mensagens:
    post:
      summary: Cria uma nova mensagem
      operationId: createMensagem
      responses:
        '201':
          description: Mensagem criada com sucesso
    get:
      summary: Lista todas as mensagens
      operationId: ListarMensagens
      responses:
        '200':
          description: Lista de mensagens
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: integer
                    texto:
                      type: string
                    data:
                      type: string
                      format: date-time
  /mensagens/{id}:
    get:
      summary: Recupera uma mensagem específica
      operationId: ListarEspecificaMensagem
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Mensagem encontrada
          content:
            application/json:
              schema:
                type: object
                properties:
                  id:
                    type: integer
                  texto:
                    type: string
                  data:
                    type: string
                    format: date-time
    delete:
      summary: Deleta uma mensagem específica
      operationId: deleteMensagem
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Mensagem deletada com sucesso

  /curtidas:
    post:
      summary: Cria uma nova curtida
      operationId: createCurtida
      responses:
        '201':
          description: Curtida criada com sucesso
    get:
      summary: Lista todas as curtidas
      operationId: listarCurtidas
      responses:
        '200':
          description: Lista de curtidas
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: integer
                    post_id:
                      type: integer
                    usuario_id:
                      type: integer
    delete:
      summary: Deleta uma curtida
      operationId: deleteCurtida
      responses:
        '200':
          description: Curtida deletada com sucesso
  /curtidas/{post_id}:
    get:
      summary: Conta o número de curtidas em um post específico
      operationId: countCurtidasByPost
      parameters:
        - in: path
          name: post_id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Contagem de curtidas no post
          content:
            application/json:
              schema:
                type: object
                properties:
                  count:
                    type: integer
  /curtidas/user/{usuario_id}:
    get:
      summary: Lista todas as curtidas de um usuário
      operationId: listCurtidasByUser
      parameters:
        - in: path
          name: usuario_id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Lista de curtidas do usuário
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: integer
                    post_id:
                      type: integer
                    usuario_id:
                      type: integer

  /amigos:
    post:
      summary: Cria uma amizade
      operationId: createAmizade
      responses:
        '201':
          description: Amizade criada com sucesso
    get:
      summary: Lista todas as amizades
      operationId: listarAmizades
      responses:
        '200':
          description: Lista de amizades
          content:
            application/json:
              schema:
                type: array
                items:
                  type: object
                  properties:
                    id:
                      type: integer
                    usuario_id_1:
                      type: integer
                    usuario_id_2:
                      type: integer
  /amigos/{id}:
    delete:
      summary: Deleta uma amizade específica
      operationId: removerAmizade
      parameters:
        - in: path
          name: id
          required: true
          schema:
            type: integer
      responses:
        '200':
          description: Amizade removida com sucesso
 

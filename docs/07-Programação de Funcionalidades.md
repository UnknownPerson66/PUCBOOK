# Programação de Funcionalidades

Nesta seção são apresentadas os artefatos para cada uma das funcionalidades do sistema com a atribuição dos requisitos atendidos.

| **ID** | **Descrição do Requisito**                                                                                                                   | **Prioridade** | **Responsável**                   | **Artefato**                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------------------------------- | ------------------------------------------------- |
| RF-001 | O sistema deve permitir que os usuários se cadastrem e criem perfis personalizados                                                           | Alta           | Brian Mucio Duarte                | `RegisterPage.tsx`   `LoginPage.tsx`                               |
| RF-002 | O sistema deve permitir que os usuários atualizem a foto do perfil.                                                                          | Média          | Brian Mucio Duarte                | `EditProfilePage.tsx`                             |
| RF-003 | O sistema deve permitir que os usuários comentem nas publicações                                                                             | Alta           | Luiza Maria da Silva Machado      | `Post.tsx` (componente de comentários)            |
| RF-004 | O sistema deve permitir curtir postagens.                                                                                                    | Baixa          | Luiza Maria da Silva Machado      | `Feed.tsx` (função de curtir)                     |
| RF-005 | O sistema deve permitir que os administradores do sistema monitorem e modifiquem os conteúdos postados                                       | Alta           | Mateus Salomé Rocha Silva         | `Feed.tsx`    |
| RF-006 | O sistema deve permitir que os usuários realizem logout com segurança.                                                                       | Média          | Mateus Salomé Rocha Silva         | `profileUser.tsx` (função no AuthContext ou Header)      |
| RF-007 | O sistema deve permitir que os usuários enviem mensagens privadas para outros usuários                                                       | Baixa          | Mateus Salomé Rocha Silva         | `chat.tsx`             |
| RF-008 | O sistema deve permitir que os usuários apaguem mensagens enviadas no chat.                                                                  | Alta           | Douglas Henrique de Sousa e Silva | `chat.tsx` (função de deletar mensagem)           |
| RF-009 | O sistema deve notificar os usuários quando receberem uma nova mensagem ou interação.                                                        | Média          | Douglas Henrique de Sousa e Silva | `Feed.tsx`      |
| RF-010 | O sistema deve permitir que os usuários visualizem notificações                                                                              | Baixa          | Marcelly Giovanna De Souza e Maia | `Feed.tsx`                                |
| RF-011 | O sistema deve permitir que o usuário busque conexões pelo nome da pessoa.                                                                   | Baixa          | Marcelly Giovanna De Souza e Maia | (função buscar no feed) `feed.tsx`           |
| RF-012 | O sistema deve permitir que os usuários participem de comunidade                                                                             | Alta           | Erika Negreiros                   | `MembroComunidadePage.tsx`                        |
| RF-013 | O sistema deve permitir que um usuário autenticado crie uma nova comunidade informando nome, descrição, imagem de perfil e lista de membros. | Alta           | Erika Negreiros                   | `criarcomunidade.tsx`                             |
| RF-014 | O sistema deve permitir que o usuário insira uma legenda nas postagens.                                                                      | Média          | Erick Cambraia Nunes              | `Feed.tsx` (campo de legenda)                     |
| RF-015 | O sistema deve permitir que o usuário adicione imagens às suas postagens.                                                                    | Média          | Erick Cambraia Nunes              | `Feed.tsx` (upload de imagem com ImagePicker)     |
| RF-016 | O sistema deve permitir que o usuário exclua suas próprias postagens.                                                                        | Alta           | Erick Cambraia Nunes              | `Post.tsx` (botão e função `deletarPostagem`)     |
| RF-017 | O sistema deve permitir que os usuários compartilhem e acessem materiais                                                        | Alta           | Erika Negreiros                   | `Feed.tsx` (link)         |
| RF-018 | O sistema deve possibilitar a postagem de mensagens e comentários nas discussões de grupo                                                    | Alta           | Douglas Henrique de Sousa e Silva | `Post.tsx`  ou `comunidade.tsx`(mensagens + comentários por grupo tabém pode ser feito dentro de comunidade)    |
| RF-019 | O sistema deve permitir que os usuários publiquem e visualizem conteúdos                                                   | Média          | Luiza Maria da Silva Machado      | `Feed.tsx`       |
| RF-020 | O sistema deve possibilitar a criação de eventos acadêmicos e notificações sobre os mesmos                                                   | Média          | Mateus Salomé Rocha Silva         | `criarcomunidade.tsx`           |
| RF-021 | O sistema deve permitir que os membro de comunidade verifique todos os outros membros que pertecem àquela comunidade                               | Média          | Brian Mucio Duarte                | `MembroComunidadePage.tsx`            |
| RF-022 | Os usuários devem poder compartilhar textos, imagens e links para trocar conhecimento e experiências.                                        | Média          | Erick Cambraia Nunes              | `Feed.tsx` (campo de postagem com links e mídias) |
| RF-023 | O sistema deve permitir responder comentários em postagens.                                                                                  | Baixa          | Erika Negreiros                   | `feed.tsx` (resposta a comentário)                |
| RF-024 | Visualizar a lista de todos os amigos conectados ao perfil do usuário.                                                                       | Baixa          | Marcelly Giovanna De Souza e Maia | `profileUser.tsx` ou seção do perfil               |


* Tecnologias usadas: React, TypeScript, JSON, LocalStorage


Para cada requisito funcional, pode ser entregue um artefato 



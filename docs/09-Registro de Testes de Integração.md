# Guia de Execução dos Testes de Integração

## Introdução

Este documento descreve o processo necessário para executar os testes de integração do sistema, garantindo que todas as funcionalidades críticas estejam funcionando conforme o esperado. Os testes foram implementados com a biblioteca **Jest** e utilizam o **MongoMemoryServer** para simular um banco de dados MongoDB em memória, permitindo uma execução rápida e isolada dos testes.

## Objetivo

O objetivo principal deste guia é orientar os desenvolvedores na execução e validação dos testes de integração, assegurando que as entidades do sistema — como **Posts**, **Comentários**, **Mensagens**, **Amigos**, **Comunidades**, **Curtidas** e **Usuários** — estejam operando corretamente. Além disso, são apresentados exemplos de comandos, saídas esperadas e links diretos para os arquivos de teste.

## Configuração do Ambiente

Para realizar os testes nas pastas indicadas e garantir que tudo esteja funcionando corretamente, o usuário deve seguir os seguintes passos. Estas instruções pressupõem que o ambiente já esteja configurado e as dependências necessárias (como o Jest e o MongoMemoryServer) estejam instaladas.

1. **Os testes podem ser executados no terminal com o seguinte comando:**
   
    ```bash
    npm test /integration
    ```
    
2. **Saída esperada**:
   Quando os testes forem executados com sucesso, o Jest mostrará uma mensagem de sucesso como a seguinte.

    ```bash
    PASS  src/__tests__/integration/post.integration.test.ts (9.9 s)
    PASS  src/__tests__/integration/comentario.integration.test.ts (10.021 s)
    PASS  src/__tests__/integration/mensagem.integration.test.ts (10.027 s)
    PASS  src/__tests__/integration/amigo.integration.test.ts (10.065 s)
    PASS  src/__tests__/integration/comunidade.integration.test.ts (10.128 s)
    PASS  src/__tests__/integration/curtida.integration.test.ts (10.122 s)
    PASS  src/__tests__/integration/usuario.integration.test.ts (10.225 s)

    Test Suites: 7 passed, 7 total
    Tests:       61 passed, 61 total
    Snapshots:   0 total
    Time:        11.533 s
    Ran all test suites matching /\\integration/i.

    ```

5. **O que está sendo testado**:
   Nos arquivos de teste fornecidos, as funcionalidades principais que estão sendo verificadas são as operações realizadas nas entidades do sistema, como "Posts", "Comentários", "Mensagem", "Amigos", "Comunidades", "Curtidas" e  "Usuario". A seguir estão as descrições do que cada arquivo de teste está testando.

Posts:

```bash
npm test /integration/post.integration.test 
```
<p align="center">
  <img src="https://github.com/user-attachments/assets/9f808da9-97db-4ee2-b73a-eee40f17437a" alt="Teste post" width="500" height="300">
</p>

Comentários:

```bash
npm test /integration/comentario.integration.test 
```
<p align="center"> <img src="https://github.com/user-attachments/assets/65efac13-9c09-49f3-920b-e7d9f507b07a" alt="Teste comentario" width="500" height="300"> </p>

Mensagem:

```bash
npm test /integration/mensagem.integration.test 
```
<p align="center"> <img src="https://github.com/user-attachments/assets/7ab35abe-55ba-4488-beb3-0eb596e94d7a" alt="Teste mensagem" width="500" height="300"> </p>

Amigos:

```bash
npm test /integration/amigo.integration.test 
```
<p align="center"> <img src="https://github.com/user-attachments/assets/b2a055ed-ba98-47fa-8d13-747925766412" alt="Teste amigo" width="500" height="300"> </p>

Comunidades:

```bash
npm test /integration/comunidade.integration.test 
```
<p align="center"> <img src="https://github.com/user-attachments/assets/712fe900-416f-4d24-aab1-81bf437fb329" alt="Teste comunidade" width="500" height="300"> </p>

Curtidas:

```bash
npm test /integration/curtida.integration.test 
```
<p align="center"> <img src="https://github.com/user-attachments/assets/7cc755cf-3718-484b-b5af-6a5772abf4a1" alt="Teste curtida" width="500" height="300"> </p>

Usuário:

```bash
npm test /integration/usuario.integration.test 
```
<p align="center"> <img src="https://github.com/user-attachments/assets/2b88c09c-04c5-4335-8dc6-57394ef1b6a4" alt="Teste usuario" width="500" height="300"> </p>

6. **Referências**
 * [post.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/post.integration.test.ts)
 * [comentario.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/comentario.integration.test.ts)
 * [mensagem.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/mensagem.integration.test.ts)
 * [amigo.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/amigo.integration.test.ts)
 * [comunidade.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/comunidade.integration.test.ts)
 * [curtida.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/curtida.integration.test.ts)
 * [usuario.integration.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/integration/usuario.integration.test.ts)

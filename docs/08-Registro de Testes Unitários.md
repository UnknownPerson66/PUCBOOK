# Testes Unitários no Backend

## Introdução


Os testes unitários têm um papel fundamental no desenvolvimento de sistemas, pois permitem a validação isolada de cada componente do código. No caso do PUCBOOK, plataforma focada no gerenciamento de comunidades e interações sociais, a implementação de testes unitários garante que funcionalidades cruciais, como a gestão de curtidas, cadastro de comunidades e interação entre amigos, operem conforme o esperado.

A aplicação de testes unitários no PUCBOOK utiliza o framework Jest, concentrando-se nas funcionalidades principais do sistema. A seguir, são apresentados os objetivos dos testes, exemplos práticos e orientações para a execução dos testes no ambiente de desenvolvimento.

## Objetivo dos Testes

Os testes têm como metas:

Garantir a funcionalidade: Validar que funcionalidades chave, como a criação de curtidas, cadastro de comunidades e a gestão de amigos, estejam funcionando corretamente.

Identificar problemas precocemente: Detectar falhas no código antes que elas afetem outras partes do sistema.

Facilitar a manutenção: Auxiliar na refatoração do código sem comprometer o funcionamento do sistema, garantindo que modificações não introduzam novos problemas.

Assegurar a estabilidade: Garantir que o código continue funcionando como esperado ao longo do tempo, sem regressões.

## Configuração do Ambiente

Para realizar os testes nas pastas indicadas e garantir que tudo esteja funcionando corretamente, o usuário deve seguir os seguintes passos. Estas instruções pressupõem que o ambiente já esteja configurado e as dependências necessárias (como o Jest e o MongoMemoryServer) estejam instaladas.

1. **Os testes podem ser executados no terminal com o seguinte comando:**
   
    ```bash
    npm test
    ```
    
2. **Saída esperada**:
   Quando os testes forem executados com sucesso, o Jest mostrará uma mensagem de sucesso como a seguinte.

    ```bash
    PASS  src/__tests__/ComunidadeRepository.test.ts (10.212 s)
    PASS  src/__tests__/CurtidasRepository.test.ts (7.006 s)
    PASS  src/__tests__/amigoRepository.test.ts

    Test Suites: 3 passed, 3 total  
    Tests:       17 passed, 17 total
    Snapshots:   0 total
    Time:        20.874 s
    Ran all test suites.

    ```

5. **O que está sendo testado**:
   Nos arquivos de teste fornecidos, as funcionalidades principais que estão sendo verificadas são as operações realizadas nas entidades do sistema, como "Amigos", "Curtidas" e "Comunidades". A seguir estão as descrições do que cada arquivo de teste está testando.
   
AmigoRepository: Verifica a criação de amizades entre dois usuários, validando a consistência dos dados (IDs dos usuários).

ComunidadeRepository: Testa a criação, exclusão e listagem de comunidades, validando os erros de duplicação e falhas no banco de dados.

CurtidasRepository: Testa a criação, contagem e exclusão de curtidas, verificando se as curtidas são únicas e se a contagem por post está correta.

6. **Referências**
 * [amigoRepository.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/amigoRepository.test.ts)
 * [ComunidadeRepository.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/ComunidadeRepository.test.ts)
 * [CurtidasRepository.test.ts](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/blob/main/projetos/backend/src/__tests__/CurtidasRepository.test.ts)

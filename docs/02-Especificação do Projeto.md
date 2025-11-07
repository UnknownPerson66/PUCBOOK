# Especificações do Projeto

Esta seção apresenta as Especificações do Projeto, detalhando os pré-requisitos necessários para sua implementação. Aqui, são definidos o problema e a solução proposta a partir da perspectiva do usuário, garantindo que o desenvolvimento atenda às necessidades reais dos envolvidos.

Para isso, utilizamos técnicas e ferramentas que auxiliam na estruturação e organização do projeto, como:

-Diagrama de Personas, que define os perfis dos usuários;

-Histórias de Usuário, descrevendo interações e expectativas;

-Requisitos Funcionais e Não Funcionais, que estabelecem as funcionalidades essenciais e critérios de desempenho;

-Restrições do Projeto, delimitando aspectos técnicos, financeiros e operacionais;

-Gerenciamento do Projeto, que abrange a organização de tarefas, controle de prazos e acompanhamento do desenvolvimento, utilizando metodologias e ferramentas como GitHub Project e Gráfico de Gantt.

Esses elementos estruturam a documentação do contexto do projeto, fornecendo uma base sólida para o desenvolvimento e garantindo que as soluções propostas estejam alinhadas às demandas do usuário.

## Personas

| **Nome**     | Enzo Ferreira                    |
|-------------|----------------------------------|
| **Idade**    | 19                               |
| **Cursando** | Engenharia da Computação         |
| **Dispositivos** | Smartphone, Notebook         |
| **Objetivo** | Trocar materiais e dicas sobre programação, participar de grupos de estudo |
| **Hobbies**  | Jogar online, participar de hackathons, testar novos softwares |

---

| **Nome**     | Larissa Almeida                  |
|-------------|----------------------------------|
| **Idade**    | 23                               |
| **Cursando** | Medicina                         |
| **Dispositivos** | Smartphone                   |
| **Objetivo** | Compartilhar resumos e mapas mentais, encontrar colegas para grupos de estudo |
| **Hobbies**  | Ler sobre saúde, assistir séries médicas, praticar esportes |

---

| **Nome**     | Bruno Santos                     |
|-------------|----------------------------------|
| **Idade**    | 22                               |
| **Cursando** | Análise e Desenvolvimento de Sistemas |
| **Dispositivos** | Notebook, Smartphone         |
| **Objetivo** | Aprender novas tecnologias, trocar experiências sobre desenvolvimento de software e buscar oportunidades de estágio |
| **Hobbies**  | Programar projetos pessoais, jogar online, assistir vídeos sobre tecnologia e participar de hackathons |

---


| **Nome**     | Eduardo Lima                     |
|-------------|----------------------------------|
| **Idade**    | 25                               |
| **Cursando** | Direito                          |
| **Dispositivos** | Notebook, Smartphone         |
| **Objetivo** | Criar debates sobre legislação e jurisprudência, trocar materiais acadêmicos |
| **Hobbies**  | Assistir podcasts sobre política, ler livros jurídicos, viajar |

---


| **Nome**     | Ana Beatriz Oliveira             |
|-------------|----------------------------------|
| **Idade**    | 21                               |
| **Cursando** | Administração                    |
| **Dispositivos** | Smartphone, Notebook         |
| **Objetivo** | Compartilhar dicas de produtividade e empreendedorismo |
| **Hobbies**  | Networking, planejar projetos, acompanhar tendências de mercado |

---


| **Nome**     | Felipe Mendes                    |
|-------------|----------------------------------|
| **Idade**    | 23                               |
| **Cursando** | Arquitetura                      |
| **Dispositivos** | Tablet, Notebook             |
| **Objetivo** | Compartilhar referências visuais, tirar dúvidas sobre softwares de design |
| **Hobbies**  | Desenhar, fotografar, visitar exposições |

---


| **Nome**     | Camila Nogueira                  |
|-------------|----------------------------------|
| **Idade**    | 24                               |
| **Cursando** | Psicologia                       |
| **Dispositivos** | Smartphone, Notebook         |
| **Objetivo** | Criar discussões sobre comportamento humano e saúde mental |
| **Hobbies**  | Escrever artigos, assistir documentários, praticar meditação |


## Histórias de Usuários

Com base na análise das personas forma identificadas as seguintes histórias de usuários:

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
| Estudante universitário|Acessar publicações e grupos sobre minha faculdade        | Obter dicas sobre disciplinas, professores e rotinas acadêmicas         |
|Aluno veterano  | Compartilhar materiais de estudo e experiências acadêmicas            | Ajudar outros estudantes a se prepararem melhor para suas disciplinas|
| Aluno que deseja interagir com estudantes de outras instituições | Ter um espaço para discutir temas acadêmicos e trocar conhecimentos     |Expandir minha rede de contatos e aprender com diferentes perspectivas|



## Requisitos

As tabelas que se seguem apresentam os requisitos funcionais e não funcionais que detalham o escopo do projeto. Para determinar a prioridade de requisitos, aplicar uma técnica de priorização de requisitos e detalhar como a técnica foi aplicada.

<strong>Crie no mínimo 12 Requisitos funcionais, 6 não funcionais e 3 restrições</strong>
<strong>Cada aluno será responsável pela execução completa (back, web e mobile) de pelo menos 2 requisitos que será acompanhado pelo professor</strong>
### Requisitos Funcionais


| **ID**  | **Descrição do Requisito** | **Prioridade** | **Responsável** |
|---------|----------------------------|----------------|-----------------|
| RF-001  | O sistema deve permitir que os usuários se cadastrem e criem perfis personalizados | Alta | Brian Mucio Duarte |
<<<<<<< HEAD
| RF-002  |  O sistema deve permitir que os usuários atualizem a foto do perfil.| Média | Brian Mucio Duarte  |
| RF-003  | 	O sistema deve permitir que os usuários comentem nas publicações| Alta| Luiza Maria da Silva Machado |
| RF-004  | O sistema deve permitir curtir postagens.| Baixa | Luiza Maria da Silva Machado |
| RF-005  |  O sistema deve permitir que os administradores do sistema monitorem e modifiquem os conteúdos postados  | Alta | Mateus Salomé Rocha Silva |
| RF-006  | 	O sistema deve permitir que os usuários realizem logout com segurança. | Média | Mateus Salomé Rocha Silva |
| RF-007  | O sistema deve permitir que os usuários enviem mensagens privadas para outros usuários | Baixa | Mateus Salomé Rocha Silva |
| RF-008  | O sistema deve permitir que os usuários apaguem mensagens enviadas no chat. | Alta | Douglas Henrique de Sousa e Silva |
| RF-009  |  	O sistema deve notificar os usuários quando receberem uma nova mensagem ou interação.| Média| Douglas Henrique de Sousa e Silva  |
| RF-010  |  	O sistema deve permitir que os usuários visualizem notificações |Baixa| Marcelly Giovanna De Souza e Maia  |
| RF-011  | O sistema deve permitir que o usuário busque conexões pelo nome da pessoa.   |Baixa| Marcelly Giovanna De Souza e Maia  |
| RF-012  | 	O sistema deve permitir que os usuários participem de comunidade| Alta | Erika Negreiros |
| RF-013  | 	O sistema deve permitir que um usuário autenticado crie uma nova comunidade informando nome, descrição, imagem de perfil e lista de membros.| Alta | Erika Negreiros |
| RF-014  | O sistema deve permitir que o usuário insira uma legenda nas postagens. | Média | Erick Cambraia Nunes |
| RF-015  | O sistema deve permitir que o usuário adicione imagens às suas postagens.| Média | Erick Cambraia Nunes |
=======
| RF-002  | O sistema deve permitir que o usuário exclua suas próprias postagens. | Alta| Erick Cambraia Nunes |
| RF-003  | O sistema deve permitir que os usuários compartilhem e acessem materiais  | Alta | Erika Negreiros |
| RF-004  | O sistema deve possibilitar a postagem de mensagens e comentários nas discussões de grupo | Alta | Douglas Henrique de Sousa e Silva |
| RF-005  | O sistema deve permitir que os usuários publiquem e visualizem conteúdos  | Média| Luiza Maria da Silva Machado |
| RF-006  | O sistema deve permitir que o usuário busque conexões pelo nome da pessoa.| Média | Marcelly Giovanna de Souza e Maia |
| RF-007  | O sistema deve possibilitar a criação de eventos acadêmicos e notificações sobre os mesmos | Média | Mateus Salomé Rocha Silva |
| RF-008  | O sistema deve permitir que os membro de comunidade verifique todos os outros membros que pertecem àquela comunidade | Média | Brian Mucio Duarte |
| RF-009  | Os usuários devem poder compartilhar textos, imagens e links para trocar conhecimento e experiências.| Média | Erick Cambraia Nunes |
| RF-010  | O sistema deve permitir responder comentários em postagens.| Baixa | Erika Negreiros |
| RF-011  | O sistema deve permitir que os usuários enviem mensagens privadas para outros usuários | Baixa | Douglas Henrique de Sousa e Silva |
| RF-012  | O sistema deve permitir curtir postagens.| Alta | Luiza Maria da Silva Machado |
| RF-013  | O sistema deve permitir que os administradores do sistema monitorem e modifiquem os conteúdos postados  | Alta | Mateus Salomé Rocha Silva |
| RF-014  | Visualizar a lista de todos os amigos conectados ao perfil do usuário. |Baixa| Marcelly Giovanna De Souza e Maia  |


>>>>>>> development

## Requisitos Não Funcionais

Além dos requisitos funcionais, o sistema também precisa atender a algumas necessidades técnicas que garantam a performance, segurança e usabilidade. A priorização foi feita com base na importância para a integridade do sistema e para uma experiência de usuário otimizada.

| **ID**  | **Descrição do Requisito Não Funcional** | **Prioridade** | **Responsável** |
|---------|------------------------------------------|----------------|-----------------|
| RNF-001 | O sistema deve ser responsivo para garantir uma boa experiência em dispositivos móveis | Alta | Marcelly Giovanna de Souza e Maia |
| RNF-002 | O sistema deve garantir o tempo de resposta de no máximo 3 segundos para a maioria das requisições | Alta | Mateus Salomé Rocha Silva |
| RNF-003 | O sistema deve ser compatível com os navegadores modernos e dispositivos Android/iOS | Alta | Brian Mucio Duarte |
| RNF-004 | O sistema deve ser escalável para suportar pelo menos 10.000 usuários simultâneos sem perda de desempenho | Média | Erick Cambraia Nunes |
| RNF-005 | O sistema deve garantir a segurança dos dados do usuário com criptografia de ponta a ponta | Alta| Erika Negreiros |
| RNF-006 | O sistema deve ser acessível, atendendo às normas de WCAG 2.1 para acessibilidade | Baixa | Douglas Henrique de Sousa e Silva |
|


## Restrições

O projeto está restrito pelos itens apresentados na tabela a seguir.

|ID| Restrição                                             |
|--|-------------------------------------------------------|
|R-001|	O projeto deverá ser entregue até o final do semestre.|
|R-002|	Não pode ser desenvolvido um módulo de backend.|
|R-003|	O sistema deve operar exclusivamente em uma arquitetura cliente-servidor baseada em serviços já existentes para armazenamento e processamento de dados.|
|R-004|	O projeto deve ser desenvolvido utilizando tecnologias compatíveis com dispositivos móveis e navegadores modernos.|
|R-005|	O design da plataforma deve seguir os princípios de acessibilidade definidos na norma WCAG 2.1.|
|R-006|	O armazenamento de dados deve ser feito apenas em serviços de terceiros já estabelecidos (ex: Firebase, Supabase).|
|R-007|	A autenticação dos usuários deve ser realizada por meio de provedores externos (ex: Google, Facebook).|
|R-008|	Não será permitida a exibição de anúncios pagos na plataforma durante o período de desenvolvimento.|
|R-009|	O código-fonte do projeto deve ser documentado para facilitar futuras manutenções.|
|R-010|	O sistema deve funcionar com um banco de dados NoSQL, devido à natureza dinâmica dos conteúdos compartilhados.|
|R-011|	O sistema deve garantir um consumo de recursos eficiente, otimizando a utilização de memória e processamento.|
|R-012|	O tempo máximo para resposta de uma requisição do usuário não pode ultrapassar 3 segundos.|
|R-013|	A plataforma deve ser de código aberto durante o período de desenvolvimento, permitindo contribuições da comunidade.|
|R-014|	A infraestrutura do projeto deve ser compatível com os serviços gratuitos das plataformas escolhidas para hospedagem e armazenamento de dados.|


## Diagrama de Casos de Uso

O diagrama de casos de uso constitui uma etapa fundamental no processo de modelagem de sistemas, sendo desenvolvido após a elicitação de requisitos. Esta ferramenta utiliza um modelo gráfico, acompanhado de uma tabela que descreve de forma sucinta os casos de uso e os atores envolvidos. O diagrama visa definir a fronteira do sistema e detalhar os requisitos funcionais, identificando claramente os atores, os casos de uso e os relacionamentos entre eles. Essa representação facilita a compreensão do comportamento esperado do sistema, proporcionando uma visão estruturada das interações e servindo como base para o desenvolvimento e validação do projeto.

![pucbook](https://github.com/user-attachments/assets/cbffc2f1-c428-4508-9a91-4a7a1b88a6bd)



# Gerenciamento de Projeto

O gerenciamento do projeto PucBook adota uma abordagem estruturada, fundamentada nas diretrizes do PMBoK v6, proporcionando uma visão multidisciplinar e integrada de todas as fases do desenvolvimento. Para o controle de versão, utiliza-se o Git, ferramenta que permite o acompanhamento detalhado de cada etapa e favorece a colaboração contínua entre os membros da equipe.
Conforme estabelecido pelo PMBoK, a integração eficiente das áreas de conhecimento é essencial para o sucesso do projeto. A gestão isolada de escopo, do cronograma pode comprometer sua viabilidade. Por exemplo, a ampliação do escopo impacta diretamente o cronograma, exigindo ajustes em outras áreas para manter o equilíbrio do projeto. Dessa forma, a integração desses elementos é fundamental para assegurar que o desenvolvimento ocorra conforme planejado, sem comprometer a qualidade ou os prazos estabelecidos.


## Gerenciamento de Tempo

A organização das atividades do projeto segue uma sequência lógica, representada por um diagrama que identifica as dependências entre elas e determina o caminho crítico. Esse caminho corresponde ao conjunto de atividades que define o tempo total necessário para a conclusão do projeto, de modo que qualquer atraso nessas etapas impacta diretamente o prazo final.<br>

![---](https://github.com/user-attachments/assets/e17f6def-3f89-4bde-a8cb-58b53e9fc484)



Além disso, o Gráfico de Gantt é uma ferramenta essencial para o planejamento e controle do cronograma do projeto PucBook. Ele apresenta as atividades distribuídas ao longo de uma linha do tempo, permitindo visualizar o início e o término de cada tarefa, bem como suas interdependências.
Nesse gráfico, cada tarefa é representada por uma barra horizontal, cuja posição indica as datas de início e conclusão, enquanto seu comprimento reflete a duração estimada. Esse modelo facilita o acompanhamento do progresso e possibilita a identificação de atividades que podem ser executadas simultaneamente ou que possuem interligações estratégicas.

![pucbook](https://github.com/user-attachments/assets/d4bb5e7c-1c9a-4e01-ab9c-04fdddfd3ccb)


## Gerenciamento de Equipe

O desenvolvimento da plataforma PucBook faz uso do GitHub Project como ferramenta de gerenciamento de tarefas. Essa solução possibilita a organização de sprints, o monitoramento do progresso das atividades e a colaboração direta entre os membros da equipe, garantindo um fluxo de trabalho otimizado dentro do GitHub.
A interface intuitiva do GitHub Project permite a visualização clara do status de cada etapa do projeto, contribuindo para uma gestão eficiente. A imagem a seguir ilustra a utilização dessa ferramenta no acompanhamento das atividades do projeto.


![cee8836c-287d-4e4a-b457-fe431295e251](https://github.com/user-attachments/assets/8470177b-0139-474a-b757-ee35b153888b)


## Gestão de orçamento

![Gestão de orçamento - PucBook](https://github.com/user-attachments/assets/8776075b-d3b3-400b-8109-f8bf81235a19)


# Metodologia

Para o desenvolvimento do projeto será seguido a metologia a seguir, abrangendo:

• Ambientes de trabalho: Ambientes necessários para o desenvolvimento para garantir a integridade do sistema e minimização de erros durante testes e implantação

• Controle de versão: Gestão do código-fonte será realizado por meio de um sistema de controle de versão, especificamente o Git. Possibilitando o rastreamento de alterações e colaborações entre os membros do grupo

• Processos: Fluxos de trabalho padronizado para o desenvolvimento do projeto, garantindo uma entrega contínua e organizada de todo o fluxo.

• Ferramentas: Definido as ferramentas que serão utilizadas para a elaboração do projeto

## Relação de Ambientes de Trabalho

Linguagens utilizadas|Framework/banco utilizados
|:------------------|:--------:| 
|HTML|React |
|CSS|React Native |
|TypeScript| MongoDB |

Ambiente de Trabalho|Plataforma|Link de Acesso
|:------------------|:--------:|:------------:| 
|Repositório|GitHub|[GitHub](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025) |
|IDE|Visual Studio Code| [VS Code](https://code.visualstudio.com/) |
|Documentos do Projeto|GitHubDocs| [GitHubDocs](https://github.com/ICEI-PUC-Minas-PMV-ADS/pmv-ads-2025-1-e4-proj-infra-t4-grupo05_03_2025/tree/main/docs) |
|Projeto de Interface e WireFrames| Figma | [Figma](https://www.figma.com/design/RDWlPSwB4T758cZrJxUhUy/PucBook?node-id=0-1&m=dev&t=mcctOVuzV1psEBKk-1) |
|Gerenciamento do Projeto| Github Projects| [GitHubProjects](https://github.com/orgs/ICEI-PUC-Minas-PMV-ADS/projects/1708) |
|Ferramenta de testes| Insomnia/Postman | [Insomnia](https://insomnia.rest/) / [Postman](https://www.postman.com/) |

## Controle de Versão

A ferramenta de controle de versão adotada no projeto foi o
[Git](https://git-scm.com/), sendo que o [Github](https://github.com)
foi utilizado para hospedagem do repositório.

O projeto segue a seguinte convenção para o nome de branches:

- `main`: versão estável já testada do software
- `development`: versão de desenvolvimento do software
- `feature/estruturacaoProjeto`: versão em testes do software 

Quanto à gerência de issues, o projeto adota a seguinte convenção para
etiquetas:

- `documentation`: melhorias ou acréscimos à documentação
- `bug`: uma funcionalidade encontra-se com problemas
- `duplicate`: solicitação de issue ou pull já existente
- `enhancement`: uma funcionalidade precisa ser melhorada
- `feature`: uma nova funcionalidade precisa ser introduzida
- `good first issue`: melhor para iniciantes
- `help wanted`: requer atenção extra por parte dos membros do grupo
- `invalid`: precisa ser corrigido
- `question`: mais informações são necessárias para conclusão da tarefa
- `wontfix`: não será trabalhado

A branch main armazena a versão estável do projeto, enquanto a development e a feature são compartilhadas por toda a equipe para desenvolvimento e testes, respectivamente. Novas funcionalidades são implementadas em branches temporárias, que, após testes e revisão de código, são integradas à branch development. Os merges são realizados com resolução prévia de conflitos para manter a estabilidade do fluxo de trabalho. Commits frequentes e bem descritos são incentivados, e as issues no GitHub são organizadas por categoria e atribuídas aos responsáveis, facilitando a gestão de bugs, melhorias e tarefas. A comunicação regular com o Scrum Master garante um fluxo organizado de criação e uso das branches de maneira correta para que o desenvolvimento ocorra de maneira contínua e organizada.

## Gerenciamento de Projeto

### Divisão de Papéis

A equipe utiliza metodologias ágeis, tendo escolhido o Scrum como base para definição do processo de desenvolvimento. O uso do Scrum permite que a equipe se mantenha organizada e focada em entregas iterativas, promovendo a adaptação contínua às necessidades do projeto.

Além do Scrum, a equipe também implementa o Kanban para visualizar o fluxo de trabalho e gerenciar as tarefas em andamento. A prática de brainstormings regulares ajuda na geração de ideias inovadoras e na resolução de problemas, enquanto os briefings garantem que todos os membros estejam alinhados quanto aos objetivos e expectativas.

As reuniões semanais proporcionam um espaço para a equipe discutir o progresso, compartilhar feedback e ajustar as prioridades, assegurando que todos estejam engajados e informados sobre o andamento do projeto.

A equipe está organizada da seguinte maneira:

• Brian: Scrum Master;

• Product Owner: Marcelly;

• Equipe de design: Luiza;

• Equipe de desenvolvedores: Mateus, Douglas e Erick;
<
• Equipe de QA: Erika;<br>

### Processo

A equipe adota metodologias ágeis, utilizando o Scrum como base e o Kanban para gerenciar o fluxo de trabalho. Realizamos brainstorming, briefings e reuniões semanais para garantir comunicação e colaboração contínuas. Essa abordagem permite priorizar tarefas, acompanhar o progresso e manter todos alinhados com os objetivos do projeto.

- Planejado: Lista de tarefas que precisam ser realizadas para entrega do projeto
- Em desenvolvimento: Lista de tarefas que já foram iniciadas
- Testes: Listas de tarefas que foram finalizadas mas precisam ser testadas antes de seguir o fluxo de desenvolvimento
- Correções: Lista de tarefas que estão sendo revisadas e corrigidas
- Finalizados: Lista de tarefas que foram finalizadas e podem seguir o fluxo de desenvolvimento até a branch principal
  
![Kaban](https://github.com/user-attachments/assets/b0636b9a-ce29-444d-bd9f-bc97b1acb21b)

### Ferramentas

As ferramentas utilizada pelo grupo compreende:

- Editor de código;
- Ferramentas para comunicação
- Ferramentas de design
- Ferramentas de diagramação

| Classificação | Ferramenta | Motivo | 
|------------|---------------| ----------- |
| Editor de Código | VS Code | O VS Code foi escolhido, pois é um editor de código-fonte poderoso e altamente customizável, ideal para desenvolvimento de software. Oferecendo ampla variedade de linguagens de programação, extensões, ferramentas de depuração, controle de versão e integração com plataformas como github |
| Comunicação|  Teams, WhatsApp | WhastApp utilizado para comunicação rápida entre a equipe do projeto pela facilidade de uso. Teams foi utilizado pelo grupo para encontro remotos, sendo escolhido pois facilita a colaboração remota entre os membros do grupo permitindo registrar evidências e documentações após encontros da equipe favorecendo a organização e distribuição de tarefas|
| Controle de Versão | Git e Github | O GitHub é essencial para versionamento de código, hospedagem de repositórios e gerenciamento do fluxo de trabalho do desenvolvimento. Ele permite que os membros do grupo colaborem simultaneamente, fazendo alterações no código e mantendo um histórico detalhado de todas as modificações. |
| Ferramenta de design | Figma | O Figma foi escolhido devido a sua facilidade para desenvolver e compartilhar esboços, fluxos de interface, e outros aspectos visuais do projeto. Sua capacidade de colaboração em tempo real permite que os membros do time trabalhem juntos para iterar e revisar rapidamente os conceitos visuais, assegurando que todos estejam alinhados com a visão do produto. |
| Diagrama | Lucidchart | Escolhido pela agilidade na criação de fluxogramas e diagramas.  |




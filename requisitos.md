# Requisitos — Minha Estante

## Ator
- **Usuário (leitor):** pessoa que cadastra, organiza e avalia os livros da sua coleção.

## Requisitos Funcionais (RF)

### Conta e acesso
| ID | Descrição |
|---|---|
| RF01 | O sistema deve permitir que o usuário se cadastre com nome, e-mail e senha. |
| RF02 | O sistema deve permitir login e logout do usuário. |
| RF03 | O sistema deve permitir que o usuário edite seus dados de perfil. |

### Livros
| ID | Descrição |
|---|---|
| RF04 | O sistema deve permitir adicionar um livro à estante (título, autor, gênero, sinopse, ano). |
| RF05 | O sistema deve permitir editar e remover um livro da estante. |
| RF06 | O sistema deve permitir enviar uma imagem de capa para o livro. |
| RF07 | O sistema deve permitir classificar o livro por status: *quero ler*, *lendo* ou *lido*. |
| RF08 | O sistema deve permitir registrar a página atual de um livro em leitura. |

### Avaliação
| ID | Descrição |
|---|---|
| RF09 | O sistema deve permitir avaliar um livro com nota de 1 a 5 estrelas. |
| RF10 | O sistema deve permitir escrever uma resenha/comentário sobre o livro. |

### Busca e organização
| ID | Descrição |
|---|---|
| RF11 | O sistema deve permitir buscar livros por título ou autor. |
| RF12 | O sistema deve permitir filtrar livros por status e por gênero. |
| RF13 | O sistema deve exibir estatísticas da estante (total de livros, livros lidos, páginas lidas, nota média). |

### Recomendações
| ID | Descrição |
|---|---|
| RF14 | O sistema deve sugerir livros ao usuário com base nos gêneros dos livros que ele avaliou melhor. |
| RF15 | O sistema deve exibir uma seção "Recomendados pra você" na tela principal da estante. |
| RF16 | O sistema deve permitir que o usuário descarte uma recomendação (ela não deve reaparecer). |

### Fora do MVP (versão futura)
| ID | Descrição |
|---|---|
| RF17 | O sistema poderá ter perfil público, visível a outros usuários. |
| RF18 | O sistema poderá permitir tags personalizadas nos livros. |

## Requisitos Não Funcionais (RNF)

| ID | Descrição |
|---|---|
| RNF01 | A interface deve ser responsiva (funcionar em desktop e mobile). |
| RNF02 | As senhas devem ser armazenadas com hash (nunca em texto puro). |
| RNF03 | Os dados devem ser persistidos em banco relacional (PostgreSQL). |
| RNF04 | A API deve seguir o padrão REST, com respostas em JSON. |
| RNF05 | O acesso aos dados de um usuário deve exigir autenticação (token JWT). |
| RNF06 | O código deve ser versionado em repositório Git. |
| RNF07 | A interface deve ter foco visível no teclado e contraste adequado (acessibilidade básica). |

## Regras de Negócio (RN)

| ID | Descrição |
|---|---|
| RN01 | Um livro só pode receber avaliação (nota/resenha) se o status for *lido*. |
| RN02 | A nota de avaliação deve estar entre 1 e 5. |
| RN03 | Um usuário só pode ver, editar ou remover os livros da própria estante. |
| RN04 | A página atual de um livro não pode ser maior que o total de páginas cadastrado. |
| RN05 | Uma recomendação deve ser baseada nos gêneros dos livros marcados como *lidos* com nota ≥ 4. |
| RN06 | Um livro já presente na estante do usuário não deve ser recomendado a ele. |
| RN07 | Uma recomendação descartada pelo usuário não deve ser sugerida novamente. |

## Fora de escopo (por enquanto)
- Compra/venda de livros ou integração com lojas.
- Chat ou mensagens entre usuários.
- Aplicativo mobile nativo (fica só web, responsivo).

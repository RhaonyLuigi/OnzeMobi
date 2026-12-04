# ONZE mobi

Repositório: [RhaonyLuigi/OnzeMobi](https://github.com/RhaonyLuigi/OnzeMobi).

Prévia para a equipe: [abrir ONZE mobi](https://rhaonyluigi.github.io/OnzeMobi/).

## Prévia no GitHub Pages

A publicação é feita automaticamente pelo workflow **Publish app to GitHub Pages** a cada atualização da branch `main`. Ele instala as dependências, verifica TypeScript e lint, gera a versão web e publica o resultado. O progresso aparece na aba **Actions** do repositório. A prévia é pública e usa os mesmos dados demonstrativos do app local.

O comando `npm run build:pages` gera `dist-pages` com as páginas estáticas e o prefixo `/OnzeMobi`. Essa configuração fica isolada em `app.config.ts` e no script de exportação: `npm run web` e os builds Android/iOS continuam com seus caminhos normais. Os arquivos gerados não precisam ser enviados manualmente ao GitHub.

Front-end mobile em React Native, Expo e TypeScript, implementado a partir do [design no Figma](https://www.figma.com/design/38myHc0zWLNJBN1GMdZskU/Sem-t%C3%ADtulo?node-id=0-1).

## Executar

### Recriar o ambiente

Use **Node.js 24.x**, a mesma versão principal configurada no workflow, npm incluído com o Node e Git. Não é necessário instalar Expo CLI globalmente, banco de dados ou servidor para executar esta versão. As dependências exatas estão registradas em `package-lock.json`.

```sh
git clone https://github.com/RhaonyLuigi/OnzeMobi.git
cd OnzeMobi
node --version
npm --version
npm ci
npm run web
```

Abra o endereço exibido pelo Expo, normalmente `http://localhost:8081`. Para fixar a porta usada nos testes: `npm run web -- --port 8081`. Em uma cópia já existente, execute os comandos dentro da pasta que contém `package.json`. `npm ci` recria as dependências a partir do arquivo de versões; não copie `node_modules` de outra máquina.

Para visualizar no celular, execute `npm start` e abra o projeto em uma versão do Expo Go compatível com o SDK 58, ou em um development build. O computador e o celular precisam estar na mesma rede. `npm run android` abre um emulador Android já configurado. A execução em simulador iOS exige macOS.

### Tecnologias e dados locais

O projeto usa Expo SDK 58, React Native 0.88, React 19, TypeScript e Expo Router. AsyncStorage mantém a simulação, a sessão demonstrativa de login e os dados do usuário no dispositivo; não existe sincronização entre aparelhos nem banco de dados remoto. As imagens necessárias já estão no repositório: não é preciso acesso ao Figma para iniciar o app.

## 1.3 Documentação e guia de implantação

### Variáveis de ambiente da versão atual

**Nenhuma chave de API ou variável de ambiente é obrigatória para recriar o protótipo atual.** A aba Viagem utiliza `src/features/trip.ts`, com respostas e planos locais; não faz chamadas a modelos de IA. Mapa, eletropostos, autenticação e recargas também são demonstrativos.

O arquivo [`.env.example`](.env.example) descreve essa configuração. Copiá-lo é opcional:

```powershell
# Windows PowerShell, na raiz do projeto
Copy-Item .env.example .env
```

```sh
# macOS ou Linux
cp .env.example .env
```

| Variável               | Uso                                                                                                                                               | Obrigatória agora          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| `ONZE_PAGES_BASE_PATH` | Prefixo de publicação consumido por `app.config.ts`. `build:pages` já define `/OnzeMobi` automaticamente. Deixe ausente no desenvolvimento local. | Não configurar manualmente |
| `EXPO_NO_TELEMETRY`    | O script de publicação define `1` para desabilitar a telemetria da CLI durante a exportação.                                                      | Não configurar manualmente |
| `EXPO_PUBLIC_API_URL`  | Nome proposto para o endereço público de um futuro backend. Está comentado no exemplo e ainda não é lido pelo aplicativo.                         | Não                        |

Não defina `ONZE_PAGES_BASE_PATH` no `.env` usado no dia a dia: isso alteraria os caminhos locais. Arquivos `.env` e suas variantes locais estão no `.gitignore`; somente exemplos sem credenciais devem ser versionados.

### Configuração de serviços de inteligência artificial

**Esta seção documenta uma integração futura. Não existe backend de IA neste repositório e preencher os exemplos não ativa IA na versão atual.** Para uma entrega que exija inferência real, ainda será necessário implementar e validar a integração.

A arquitetura prevista é: aplicativo → backend autenticado da equipe → provedor de IA. O backend também precisará consultar serviços de mapas e dados de eletropostos para fornecer fatos ao assistente. Um modelo de linguagem, sozinho, não comprova rotas, disponibilidade, tarifas ou distâncias.

O arquivo [`docs/ia-backend.env.example`](docs/ia-backend.env.example) registra um exemplo de configuração para um futuro backend que use a OpenAI:

| Variável proposta     | Onde configurar                                                           | Finalidade                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `OPENAI_API_KEY`      | Apenas no ambiente do backend ou no gerenciador de segredos da hospedagem | Chave privada do projeto do provedor. Nunca incluir no app ou no repositório.                                                   |
| `OPENAI_MODEL`        | Backend                                                                   | Identificador de um modelo disponível para a conta, escolhido e testado pela equipe. O exemplo não assume um modelo padrão.     |
| `PORT`                | Backend                                                                   | Porta sugerida `3000` no desenvolvimento, separada da porta `8081` do app.                                                      |
| `ALLOWED_ORIGIN`      | Backend                                                                   | Origem web autorizada, como `http://localhost:8081`; na publicação, `https://rhaonyluigi.github.io`, sem o caminho `/OnzeMobi`. |
| `EXPO_PUBLIC_API_URL` | Futuro frontend e ambiente de build                                       | URL pública do backend da equipe. Não é uma chave e ainda depende de código que a consuma.                                      |

Esses nomes constituem uma proposta de configuração, não opções de um servidor já implementado. Outros provedores exigirão suas próprias credenciais e um adaptador no backend.

Passos para a equipe implementar a integração:

1. Criar um projeto na plataforma do provedor escolhido e gerar uma chave de API. No exemplo OpenAI, seguir o [guia oficial de configuração da API](https://developers.openai.com/api/docs/quickstart). Configurar permissões e limites de uso do projeto.
2. Criar o backend separado e configurar `OPENAI_API_KEY` e `OPENAI_MODEL` no seu ambiente. O arquivo de exemplo deve ser copiado para o diretório desse servidor, não para o frontend. Nenhuma senha de login do usuário deve ser enviada ao modelo.
3. Implementar autenticação no servidor, validação das mensagens, limites de requisição e tratamento de falhas. Para a versão web, configurar as origens permitidas. A restrição de origem não substitui autenticação.
4. Integrar mapas e fontes de eletropostos e validar os resultados antes de apresentá-los como dados reais. Documentar as credenciais desses provedores quando forem escolhidos.
5. Implementar no app o cliente HTTP e substituir o plano local de `src/features/trip.ts` pela resposta do backend, com estados de carregamento e erro. Somente nessa etapa configurar `EXPO_PUBLIC_API_URL` para o endpoint da equipe. Em um celular, `localhost` se refere ao próprio aparelho; usar um endereço acessível na rede ou HTTPS.
6. Hospedar o backend em um serviço que execute código de servidor. Configurar seus segredos ali e gerar novamente o frontend com a URL pública correta. O GitHub Pages publica arquivos estáticos e não executa esse backend.
7. Testar uma chamada real, credencial ausente/inválida, indisponibilidade, limites e validação das rotas. Confirmar que nenhuma credencial aparece no bundle ou nas requisições do navegador ao provedor.

Variáveis `EXPO_PUBLIC_*` são incorporadas ao aplicativo e podem ser lidas pelo usuário. Portanto, **não use `EXPO_PUBLIC_OPENAI_API_KEY`** nem inclua a chave em código, assets ou configurações públicas. A URL pública do backend pode usar esse prefixo. Consulte a [documentação de variáveis do Expo](https://docs.expo.dev/guides/environment-variables/) para o carregamento no desenvolvimento e nos builds. Uma mudança nessas variáveis exige atualizar a aplicação carregada; no site estático, gerar e publicar um novo build.

### Implantar a versão web no GitHub Pages

Para recriar a publicação em um repositório sob seu controle:

1. Manter os arquivos do projeto, `package-lock.json` e `.github/workflows/pages.yml` na raiz do repositório.
2. Em **Settings → Pages → Build and deployment**, selecionar **GitHub Actions** como origem da publicação.
3. Enviar a branch `main` ou executar **Publish app to GitHub Pages** pela aba **Actions**, usando `workflow_dispatch`.
4. Aguardar os jobs `build` e `deploy` terminarem com sucesso e abrir o endereço informado no ambiente `github-pages`.

O workflow atual usa Node 24, `npm ci`, TypeScript, lint, exportação web e as ações de publicação. Não depende de uma chave de IA nem de um token pessoal: o deploy utiliza as permissões `pages: write` e `id-token: write` configuradas no próprio workflow. A configuração segue o [fluxo oficial de publicação do GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

Para validar a exportação local antes de publicar:

```sh
npm run typecheck
npm run lint
npm run build:pages
```

O resultado fica em `dist-pages`, com `.nojekyll` e as rotas estáticas. Para este repositório, o prefixo é `/OnzeMobi`. Em um fork com outro nome, ajustar `ONZE_PAGES_BASE_PATH` em `scripts/build-pages.mjs`; ele deve corresponder ao caminho do novo site. Não versionar a pasta gerada.

### Verificação após instalar e solução de problemas

- Ao abrir `/`, a Home deve aparecer sem solicitar conta. Escolha um modelo para simulação, ajuste a bateria e confira a atualização do orçamento.
- Ao tentar recarregar, abrir Viagem, QR Code ou Perfil, um visitante deve ser encaminhado ao login. Após entrar, o fluxo solicitado deve continuar. O login atual é uma demonstração local, sem verificação de identidade por servidor.
- Para testar sem instalar um navegador manualmente: `npx playwright install chromium` e `npm test`. O Playwright usa a porta `8081`; feche um processo antigo ou confirme que ele está servindo este projeto.
- Se o cache de desenvolvimento estiver desatualizado, pare o processo e execute `npm run web -- --clear`. Se a instalação falhar, confira a versão do Node e execute novamente `npm ci`.
- Se o site publicado apresentar assets ou páginas ausentes, confira os jobs em Actions, a presença de `.nojekyll` no artefato e o prefixo `/OnzeMobi` no build.
- Se a conversa de viagem apresentar o mesmo cenário de 420 km para cidades diferentes, esse é o comportamento demonstrativo atual; não é falha de uma chave de API.
- Para reiniciar os dados de demonstração no navegador, limpe apenas a chave `onze-mobi:v1` do armazenamento local do site, pelas ferramentas do navegador. Isso remove os dados locais deste protótipo, inclusive veículos e histórico; faça isso somente se quiser descartá-los.

## Explorar a prévia

A entrada abre na **Home**, com simulação gratuita sem conta. O visitante escolhe um modelo de referência sem informar placa, ajusta a bateria e simula energia, tempo e custo. Home, simulação e consulta do mapa são públicas. Iniciar o fluxo de recarga, usar QR Code, Viagem, Perfil e a garagem requer login. As escolhas da simulação são mantidas ao entrar; se o veículo ainda não estiver cadastrado, complete o cadastro antes de iniciar a recarga.

No login demonstrativo, informe um e-mail ou telefone e uma senha de exemplo. Não existe autenticação remota nem armazenamento de senhas. A sessão local de login é preservada; **Sair da conta** retorna à Home pública e volta a exigir login nos recursos de conta. Essa barreira de navegação não equivale a autenticação segura no servidor. **Continuar simulando sem login** e **Continuar com Google → Explorar prévia** mantêm o acesso como visitante; a opção Google não autentica o usuário.

- Home como primeira tela, sem login obrigatório. A fotografia de abertura com indicador aparece durante o carregamento das fontes, sem uma etapa adicional obrigatória de apresentação.
- Login, cadastro e recuperação de senha.
- Início com mais espaço entre as seções, resumo de bateria e simulação reorganizado e recarga em andamento.
- Mapa vetorial ilustrativo com arraste, zoom, aproximação animada do eletroposto e painel deslizante com tarifa, conectores, potência, vagas e comodidades de exemplo.
- QR Code visual e entrada manual de um código de exemplo, como `ONZE001`.
- Minha Garagem em popup no perfil, com cadastro, edição, remoção e seleção de veículos.
- Cadastro direto pelo início e botão de recarga após selecionar um veículo. A configuração exige um veículo e um eletroposto.
- Simulação por veículo, com bateria informada pelo usuário, capacidade, autonomia e limites de potência ajustáveis. Os valores de referência do catálogo são demonstrativos e variam conforme a versão real do carro. O carregador é escolhido em uma lista, o horário de início recebe máscara automática (`0730` → `07:30`) e a tela mostra a potência usada no cálculo, o limite do veículo e o término previsto.
- Os campos filtram a digitação: dados técnicos aceitam só números com `.` ou `,` dentro de limites exibidos abaixo de cada campo; a placa aceita os formatos Mercosul (`ABC1D23`) e antigo (`ABC1234`); o código do carregador aceita só letras e números; o nome aceita letras, espaços, hífen e apóstrofo.
- Aba Viagem com conversa demonstrativa, origem/destino, veículo, comparação de prioridades e lista de paradas ilustrativas. A conversa é preservada ao navegar e ao reabrir o app.
- Configuração, orçamento, confirmação, acompanhamento e conclusão de recarga.
- Perfil e janelas para conta, pagamento de exemplo (até 5 cartões, com escolha do principal), preferências e histórico.

Para finalizar uma sessão, abra **Detalhes da recarga → Concluir recarga de exemplo**. O resultado é salvo no histórico local. Veículos, perfil, preferências, cartão de exemplo e sessão também são preservados no dispositivo.

A troca do cartão principal vale para novas recargas. Uma sessão já iniciada e seu extrato mantêm o cartão escolhido no início. Perfis antigos e o cartão único das versões anteriores são migrados para o novo formato ao abrir o app.

Na conclusão, **Extrato** abre os dados da sessão e **Baixar extrato em PDF** gera um arquivo local. O histórico também abre o extrato de cada recarga. No navegador há download direto; em Android/iOS, o arquivo é salvo ou compartilhado pela janela do sistema. O documento usa uma cópia dos dados da sessão e é marcado como demonstração, sem cobrança real.

O ícone de sino ao lado da bateria configura um alerta até a meta da sessão. **Testar som** habilita e testa o áudio. O alerta dispara uma vez quando a bateria simulada atinge a porcentagem escolhida; é possível avançar a demonstração até o alerta pela mesma janela. Mantenha o app aberto e o volume ligado. Depois de recarregar a página, reative o áudio em **Testar som**. Se som/notificações forem bloqueados, há aviso visual. O navegador não monitora um carro real nem garante alertas com a aba fechada ou o aparelho bloqueado. O app nativo usa notificações locais permitidas pelo usuário; o disparo desta prévia também depende de ela continuar em execução.

Na aba **Viagem**, escreva o destino e depois a origem, ou uma mensagem como **De Brasília para Goiânia**. Compare **Menor tempo**, **Menor custo** e **Menos paradas**, e expanda a lista de recargas. O cenário local usa uma distância hipotética de **420 km**, independente das cidades informadas. Não há modelo de IA, geocodificação, cálculo de estradas ou consulta de eletropostos reais conectados. Os nomes dos postos são explicitamente exemplos. O módulo `src/features/trip.ts` concentra os dados e cálculos demonstrativos para posterior substituição por uma integração real.

A tela de **recarga** mostra bateria inicial/atual/meta, energia adicionada e restante, potência média, tempo restante, autonomia ilustrativa, preço por kWh e identificação do veículo/carregador. O botão **Voltar para o início** fica fixo no rodapé e mantém a sessão ativa. As informações também alimentam o resumo do início e a janela de detalhes. São valores de demonstração, sem telemetria real. Novas sessões guardam uma cópia do veículo e da meta para que esses dados não mudem ao navegar.

**Escopo:** somente front-end. Mapa, carregadores, capacidades, preços e sessões são dados de demonstração; não consulte esta prévia para planejar uma recarga real. Não há servidor, GPS, autenticação Google, recuperação por SMS/e-mail, câmera ou pagamentos reais. Use apenas dados de exemplo. As janelas secundárias sem um frame próprio no arquivo usam os mesmos componentes visuais do app.

## Organização

- `src/app`: rotas e layout do Expo Router.
- `src/screens`: telas e janelas.
- `src/components.tsx`: componentes compartilhados e layout adaptável.
- `src/design`: cores, tipografia e referências aos assets locais.
- `src/state.tsx`: navegação, cálculos e persistência com AsyncStorage.
- `src/features`: modelo da conversa, planos demonstrativos e resumo compartilhado da recarga.
- `assets/figma`: imagens e SVGs originais, sem URLs temporárias em execução.
- `design/reference`: referências locais do Figma, não versionadas por conterem links temporários. O app usa os assets já incluídos em `assets/figma`.
- `tests`: testes dos fluxos de usuário.
- `qa/screenshots`: saída local de capturas e geometria dos assets para revisão visual.
- `qa/feedback`: saída local de capturas da aba Viagem e da recarga ampliada em dois tamanhos de celular. Esses arquivos são gerados pelos scripts e não são versionados.

As telas seguem a referência de 402 × 874 pontos. Em alturas menores, o conteúdo rola e a navegação continua acessível. No navegador, o conteúdo central mantém a largura de um celular, sem relógio, ícones de sistema ou barra de iPhone simulados. Em Android/iOS, são respeitadas as áreas seguras reais do aparelho.

## Verificar e gerar

```sh
npm run typecheck
npm run lint
npx playwright install chromium
npm test
npm run build
```

Os testes cobrem validação de login, pesquisa e seleção no mapa, mudança do orçamento pelo controle de carga, conclusão e persistência da sessão, cadastro/remoção de veículo, entrada manual de código e navegação em uma tela de 360 × 740. O Playwright inicia a prévia automaticamente quando necessário.

Os testes adicionais verificam o acesso à Viagem com recarga ativa, conversa com origem/destino, validação de cidades iguais, comparação de custo, persistência do plano, nova conversa e retorno ao início com o botão fixo da recarga.

Os testes da abertura verificam a entrada pública pela Home e a ausência do relógio simulado nos diferentes layouts. Os testes de visitante verificam simulação sem placa/conta, continuidade após login e cadastro, acesso direto às páginas de conta, criação de conta com retorno ao recurso solicitado e saída da sessão.

Os testes do fluxo de recarga verificam cadastro pelo início, simulação ao trocar o modelo, garagem sem mudança de página, aproximação do mapa e limites do conector, alarme com som e disparo único após reabrir a página, além do download de um PDF válido e do acesso ao extrato pelo histórico.

`npm run build` exporta os bundles web, Android e iOS para `dist`. Essa exportação não produz um APK/IPA nem publica o app nas lojas. Nenhum serviço externo de produção foi configurado.

## Atualizações pelo chat

As alterações solicitadas neste projeto/chat devem ser validadas, registradas em commits e enviadas ao repositório configurado como `origin`, salvo pedido explícito para manter o trabalho apenas local. Essa preferência também está registrada em `AGENTS.md`. A sincronização ocorre a cada solicitação atendida; não há monitoramento em segundo plano.

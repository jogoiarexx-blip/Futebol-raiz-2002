# Futebol Raiz 2002 — V0.46.1

Jogo independente de futebol brasileiro inspirado na experiência dos jogos clássicos. Tudo em um HTML offline, sem dependências externas, ROMs ou ativos da Konami.

## Jogar
Abra index.html no navegador ou use o GitHub Pages após ativá-lo em Settings → Pages → Deploy from a branch → main → / (root) → Save.

## V0.6
- 104 clubes brasileiros fictícios: A, B e C com 20 clubes cada; D com 44.
- A–C: ida e volta, 38 rodadas; D: turno único, 43 rodadas. As rodadas restantes de outras divisões são simuladas ao final da divisão do usuário. Quatro acessos/rebaixamentos entre divisões adjacentes.
- Liga Master: copas estaduais conforme UF, copa nacional, Taça Continental (equivalente fictício da Libertadores), Copa Sul-Americana fictícia, Mundial. Mata-mata em partida única, folgas quando necessário e pênaltis simulados.
- Primeira temporada usa ranking inicial da Série A; a partir da segunda, G4 para Taça Continental e 5º–8º para Copa Sul-Americana. Título continental do clube do usuário abre o Mundial.
- 63 adversários estrangeiros fictícios além dos 104 nacionais. Troféus e histórico por temporada; finanças e elencos da V0.5 preservados.
- Abas Copas e Troféus na Liga Master. Copas não disputadas são simuladas na virada de temporada.
- Saves da liga e carreira V0.6 separados dos da V0.5; não há migração automática. Editor e escalações anteriores são preservados.

## Controles
WASD/setas: movimentação; J passe; K chute; I passe em profundidade; L cruzamento/carrinho; Shift correr; Q trocar; E finta; R chute colocado; F cobertura; Esc pausa. Toque e gamepad também disponíveis.

## Verificação
Sintaxe JavaScript conferida e teste de lógica com armazenamento em memória: cinco carreiras iniciais, calendários, 104 clubes únicos, tabelas completas, acesso, estadual, continental, Mundial, troféus e save. Interface e FPS em aparelhos reais ainda não foram testados nesta versão.

## Recomp PS1
Referência externa: https://github.com/Fabio-FJA/WE2002Recompiled . O README descreve recompilação MIPS → C para Windows x64 com PSXRecomp, SDL3 e OpenGL, usando disco legalmente obtido. Nenhum código ou ativo original foi incorporado. Não foi localizada licença na raiz (LICENSE); é preciso verificar permissões antes de qualquer reutilização direta.

Plano: estudar comportamento de passe, chute, câmera, IA e goleiros; implementar algoritmos originais e testes no motor JavaScript; avaliar C/C++ → WebAssembly apenas para módulos com licença compatível, sem distribuir ROMs, BIOS proprietária, código recompilado sem autorização ou ativos originais. Manter a versão web independente da versão nativa.

## V0.7 — Jogabilidade clássica (implementação própria)

- Passes ponderados pela direção, espaço, risco de interceptação e deslocamento do destinatário.
- Previsão de trajetória para escolher quem disputa a bola e orientar o goleiro.
- Condução com aproximação progressiva da bola, aceleração e mudança de direção suavizadas.
- Desvio de recepções difíceis, quique e atrito dependentes do tempo, rebotes do goleiro e recepção alta restrita à área.
- Apoio dos meias, infiltração dos atacantes e cobertura dos defensores.
- Mantidos os saves V0.6 e os campeonatos. Nenhum código externo, ROM ou módulo WebAssembly incorporado.

Validação: sintaxe JS; teste automatizado com DOM e armazenamento simulados de passe, recepção, defesa, restrição do goleiro fora da área, curva de aceleração, 60 segundos de simulação e temporada com acesso a partir da Série D. Ainda requer teste visual, controle físico e medição de FPS. Não é uma comparação medida com o WE2002 original.

## V0.7.1 — Organização do código

| Arquivo | Responsabilidade |
|---|---|
| index.html | Marcação e ordem de carga |
| assets/css/game.css | Estilos, HUD e menus |
| src/data/clubs.js | Dados dos clubes e estados |
| src/core/state.js | Estado compartilhado, utilitários e áudio |
| src/core/storage.js | Persistência e chaves dos saves |
| src/game/match.js | Início, encerramento, pausa e reinício |
| src/game/ball.js | Passes, chutes, domínio, trajetória e cabeceio |
| src/game/players.js | Movimento, busca e criação dos atletas |
| src/game/ai.js | Inteligência artificial e interceptação |
| src/game/rules.js | Faltas, desarmes e reinícios |
| src/game/physics.js | Simulação fixa, colisões e gols |
| src/input/controls.js | Teclado, toque e gamepad |
| src/render/canvas.js | Câmera, estádio, modelos, radar e desenho |
| src/teams/squads.js | Elencos, escalação, substituições e editor |
| src/competitions/league.js | Calendários, tabelas e acesso |
| src/competitions/cup.js | Copa nacional independente |
| src/career/master.js | Liga Master, mercado, finanças e interface |
| src/career/events.js | Estaduais, continentais, Mundial e troféus |
| src/ui/menu.js | Menu e HUD |
| src/main.js | Loop principal e inicialização |
| tests/smoke.cjs | Teste de fumaça Node.js |

Os scripts clássicos usam defer e compartilham o estado léxico; a ordem em index.html é importante. Ainda não são módulos ES com import/export. A separação é propositalmente conservadora para preservar a execução local sem servidor e não alterar o motor. A migração futura para módulos ES deve encapsular o estado e explicitar dependências, com testes a cada etapa.

Abra index.html mantendo todas as pastas; para desenvolvimento, execute `python -m http.server 8000` na raiz e acesse http://localhost:8000. Sem npm ou bibliotecas externas. Execute `node tests/smoke.cjs` para testar o carregamento em contextos de scripts separados. Mantidas as chaves de save V0.6.

Validação realizada: sintaxe de todos os arquivos JavaScript e comparação determinística entre código original e separado concatenado, com resultados idênticos em 60 segundos simulados, passes, acesso, carreira e Mundial. O teste de fumaça Node foi incluído, mas não executado nesta sessão. Teste em navegador físico e FPS pendentes.

## V0.8 — Renderização híbrida Three.js

- `src/render/three/view.js`: inicialização sob demanda, câmera, iluminação, sincronização com a simulação e fallback.
- `src/render/three/stadium.js`: campo, linhas, traves, redes estáticas, arquibancadas, torcedores instanciados e refletores procedurais.
- `src/render/three/actors.js`: modelos low-poly, juntas articuladas por grupos, uniformes, sombras projetadas simples, bola e animações procedurais.
- Menu principal e pausa permitem escolher Canvas ou 3D; preferência em chave local separada. O Canvas continua disponível, inclusive offline. Three.js r170 é importado de CDN versionada ao iniciar uma partida; precisa de rede no primeiro carregamento e WebGL2. Se falhar, o jogo continua no Canvas.
- Qualidade leve reduz a resolução interna e oculta a torcida 3D. Qualidade detalhada usa instâncias para a torcida e reutiliza geometria/material. Sem shadow maps.
- Não altera a física, IA, campeonatos, elencos ou as chaves de save. A versão 3D usa os mesmos dados do motor Canvas.

Testes realizados nesta sessão: sintaxe dos novos scripts, inicialização e renderização com API Three simulada (22 jogadores, radar, qualidade, noite, modo Canvas e perda de contexto). O primeiro teste falhou por um sombreado de variável no mock; corrigido no teste e reexecutado com sucesso. Não foi executado um navegador WebGL real, nem medido FPS ou validada a implantação Pages. Não inclui GLB, esqueletos importados, texturas fotográficas, redes deformáveis ou replay. As animações são articulações procedurais e os modelos são primitivos low-poly.

## V0.9 — Identidade visual e replay

- `src/render/three/textures.js`: texturas de gramado e camisas numeradas geradas em CanvasTexture e reutilizadas. Sem downloads de imagens.
- `src/render/three/actors.js`: cinco variações de corpo/cabelo, detalhes faciais condicionados à distância, novas poses de finta, cache de uniformes e limite de materiais texturizados.
- `src/render/three/stadium.js`: três variantes de estádio selecionadas pelo clube da casa, gramado texturizado no modo detalhado e rede com deformação visual amortecida após gol.
- `src/game/replay.js`: buffer de até 72 snapshots a 15 Hz, interpolação, reprodução em velocidade 0,8x e botão Pular. O loop suspende a simulação e restaura referências ao estado real após desenhar cada frame. Replay também funciona em Canvas.
- Preserva saves, campeonatos, Liga Master e regras; não inclui GLB, esqueletos importados, arquivos WebP, comemorações completas ou LOD geométrico. A rede tem deformação visual, sem alterar a física da bola.

Validação: sintaxe dos arquivos alterados e teste com API Three.js e Canvas simuladas: cena com 22 jogadores, texturas, troca de qualidade, mudança de estádio, replay, restauração das referências e tempo de jogo, encerramento automático e alternativa Canvas. Sem teste WebGL real, medição de FPS ou confirmação Pages nesta sessão.

## V0.10 — Atmosfera brasileira
- `src/audio/soundscape.js`: mixer Web Audio com volume geral, torcida, efeitos, intensidade de clássico regional (mesma UF), pressão perto do gol e reação ao gol. Ambiente e percussão sintetizados; sem gravações de cânticos reais.
- `src/audio/commentary.js`: frases originais em português, voz via Speech Synthesis do dispositivo, legendas, prioridade para gols/pênaltis e intervalo mínimo para comentários comuns. Disponibilidade/qualidade da voz varia conforme navegador.
- `src/ui/presentation.js`: escalações e formações antes da partida, clássico regional, botão para começar imediatamente, opções persistentes e faixa de campeão no fim de partida que decide título.
- Efeitos de campo, narração de chutes, defesas, gols, faltas, impedimentos, escanteios, pênaltis e encerramento; colisão simplificada com postes e travessão na linha de gol. Comemoração procedural 3D após replay.
- Menu principal e pausa: volumes independentes e opção de desativar apresentação e narração. Preserva as chaves de save existentes.
- Não inclui gravação humana de narrador/torcida, entrada em campo animada, cerimônia 3D com troféu nem novos modelos GLB.

Validação nesta sessão: sintaxe, testes JavaScript com DOM simulado (22 atletas, apresentação automática, desativação de apresentação, 60 segundos simulados, trave, gol, legenda, preferência de áudio e promoção da Série D), testes com Web Audio e Speech Synthesis simulados (mixer, reação da torcida, prioridade, voz pt-BR e mudo). O som real, animações WebGL, FPS, reprodução de voz em celulares e implantação Pages não foram validados. O arquivo smoke.cjs foi atualizado, mas não executado com Node nesta sessão.

## V0.11 — Multiplayer experimental
- `src/network/peer.js`: WebRTC DataChannel, oferta/resposta SDP manual, STUN público, anfitrião autoritativo, snapshots a ~15 Hz, inputs do convidado a ~20 Hz, interpolação com atraso de 95 ms, RTT, validação de dados e limite de buffer para snapshots.
- `src/input/second-player.js`: segundo jogador, controle do visitante, ações, seleção, chutes carregados e segundo gamepad no modo local. Marcador azul para P2 no anfitrião/local.
- `src/ui/multiplayer.js`: lobby, código de convite, resposta, revanche e histórico local das últimas 30 partidas finalizadas. Sem conta ou ranking global.
- No menu Multiplayer: P1 escolhe os clubes e gera convite; P2 cola o convite e gera resposta; P1 cola a resposta e inicia quando conectado. Compartilhe o código em privado, pois pode incluir informações de rede.
- GitHub Pages não exige servidor de simulação. A sinalização é manual (não são salas por código curto), e não existe serviço TURN configurado. Conexões por CGNAT ou NAT restritivo podem falhar. A rede congelada pode retornar se a mesma conexão WebRTC se recuperar; conexão fechada exige novo convite. Não há reconexão automática com novo peer nem migração de anfitrião.
- No online, apenas P1 simula regras, gols e relógio; P2 renderiza snapshots. Replay e apresentação pré-jogo desativados online. A pausa online abre um menu local e não pausa o adversário.
- Multiplayer local requer dois gamepads reconhecidos pelo navegador. Os campeonatos, Liga Master e saves continuam separados das partidas online.
- Testes nesta sessão: sintaxe dos módulos alterados, 60 segundos offline, movimento e chute local do P2, comandos remotos, validação, autoridade do host, snapshots, interpolação, congelamento e recuperação de estado lógico, histórico sem duplicatas e promoção da carreira, com DOM/transporte simulados. Foram adicionados `node tests/network.cjs` e atualização de `node tests/smoke.cjs`. Não houve execução real de WebRTC, negociação ICE, gamepads físicos, benchmark de rede ou confirmação do deploy Pages.

## V0.12 — Desempenho e preparação GameForge
- Menu Desempenho e pausa: perfis automático (resolução adaptativa), fixo (até 60 FPS) e econômico (até 30 FPS). Simulação continua com passo fixo de 1/60 s, independente do desenho. Contador opcional de FPS, escala e draw calls WebGL. Preferência local separada.
- Three.js: escala de resolução de 50–100% do limite do perfil automático, com histerese; LOD geométrico de quatro malhas para atletas distantes; atleta controlado mantém detalhes. Sombra compartilhada, detalhes da torcida/gramado/arquibancadas reduzidos conforme perfil, câmera com antecipação da bola, projeção recalculada apenas quando necessário.
- Física: evita raiz quadrada para pares fora da colisão e reaproveita as cinco amostras de previsão da bola na seleção dos perseguidores. HUD evita algumas escritas repetidas.
- P2P: números fracionários dos snapshots quantizados a três casas decimais, intervalo reduzido de frequência sob congestionamento (de ~15 para 10 Hz), validação adicional. Protocolo 12: ambos os navegadores precisam atualizar. No snapshot de teste, JSON passou de 6.140 para 4.884 caracteres (-20,5%); não é uma medição de tráfego real. A seleção de LOD em cena simulada mostrou menos malhas visíveis (405 detalhadas, 121 em configuração econômica com atletas distantes), sem equivaler a draw calls reais ou comparação nas mesmas posições.
- `src/integration/gameforge.js`: adaptador de leitura do estado e comandos de amistoso/treino pela interface `window.RaizFootball`. É uma fachada para o runtime atual, não um motor desacoplado nem integração publicada no GameForge. O próximo passo é remover dependências DOM e estado global.
- Saves de carreira e competições mantidos. Sem ativos proprietários ou código do recomp PS1 incorporado.

### Testes
Sintaxe, 60 segundos offline, equivalência da seleção com amostras compartilhadas, cadência simulada de 30 e 60 FPS, escala adaptativa, persistência, snapshot compactado validado, promoção da carreira, LOD com API Three simulada e adaptador (cópia de estado, entrada normalizada, bloqueio online). Adicionados `node tests/performance.cjs` e atualização do smoke test. Os testes nesta sessão foram executados em ambiente JS simulado, não no Node do repositório nem em GPU real. Não há medição de desempenho em celular ou PC, confirmação de WebRTC real ou de Pages.

## V0.13 — Jogabilidade avançada
- `src/game/advanced.js`: proteção da bola temporária com custo de stamina, contato corporal com separação ponderada e redução da velocidade de aproximação, tabelinha com corrida de apoio e passe de devolução, quatro estratégias táticas, disputa aérea bilateral, mergulho automático do goleiro e preparação de faltas/escanteios.
- H / L3: proteção por 1,25 s; T / R3: inicia tabelinha e repete com o recebedor para devolver em até 3 s; B / direcional acima: alterna Equilibrado, Defensivo, Ofensivo e Pressão alta. Botões mobile correspondentes. Estratégias alteram posicionamento, largura e intensidade de desarme da IA.
- Bola parada: relógio e deslocamento congelam até a cobrança; J passe, L cruzamento, K chute carregado (R colocado, F cobertura). CPU visitante cobra automaticamente após intervalo de preparação; barreira simplificada em faltas. Pênaltis normais continuam disponíveis; desempate por pênaltis em copas permanece simulado.
- Goleiro da IA reage com mergulho e alcance ampliado dentro da área; animações de mergulho/proteção no Three.js. Disputa aérea considera distância, atributos e stamina dos jogadores de ambos os lados. Não há controle manual dedicado de mergulho.
- Multiplayer local e P2P recebem as novas ações; protocolo 13 exige atualização nos dois dispositivos. A interface GameForge expõe ações e estado tático, ainda dependente do runtime atual.
- Saves existentes preservados. Não foram importados nem analisados diretamente código ou funções recompiladas do PS1 nesta etapa; são implementações originais.

### Validação
Sintaxe e testes JS com DOM/transporte simulados: proteção e expiração, contato em posições coincidentes, tabelinha e devolução, estratégia, preparação e cobrança manual de falta, escanteio CPU, alcance do goleiro, cabeceio e elegibilidade dos dois times, 60 s de simulação, P2 local, comando remoto e promoção da carreira. Adicionado `node tests/advanced.cjs` e atualizado smoke test; esses arquivos de teste não foram executados no Node nesta sessão. Não validados: WebRTC entre aparelhos, WebGL real, disposição dos botões em celulares físicos, FPS ou deploy Pages. Pendentes disputa de pênaltis completa, refinamento de regras e integração desacoplada com GameForge.

## V0.14 — Realismo e desempates
- `src/game/shootout.js`: desempate interativo offline em partidas da Copa Nacional e das copas da Liga Master. Cinco cobranças, encerramento antecipado, alternadas, escolha de três direções do chute, força e lado da defesa contra CPU. Especialistas ordenados por finalização, defesa influenciada pelo atributo do goleiro. A interface usa botões e slider; não é uma sequência 3D em tempo real. Os jogos simulados continuam usando desempate simulado.
- Placar regulamentar e placar de pênaltis separados. O vencedor e a ordem correta mandante/visitante são registrados na competição antes de voltar à tabela.
- `src/game/realism.js`: três perfis de campo (seco, chuva e pesado) afetam atrito, quique e tração. Chuva visual em CSS com opção do sistema para movimento reduzido. Desgaste progressivo e lesões temporárias de 18 segundos em alguns carrinhos, restritas à partida; substituições restauram condição. Sem histórico médico ou lesões entre temporadas.
- Vantagem simplificada em faltas leves fora da área: se houver perda de posse em até 2,2 s, retorna ao local da falta. Não substitui todas as regras da arbitragem.
- Estilos individuais baseados nos atributos, preferências de passe/finalização da IA, seleção de especialista para faltas e pênaltis, informações no HUD.
- P2P protocolo 14 sincroniza clima definido pelo anfitrião; ambas as versões precisam ser atualizadas. Desempate interativo não se aplica ao amistoso P2P ou local. O adaptador GameForge expõe clima, condição, lesão e estilo; ainda não é um motor desacoplado.
- Mantidas as chaves de save. Ainda não foram incorporados GLB, animação esquelética real ou código do recomp PS1.

### Validação
Sintaxe dos arquivos alterados; testes de lógica com DOM simulado: campo molhado/pesado, desgaste, condição/lesão, vantagem e retorno da falta, 60 segundos de partida com chuva, encerramento antecipado e alternadas, defesa por direção, resultado da Copa Nacional e orientação de pênaltis em copa da carreira. Adicionado `node tests/realism.cjs` e atualizado smoke test, não executados em Node nesta sessão. Alterações finais de perfis da IA e adaptador passaram por validação de sintaxe. Ainda faltam testes de navegador real, WebGL, mobile, FPS, rede e implantação Pages.

## V0.15 — Modelos esqueléticos originais e pênaltis em 3D
- `src/render/three/player-glb.js`: gera um GLB glTF 2.0 próprio em memória, com 907 vértices, 1.344 triângulos, 6 materiais, 13 juntas e 12 clipes. Tamanho medido: 116.204 bytes. Não há arquivo binário GLB versionado; o gerador é a fonte do ativo. O menu "Exportar modelo GLB original" gera o arquivo para uso externo.
- Clipes: Idle, Walk, Run, Kick, Header, DiveLeft, DiveRight, Catch, Celebrate, Shield, Slide, Feint. Geometria procedural arredondada, pesos rígidos por parte, interpolação de rotações e transição de pesos de animação. Não é modelo de captura de movimento nem malha humana realista.
- `src/render/three/skinned.js`: GLTFLoader e SkeletonUtils da mesma versão Three.js r170, template compartilhado, esqueletos independentes e AnimationMixer por jogador próximo. Import map aponta para o CDN existente. Materiais/cores do clube, numeração, cinco variantes físicas e cabelo. Modo detalhado utiliza GLB perto da câmera; LOD anterior continua para distantes, modo leve e falha de carregamento. Canvas permanece independente. Requer navegador com import maps e acesso ao CDN para GLB.
- `src/render/penalty-scene.js`: prévia animada com câmera atrás do cobrador, bola e mergulho do goleiro, com resultado já calculado pelo sistema da V0.14. A cena usa cópias temporárias e restaura o estado da partida. Alternativa 2D se WebGL indisponível. Não é uma simulação física independente do chute nem uma cobrança em tempo real; continua a escolha de direção/força na interface.
- `window.RaizFootball.modelGLB()` retorna um ArrayBuffer com o GLB; `modelAnimations` lista clipes. Exportável para GameForge, integração no repositório do GameForge ainda não realizada. Saves e protocolo P2P 14 mantidos.
- Modelos não usam ativos do Winning Eleven nem código recompilado. Comemoração usa clipe próprio para atletas, sem nova sequência coletiva cinematográfica.

### Validação
Estrutura GLB gerada e inspecionada: cabeçalhos, chunks, alinhamento, buffers, índices, pesos de skin, quaternions, juntas e clipes. Prévia de pênalti testada em 80 quadros com API gráfica simulada, restauração das referências, tempo, seleção, placar e histórico; alternativa 2D exercitada. Sintaxe de scripts alterados conferida. Adicionado `node tests/player-glb.cjs` e atualizado smoke test (arquivos não executados em Node nesta sessão). Não confirmado GLTFLoader/WebGL real, aparência final, download em celular, FPS ou implantação Pages. A próxima prioridade é testar em navegador e corrigir regressões antes de aumentar conteúdo.

## V0.16 — Jogabilidade clássica inspirada no PS1
- `src/game/classic.js`: perfil clássico padrão, selecionável no menu (perfil anterior disponível); resposta à aceleração, frenagem e giro mais rápida, velocidade de condução ajustada e carga de chute mais curta.
- Passes rasteiros com velocidade calculada conforme distância e atrito, direção de passe mais decisiva, antecipação do deslocamento de quem recebe, travamento inicial reduzido. A previsão da bola considera o clima.
- Troca de jogador por previsão de interceptação; troca automática para recebedor e bola livre, com intervalo e limiar para evitar troca contínua. Direcional manual tem prioridade sobre assistência de recepção.
- Buffer de 550 ms para comandos de passe, profundidade, cruzamento e finalização antes de receber. J/ botão de passe mantido sem posse: pressão assistida; soltar interrompe a pressão. Proteção, fintas, tabelinha e estratégias anteriores preservadas.
- IA: pontas mantêm largura, meias oferecem linhas de passe e zagueiros mantêm cobertura. Controles de teclado não interceptam texto de formulários.
- Multiplayer local e P2P recebem as mesmas mecânicas; protocolo 16 transmite perfil e pressão do visitante. Ambos os dispositivos precisam atualizar.
- Teste simulado: velocidade inicial no primeiro passo de 1/60 s aumentou de 0,967 para 1,635 m/s, mantendo o mesmo atleta e comando; não representa redução medida de latência de entrada. Validados buffer de chute de primeira, escolha do recebedor, troca automática, prioridade manual, pressão, P2, 60 s de simulação e promoção da carreira.
- Não foi feita comparação direta com execução do Winning Eleven PS1 ou incorporado código de recomp. Não medidos FPS, latência real, WebRTC, WebGL, sensação dos controles em dispositivo real ou implantação Pages. Chaves de salvamento preservadas.

## V0.17 — Futebol clássico e versus local na mesma tela
- Menu **Dois jogadores locais**: dois controles USB/Bluetooth reconhecidos pelo navegador, seleção independente de equipes, duração e partida na mesma tela. Sem WebRTC ou servidor para esse modo.
- `src/input/local-multiplayer.js`: associa os dois primeiros gamepads detectados por índice e ID, evita a troca de P2 para P1 em desconexão, pausa a partida e permite reconectar ou atribuir novamente os controles. O HUD do P2 é azul e o P1 amarelo; ambos veem o mesmo campo e placar. Funciona com mapeamento padrão Gamepad API; modelos não padronizados podem exigir adaptação.
- Ambos usam analógico esquerdo ou direcional digital, A/× passe, X/□ chute, Y/△ profundidade, B/○ cruzamento, RB/R1 correr, LB/L1 trocar, Start pausa. Combinações LT/L2 + A/× para pressão auxiliar, LT/L2 + B/○ para rasteiro, LT/L2 + Y/△ para goleiro, LT/L2 + LB/L1 para tabelinha automática e LT/L2 + L3 para tática.
- `src/game/arcade.js`: drible curto, cruzamento rasteiro, tabelinha automática, voleio, bicicleta conforme altura/orientação, pressão auxiliar temporizada e saída do goleiro perto da área. Câmera clássica mais baixa, poses adaptadas no Canvas e Three.js. Novos comandos U, G, N, V também no teclado/toque.
- Protocolo P2P 17 exige atualização em ambos os dispositivos. Não há cooperação no mesmo time ou tela dividida; o local é um contra o outro.
- Testes focados em JavaScript simulado passaram para dois gamepads em índices distintos, direções simultâneas, direcional digital, desconexão sem troca de jogadores, bloqueio de retomada e reconexão; também drible, cruzamento, retorno automático, voleio/bicicleta e apoio/goleiro em simulação isolada. O teste integrado maior foi interrompido por limite de chamadas; sem teste físico de USB/Bluetooth, WebGL, FPS ou deploy Pages. Comparação direta com o jogo PS1 não realizada; não foi incorporado código de recomp.

## V0.18 — Cooperativo local, lados e controles
- No menu Dois jogadores locais, escolha Controle 1 mandante / 2 visitante, Controle 2 mandante / 1 visitante, ou Cooperativo (ambos no mandante contra a CPU). Os dois primeiros gamepads detectados são atribuídos ao lado escolhido e conservam a atribuição até a desconexão. Amarelo identifica o slot mandante/P1, azul o slot P2.
- `src/input/cooperative.js`: seleção de atletas distintos, posse respeitando jogador já selecionado, reatribuição após expulsão, direção e ações do parceiro, CPU visitante ativa inclusive em bolas paradas e penalidades. O modo versus e o P2P continuam separados.
- Personalizar botões no lobby: configuração independente para os slots P1 e P2, troca de atribuições para evitar duplicidade, persistência local e restauração padrão. Analógico e direcional fixos. Requer gamepads reconhecidos pelo navegador.
- Câmera compartilhada Canvas/Three.js considera bola e os dois atletas, com afastamento suavizado de até 32% em função da distância. Não é tela dividida nem garantia de manter ambos visíveis em todas as posições do campo.
- Teste focado em JS com DOM, gamepads e funções físicas simulados: jogadores distintos no cooperativo, posse do P2, direção e finalização P2, expulsão, zoom, troca de lados, remapeamento e restauração. Não foi executada uma partida cooperativa completa no navegador nem testados gamepads físicos, FPS ou Pages. As chaves existentes de carreira e campeonatos permanecem. O protocolo online segue 17, sem cooperação online nesta etapa.

## V0.19 — Inteligência coletiva
- `src/game/collective-ai.js`: planejamento por equipe a 4 Hz, movimento no passo fixo de 60 Hz. Cinco perfis de CPU atribuídos deterministicamente pelo índice do clube: posse, contra-ataque, pressão alta, pontas e bloco compacto. Não são perfis pesquisados dos clubes reais.
- Recuperação de posse inicia transição de quatro segundos com corridas e passes verticais; linhas defensivas coordenadas, marcação zonal ou individual com alvos distintos, apoio ofensivo e corridas limitadas pela linha de impedimento.
- CPU em dificuldade Craque pode avançar a linha defensiva em condições favoráveis (armadilha simplificada). Aos 65 minutos, time CPU em desvantagem adianta linhas e aumenta pressão; em vantagem recua e reduz pressão.
- Até três substituições da CPU em interrupções, a partir dos 55 minutos, considerando fadiga, lesão e função do atleta. Não repete jogadores utilizados, não substitui expulsos nem altera escalações persistentes. Não aplica substituições automáticas ao visitante humano no versus/P2P.
- No cooperativo, companheiros da IA procuram espaço em relação ao P2. Os dois jogadores continuam controlando atletas distintos. Mantidos os saves, competições e protocolo P2P 17.
- Testes focados em JS: 20 alvos, perfis distintos, transição e expiração, ajustes por placar, substituição e limite de três sem duplicação, desativação no versus, CPU no cooperativo e 10 s de deslocamento com função de movimento simulada. O primeiro harness integrado não compilou; o teste isolado corrigido passou. Sintaxe dos scripts alterados validada. Não houve execução completa em navegador, teste real de controles, WebRTC ou FPS; implantação Pages não verificada. Não equivale a uma comparação com a IA do Winning Eleven original.

## V0.20 — Modelos, animações e identidade visual
- Gerador GLB original atualizado: 1.125 vértices, 1.692 triângulos, 13 juntas, 8 materiais, 18 clipes e 172.700 bytes. 356 vértices com influência de duas juntas; cabeça e tronco refinados, olhos e boca, mangas separadas. Exportação pelo menu gera raiz-player-v020.glb.
- Clipes de passe, domínio, voleio, bicicleta, defesa baixa e alta, além dos anteriores. Nove amostras por clipe e transições com blend; poses ligadas aos eventos de bola, também representadas nos modelos alternativos e Canvas. Animações originais procedurais, não captura de movimento.
- Uniformes com detalhes, número traseiro previsto pelas UVs, escudo genérico e mangas sem numeração. Faixas de estádio nas cores do mandante, túneis e iluminação adaptada ao clima. Sem ativos proprietários, sem shadow maps pesados.
- LOD, resolução adaptativa e Canvas mantidos. Física, competições, saves, modos local/coop e protocolo online 17 não foram alterados intencionalmente.
- Validação: sintaxe dos arquivos alterados; geração e leitura estrutural do GLB com teste de alinhamento, limites de buffers, contagem de atributos, índices de vértices/juntas, normalização dos pesos, correspondência dos keyframes e quaternions. O ambiente de teste não fornece TextEncoder nativo; foi usado substituto ASCII para o JSON ASCII do gerador. Não executados GLTFLoader real, navegador WebGL, avaliação visual, jogo completo ou benchmark FPS. Não confirmada implantação Pages. A primeira geração no harness falhou por ausência de TextEncoder; com substituto passou.

Painel de evolução: estimativas de cobertura das funcionalidades, não percentual de código concluído ou qualidade comparativa com PS2. V0.20: motor 90%, gráficos 78%, animações 84%, jogabilidade 90%, arbitragem 83%, IA 88%, campeonatos 90%, Liga Master 85%, narração 65%, P2P 55%, multiplayer local 80%, desempenho 75%, GameForge 25%. Motor não considerado 100% validado enquanto faltam testes integrados reais.

## V0.21 — Gestão da Liga Master
- Nova aba Gestão: contratos de 1–3 temporadas, salário contratado, luvas de renovação, moral, condição e histórico de jogos/vitórias/desenvolvimento por UID. Metas por divisão continuam acompanhadas pela diretoria.
- Negociação com propostas de 85%, 90%, 95% ou 100% do valor de mercado, aceitação determinística e desconto aplicado à compra com troca. Empréstimos continuam até o fim da temporada e retornam o atleta original. Não há simulação de clubes negociadores independentes.
- Evolução por idade, treino, potencial e moral; perda gradual de atributos físicos após 32 anos, aposentadoria aos 39, reposição pela base em aposentadoria ou expiração de contrato. Elenco fixo de 18, posições e slots preservados.
- Lesões de 1–3 partidas, recuperação ao jogar ou simular partidas, escalação efetiva com reserva apto (quando disponível), condição reduzida se não houver reposição. Moral e entrosamento influenciam moderadamente a movimentação. Copas jogadas/simuladas registram participação; evolução por treinamento continua vinculada às rodadas da liga.
- Save v6 mantido: campos adicionados sob life.version=1, migração ao carregar sem redefinir finanças, competições ou elenco. Dados de histórico anteriores à migração não são reconstruídos.
- Validação JS com código real dos módulos de carreira/liga e DOM/armazenamento simulados: criação, renovação sem encurtamento de contrato, lesão e escalação substituta, recuperação, entrosamento, proposta, empréstimo, temporada completa com promoção D→C, retorno do emprestado, aposentadoria, elenco de 18 UIDs distintos, persistência e migração. Sintaxe dos arquivos modificados validada. Não houve teste de interface em navegador real, partida gráfica ou implantação Pages.
- Painel estimado V0.21: motor 90%, gráficos 78%, animações 84%, jogabilidade 90%, arbitragem 83%, IA 88%, campeonatos 90%, Liga Master 92%, narração 65%, P2P 55%, local 80%, desempenho 75%, GameForge 25%. Média simples arredondada: 77%. Não é medição de qualidade nem garantia de conclusão.

## V0.22 — Identidade e apresentação
- `src/ui/identity.js` e `assets/css/identity.css`: central responsiva de 12 modos em quatro grupos, confronto prévio, configurações recolhíveis, busca por nome/sigla e filtro de divisão; 104 clubes domésticos como mandante e 167 como visitante, como antes. Escudos SVG procedurais próprios, não oficiais, com as cores editáveis dos clubes.
- Placar televisivo com escudos e identificação de competição, cartões de atleta refinados, apresentação de escalações com prancheta e lista dos onze titulares, sete segundos e botão para entrar em campo. Preserva apresentação opcional e reduz animações conforme preferência do sistema.
- Relatório pós-jogo com barras comparativas de posse, finalizações, passes tentados, gols e estado disciplinar final. Não mede precisão de passes, xG ou total histórico de cartões de substituídos.
- Galeria de troféus com cartões vetoriais, histórico e faixa animada de campeão. Não inclui cerimônia 3D de levantamento de troféu. Não altera física, competições, protocolo de rede ou chaves de save.
- Validação: sintaxe dos arquivos JS modificados, teste de geração de markup e ações com DOM simulado, 12 modos, 167 clubes, busca, filtro Série A, alteração de equipe, início, prancheta de 11 jogadores, estatísticas, troféus e escudos. Smoke test atualizado, não executado integralmente. Sem teste visual em navegador real, gamepads físicos, FPS ou confirmação do deploy Pages.
- Painel estimado: motor 90%, gráficos 78%, animações 84%, jogabilidade 90%, arbitragem 83%, IA 88%, campeonatos 90%, Liga Master 92%, narração 65%, P2P 55%, local 80%, desempenho 75%, GameForge 25%. Interface/apresentação, novo indicador separado: 85%. Média simples dos 13 indicadores anteriores continua arredondada a 77%. Estimativas de cobertura, não medições.

## V0.23 — Narração e imersão
- Narração em português com frases originais ampliadas, nomes dos atletas em finalizações, defesas, cruzamentos, dribles e desarmes, contexto de posse/placar e reta final. Gol informa o último toque quando pertence ao time que marcou (não constitui estatística oficial de autoria). Cache das vozes do dispositivo, prioridades e frequência discreta/normal/intensa.
- Legendas independentes da voz, inclusive com áudio desligado; preferências armazenadas na chave de áudio existente. A voz depende da API Speech Synthesis e das vozes disponíveis no aparelho.
- Três perfis de ambiente sintético determinados pelo clube, ritmos mais rápidos em clássicos regionais, percussão e motivos tonais originais. Não são gravações humanas ou cânticos reais. Volume da torcida independente dos efeitos de campo.
- Impactos de bola e desarmes combinam ruído e tons; defesas e dribles aumentam a energia da torcida; cartão de campeão aciona comemoração sonora. Não há cerimônia tridimensional nova.
- Reutiliza buffer de ruído; limita efeitos/tons transitórios a 16 nós-fonte simultâneos, com liberação ao final. Sem novos arquivos de áudio ou bibliotecas. P2P mantém protocolo 17; convidado infere chutes e interrupções dos snapshots, sem transmitir voz ou todos os eventos.
- Testes JS com Web Audio e Speech Synthesis simulados: voz pt-BR, nomes, contexto de gol/empate, legendas independentes, intervalo, cache, teto de 16 fontes, liberação, torcida independente dos efeitos, comemoração e persistência. Sintaxe dos arquivos modificados validada; sem teste auditivo, medição de memória/FPS, partida completa no navegador ou confirmação do deploy Pages. Saves e regras mantidos.
- Painel estimado V0.23: motor 90%, gráficos 78%, animações 84%, jogabilidade 90%, arbitragem 83%, IA 88%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 55%, local 80%, desempenho 75%, GameForge 25%, interface/apresentação 85%. Média comparável dos 13 indicadores anteriores: 78% arredondada. Estimativas de cobertura, não qualidade medida.

## V0.24 — Multiplayer P2P avançado (experimental)
- Protocolo 24: canal confiável para comandos, configuração, início e resultado; canal de snapshots não ordenado e sem retransmissão. Estados completos em arrays compactos, independentes dos anteriores. Congestionamento reduz a frequência e descarta snapshots quando o buffer ultrapassa 64 KiB.
- Interpolação adaptativa de 95–220 ms conforme variação observada no intervalo de recebimento, extrapolação apenas visual dos atletas por até 120 ms, limites de campo e descarte de sequências antigas. O anfitrião mantém a autoridade sobre a simulação; não há rollback nem previsão local completa.
- HUD: RTT, variação de chegada, lacunas de sequência e taxa de caracteres JSON enviados (não bitrate real). O convidado pode solicitar estado completo confiável após atraso, com limitação de frequência. A conexão existente pode se recuperar; sessão encerrada ainda exige novo convite. Não há TURN, servidor de salas, reconexão automática com novo peer ou migração do anfitrião.
- Lobby: escolha de visitante pelo convidado, duração, clima, dificuldade e versus/cooperativo contra CPU. O cooperativo reaproveita a lógica de atletas distintos; placar e histórico são do mandante para os dois parceiros. Ambos devem atualizar para V0.24. Modo local e saves preservados.
- Teste de JS com canais e DOM simulados: snapshot quantizado anterior de 4.657 caracteres passou a 2.129 (-54,3% neste exemplo), precisão de posição, limite de buffer, comandos, autoridade, sequências antigas/lacunas, extrapolação limitada, validação de slots cooperativos e interrupção/recuperação lógica. Sintaxe dos scripts modificados validada. Teste de regressão network.cjs atualizado, não executado integralmente nesta sessão. Não testados negociação ICE, tráfego real, partidas cooperativas completas, NAT/TURN, FPS ou implantação Pages.
- Painel estimado: motor 90%, gráficos 78%, animações 84%, jogabilidade 90%, arbitragem 83%, IA 88%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 72%, local 80%, desempenho 75%, GameForge 25%, interface 85%. Média simples dos 13 indicadores comparáveis: 79% arredondada. Estimativas de cobertura, não qualidade medida.

## V0.25 — Estabilidade e otimização
- Rig GLB cria ações de animação sob demanda, com no máximo dois clipes ativos por atleta durante transições. O alcance do GLB diminui com a resolução adaptativa. Ao perder contexto WebGL, libera recursos da cena e caches e restaura Canvas; reinicialização de iluminação corrigida.
- HUD regular agrupado a aproximadamente 15 Hz, fora da simulação; eventos de início/gol/fim mantêm atualização imediata. Snapshots remotos usam a mesma fila.
- Pré-filtro de contato corporal rejeita pares afastados em qualquer eixo antes de chamar o resolvedor existente. Perfis táticos reutilizados.
- Tempo de animação separado do acumulador de cadência; testados 60 desenhos em 144 callbacks/s com 1 s acumulado, e 30 desenhos em 120 callbacks/s no modo econômico.
- Correções: goleiro IA não selecionado do mandante pode repor bola; movimento remoto neutralizado durante interrupção; adaptador GameForge lista os 18 clipes e explicita dependência do runtime de navegador. Não é integração publicada no GameForge.
- Testes focados JS: criação de três ações sob demanda e máximo de duas ativas em mixer simulado; 10.000 pares sintéticos com resultados idênticos ao resolvedor original (8.266 chamadas dispensadas nesta amostra); 15 atualizações regulares de HUD em 60 solicitações; cadência 30/60. Sintaxe validada. Não são benchmarks de FPS/CPU/GPU nem prova de correção de todas as partidas. Não realizados testes de WebGL/contexto real, gamepads físicos, partida completa em navegador ou deploy Pages. Protocolo 24 e chaves de save mantidos.
- Painel estimado: motor 90%, gráficos 78%, animações 85%, jogabilidade 90%, arbitragem 83%, IA 88%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 72%, local 80%, desempenho 82%, GameForge 28%, interface 85%. Média simples dos 13 indicadores comparáveis: 80% arredondada. Cobertura estimada, não qualidade comprovada.

## V0.26 — Estádios, apresentação e correção da saída de bola
- Cinco variações originais de estádio por índice do clube: Municipal, Arena das Bandeiras, Caldeirão Nacional, Parque das Arquibancadas e Arena do Brasil. Arquibancadas, coberturas, estruturas, mosaicos e bancos técnicos instanciados; figuras estáticas da comissão/reservas, refletores emissivos à noite, arcos de escanteio e redes refinadas. Detalhes ocultados no perfil econômico; Canvas reduz a quantidade de torcida e representa bancos e mosaicos.
- Replays com dois enquadramentos específicos, cerimônia opcional após título, taça tridimensional animada com atletas em poses de celebração e alternativa Canvas. Não há captura de movimento, técnicos animados ou interação física das mãos com a taça.
- Correção solicitada da saída de bola: jogador cobrador posicionado atrás da bola no centro; companheiro próximo a 2,1 m atrás e 3,3 m de lado; adversários a pelo menos 9,5 m do centro e no próprio campo. Relógio, bola, movimentação e desarmes bloqueados até o primeiro toque. Passe curto assistido pela ação de passe (ou outro botão ofensivo, sem disparar chute longo); CPU cobra após 0,65 s; seleção transferida ao recebedor. Aplicado ao início, após gols, intervalo, versus e cooperativo. O anfitrião continua responsável pela física online, protocolo 24 mantido.
- Execução integrada de 19 módulos atuais, com DOM, áudio e HUD simulados: bola parada por 2 s sob comando de direção, primeiro passe recebido em 0,183 s após o passo de cobrança, 60 s de simulação subsequente, reinício após gol pela CPU, P2 local, cooperação e segundo tempo. Primeiro harness falhou por ausência da função announce simulada; corrigido e passou. Teste de estádio e premiação com objetos Three.js simulados: cinco estilos, atualização da rede, câmera de replay e restauração de estado da partida. Teste permanente tests/kickoff.cjs adicionado; testes antigos adaptados aos cenários de bola em jogo, mas a suíte completa Node não foi executada. O container não conseguiu resolver github.com para baixar o código atual e abrir em Chromium; não houve partida visual real, teste de gamepads físicos, rede real, FPS ou confirmação Pages.
- Painel estimado V0.26: motor 92%, gráficos 83%, animações 86%, jogabilidade 92%, arbitragem 84%, IA 88%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 72%, local 80%, desempenho 82%, GameForge 28%, interface 88%. Média simples dos 13 indicadores comparáveis: 81% arredondada. Estimativa de cobertura, não medida de qualidade.

## V0.27 — Física da bola e reposições
- Integração analítica de arrasto, curva e impactos no solo compartilhada pela simulação e previsão da IA. Bola em repouso não gera microquiques; gramados seco, molhado e pesado conservam propriedades diferentes.
- Recepção com teste contínuo do segmento de movimento, respeitando altura e primeira linha de saída. Durante o bloqueio inicial do chute, outros atletas podem interceptar, sem recuperar imediatamente pelo próprio chutador. Curva removida em novos domínios e rebotes.
- Cruzamentos calculados por distância e altura de recepção, laterais lançados para dentro do campo a partir de 1,87 m. Gol direto de lateral não é válido. Goleiros rebatem para longe da própria meta, com velocidade lateral limitada.
- Laterais, tiros de meta e impedimentos entram no estado de bola parada, com relógio suspenso até cobrança; goleiro preferencial para tiro de meta, CPU cobra após 2,2 s e adversários são afastados conforme a reposição (limites de campo podem restringir distância). Falta ofensiva mantém barreira. P1/P2 não trocam cobrador antes da reposição. Pênalti suspende relógio até cobrança. Não é uma implementação integral de todas as regras oficiais.
- Execução integrada de 19 módulos com DOM, HUD e áudio simulados: duas rodadas de 60 s, saída de bola, repouso, trajetória comparada à previsão (erro máximo 4,9e-14 m nos três cenários), deslocamento a 15 m/s após 2 s (seco 14,96 m, molhado 17,75 m, pesado 11,74 m), contato contínuo, lateral, falta, tiro de meta CPU, cruzamentos de 12/24/36 m a 1,35 m sem intervenção e gol direto de lateral invalidado nas duas direções relativas ao time, rebote de goleiro. Teste permanente tests/ball-physics.cjs adicionado; não executado pela suíte Node completa. Não houve teste visual em navegador, benchmark FPS, gamepad físico, WebRTC real ou confirmação Pages. Protocolo 24 e saves mantidos; anfitrião autoritativo.
- Painel estimado V0.27: motor 94%, gráficos 83%, animações 86%, jogabilidade 94%, arbitragem 88%, IA 89%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 72%, local 80%, desempenho 82%, GameForge 28%, interface 88%. Média dos 13 indicadores comparáveis: 81% arredondada. Estimativa de cobertura, não medida de qualidade.

## V0.28 — Realismo individual dos atletas
- Pé dominante derivado deterministicamente da identidade fictícia do atleta; agilidade, força e domínio derivados dos atributos existentes. Sem alteração obrigatória no formato de save. Atributos são recalculados ao aplicar atleta ao elenco em campo.
- Agilidade altera aceleração e mudança de direção; força influencia deslocamento em contatos e chances de desarme; fadiga, alinhamento, pressão e pé menos hábil influenciam precisão. Chute fraco passa a ter trajetória rasteira, colocado usa curva ligada ao pé dominante, cobertura mantida. Recepção de passes fortes pode produzir rebote; habilidade do goleiro altera alcance e probabilidade de defesa.
- Fintas com E/botão existente: sem direção, pedalada; frente, arrancada; atrás, corte; lado, elástico. Carrinho sem teleporte, com desaceleração progressiva. Poses alternativas e Canvas representam o pé de chute; rig GLB reaproveita clipes existentes e inclinações, ainda sem animações esqueléticas espelhadas por pé.
- Execução integrada de 19 módulos com DOM, áudio e HUD simulados: 60 s de partida, saída de bola, quatro fintas, atributos 90 vs 50 (velocidade após um passo 2,116 vs 1,604 m/s no cenário), ambos os pés, contato ponderado por força, alcance de goleiros, carrinho sem teleporte, chute rasteiro/curva/cobertura, P2 e cooperativo. Teste permanente tests/player-realism.cjs adicionado; suíte Node completa não executada. Sintaxe dos scripts modificados validada. Sem teste visual em navegador, benchmark FPS, WebRTC real ou confirmação Pages. Protocolo 24 mantido.
- Painel estimado V0.28: motor 94%, gráficos 83%, animações 88%, jogabilidade 96%, arbitragem 88%, IA 90%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 72%, local 80%, desempenho 82%, GameForge 28%, interface 88%. Média comparável dos 13 indicadores: 82% arredondada. Estimativa de cobertura, não medida de qualidade.

## V0.29 — Experiência de partida e treinamento
- Câmera com proteção contra zoom inválido (replay não tinha propriedade zoom), seguimento suave da bola e recebedor, enquadramento compartilhado online e marcador de recepção no radar. Canvas usa aproximação exponencial e antecipação limitada. Não houve inspeção visual de WebGL.
- Seleção automática com intervalo de 0,85 s, vantagem de interceptação de 0,70 s e proteção temporária da entrada direcional, chute carregado e carrinho; passe ao recebedor continua prioritário. Seleção manual percorre candidatos próximos.
- Estados de teclado/toque e gamepad independentes; perda de foco limpa carga e fila; corrida/pressão pelo gamepad propagadas à simulação e ao convidado P2P. Não foi testado com hardware físico.
- Treino livre e exercícios de faltas, dribles e finalizações, com repetição no menu de pausa. Goleiro adversário ativo, jogadores de linha adversários estáticos. Não são desafios com pontuação ou progressão.
- Dificuldade CPU com três perfis explícitos de velocidade, pressão e propensão a chutar. Pênaltis mostram faixa recomendada de potência e trajetória visual varia com força. A revisão de movimentação sem bola e novos clipes de goleiro foi adiada; mantém os sistemas anteriores.
- Teste integrado de 19 módulos com DOM/áudio/HUD simulados: 60 segundos de partida, saída inicial, zoom indefinido e recuperação de NaN, câmera convidado, entrada simultânea e desconexão simulada, proteção de seleção e cancelamento de carga, três exercícios e três velocidades de CPU (4,85/5,55/6,10 como parâmetros, não velocidades medidas). Teste permanente tests/experience.cjs adicionado; suíte Node completa, navegador real, controles físicos, WebRTC, FPS e deploy Pages não verificados. Protocolo 24 e saves mantidos.
- Painel estimado V0.29: motor 94%, gráficos 83%, animações 88%, jogabilidade 97%, arbitragem 88%, IA 91%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 73%, local 83%, desempenho 82%, GameForge 28%, interface 90%. Média comparável dos 13 indicadores: 82% arredondada. Estimativas de cobertura, não qualidade comprovada.

## V0.30 — Modelos e animações refinados
- GLB procedural original com pescoço, orelhas, três alternativas de cabelo mais opção sem cabelo e luvas. Biotipos estáveis por atleta, com altura e largura visual variáveis; não alteram hitboxes. O runtime escolhe materiais/visibilidade; exportação do GLB contém todas as variantes, que precisam ser selecionadas pelo consumidor externo.
- 26 clipes: cinco espelhados para pé esquerdo (Kick/Pass/Receive/Volley/Bicycle) e três para goleiro (KeeperReady/KeeperShuffle/KeeperParry). O rig seleciona pose, pé, cabelo e luvas mantendo no máximo dois clipes ativos. Adaptador GameForge atualizado localmente, sem integração no repositório da engine.
- Gramado procedural de 512² mais detalhado, textura de camisa de 128² com tecido e gola frontal, sombra suave compartilhada de 64² com orientação dia/noite, sem shadow maps. LOD e Canvas preservados; a sombra é uma aproximação por textura, não uma projeção geométrica exata. Modelo completo 241.324 bytes, 1.519 vértices, 2.284 triângulos (incluindo variantes não exibidas simultaneamente), 13 juntas, 11 materiais. A geometria aumentou; desempenho real ainda não medido.
- Desmarques com espaçamento e chegada desacelerada aos alvos táticos; rebote do goleiro ativa pose específica. 
- Testes: GLB gerado e validado em JS (buffers, índices, pesos, quaternions e cinco clipes espelhados); mixer simulado confirmou seleção de pé, cabelo, luvas e três poses de goleiro. 19 módulos de partida executados com DOM/áudio/HUD simulados por 120 segundos, saída de bola, sete alturas e quatro larguras no elenco, quatro opções de cabelo, chegada tática e pose de rebote. Teste permanente tests/visual-model.cjs criado; suíte Node completa, GLTFLoader real, inspeção visual WebGL/Canvas, FPS, gamepad físico, WebRTC e implantação Pages não verificados. Protocolo 24 e saves preservados. Um conflito de edição no Canvas foi resolvido refazendo a alteração sobre o arquivo atualizado.
- Painel estimado V0.30: motor 94%, gráficos 87%, animações 93%, jogabilidade 97%, arbitragem 88%, IA 92%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 73%, local 83%, desempenho 82%, GameForge 29%, interface 90%. Média dos 13 indicadores comparáveis: 83% arredondada. Estimativa de cobertura, não medição de qualidade.

## V0.31 — P2P e GameForge
- Protocolo 31 incompatível com 24: movimentos contínuos e snapshots em canal descartável; ações discretas confiáveis. Sequência impede direção antiga de sobrescrever nova. Início aguarda confirmação do convidado; resultado final recebe confirmação e reenvio, sem duplicar histórico.
- Núcleo GameForgeP2P compartilhado nos dois repositórios; jitter adaptado à cadência de simulação, buffer 95–240 ms, extrapolação visual até 120 ms, envio 66/100/150 ms, mudança de posse sem interpolação entre donos. TURN opcional com credenciais próprias não persistidas. Sessão destruída ainda requer novo convite; não há salas públicas nem migração de host.
- GameForge Studio recebeu laboratório de rede, módulo JS exportável e gerador GLB original com 26 clipes. O adaptador do jogo expõe diagnóstico e simulação. Não é ainda um motor de futebol independente nem multiplayer automático em todos os jogos gerados.
- Testes focados JS: sequência, limites de interpolação, simulação determinística (180/180, 174/180 e 110/180 estados aceitos), handshake, canais, descarte de direção antiga, posse, confirmação e histórico único, configuração TURN. Primeiro harness de transporte precisou de stub scoreSpeech; segundo passou. Testes permanentes adaptados; não executada suíte Node completa, navegador, WebRTC real, servidor TURN ou deploy Pages. Saves mantidos.
- Painel estimado: motor 94%, gráficos 87%, animações 93%, jogabilidade 97%, arbitragem 88%, IA 92%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 82%, local 83%, desempenho 82%, GameForge 48%, interface 90%. Média dos 13 indicadores comparáveis: 85% arredondada; estimativa de cobertura, não qualidade medida.

## V0.32 — Recuperação P2P e GF-SPORTS-01
- Protocolo 32; ambos devem atualizar. Reenvio da configuração inicial até confirmação, watchdog de comandos (1,5 s) separado dos pings, pausa da simulação e neutralização de entradas antigas.
- Menu de pausa online permite negociar ICE novamente na sessão original com troca manual de códigos, mantendo placar, tempo e ID na memória. Reenvio do estado completo após recuperação. Não restaura sessão destruída, aba fechada ou host encerrado. Sem TURN hospedado, salas públicas ou migração de host.
- GF-SPORTS-01 publicado nos dois repositórios: o jogo usa o mesmo núcleo de trajetória, previsão, gramados, cruzamentos e risco de passe que o GameForge. Laboratório e download JS no Studio. Adaptador expõe API. Não inclui motor de partidas completo nem geração automática de futebol/P2P.
- Testes focados JS: identidade dos módulos, distâncias 14,964/17,755/11,736 m em 2 s a 15 m/s, cruzamentos de 12/24/36 m, previsão vs 72 passos (erro máximo 4,89e-14 m), risco de passe. Transporte/ICE simulado: reenvio inicial, watchdog, neutralização, preservação de placar/tempo/ID e ressincronização. 20 módulos de partida com DOM e áudio/transmissão simulados: saída de bola e 60 s sem valores inválidos. Dois primeiros harnesses precisaram de stubs das novas funções de transmissão; terceiro passou. Conflito de criação inicial resolvido com nova leitura e tentativa. Testes Node completos, navegador, WebRTC/ICE/TURN reais e deploy Pages não verificados.
- Painel estimado: motor 94%, gráficos 87%, animações 93%, jogabilidade 97%, arbitragem 88%, IA 92%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 86%, local 83%, desempenho 82%, GameForge 58%, interface 90%. Média comparável dos 13 indicadores: 86% arredondada. Cobertura estimada, não qualidade medida.

## V0.33 — GameForge esportivo e estabilidade P2P
- GF-SPORTS-02: calendário de ida/volta (inclusive número ímpar de clubes), classificação, resultados, validação de XI, segunda linha defensiva, chegada tática e estado mínimo de partida. Futebol Raiz usa as funções de calendário/classificação, escalação e IA; seu motor 11×11 e save permanecem próprios.
- GF-SPORTS-03 no Studio: gerador dedicado a mini-GDD estruturado (título, clubes, duração, gramado, quantidade de clubes para calendário de referência). Amistoso 5×5 Canvas, CPU, passes, chutes, troca, placar, relógio, reinício, controles de teclado/toque, prévia em iframe isolado e HTML offline com os três módulos embutidos. Não é integração ao gerador geral de GDD nem campeonato jogável no protótipo. Não inclui multiplayer no protótipo.
- P2P mantém protocolo 32; bloqueia ações durante negociação ICE e requer nova entrada do convidado após recuperação. Não há validação de rede real.
- Testes focados: 4/5/20/44 clubes com 6/10/38/86 rodadas e 12/20/380/1892 jogos sem duplicatas; classificação, resultado inválido sem mutação, XI e cálculos táticos. Protótipo: 10 atletas, espera de saída, gol, reinício CPU e fim. HTML gerado (14.181 caracteres no exemplo), scripts embutidos, título escapado e primeiro quadro em Canvas simulado. Futebol Raiz: 20 módulos, saída e 60 s de simulação, 20 alvos táticos, escalação válida; primeiro harness falhou no body simulado e segundo passou. Testes permanentes incluídos; suíte Node completa, navegador real, WebRTC, controle físico e deploy Pages não confirmados.
- Painel estimado: motor 94%, gráficos 87%, animações 93%, jogabilidade 97%, arbitragem 88%, IA 92%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 87%, local 83%, desempenho 82%, GameForge 68%, interface 90%. Média comparável dos 13 indicadores: 87% arredondada. Cobertura estimada, não medida de qualidade.

## V0.34 — GameForge: campeonatos e multiplayer de protótipos
- GameForge recebeu GF-SPORTS-04: equipes de 3, 5 ou 7 atletas, temporada de 2–16 clubes, classificação, folgas, resultados simulados dos outros clubes e campeão. Temporada em memória.
- GDD esportivo explicitamente identificado no botão principal offline encaminha ao laboratório dedicado, sem substituir projeto anterior. Prévia e exportação HTML autônomo. Não integrado ao ZIP/editor/QA geral; 3D e importação automática GLB pendentes.
- GF-P2P-02: transporte genérico experimental com host autoritativo, estados/movimento descartáveis, ações confiáveis, controle de sequência, configuração idêntica e watchdog de 1,5 s. Amistosos versus nos protótipos exportados, troca manual de códigos. Não há servidor de salas, TURN fornecido, campeonato online ou integração automática aos demais gêneros.
- Futebol Raiz mantém protocolo 32, exige fluxo recente de movimento para aceitar ações discretas após interrupção e indica pausa/recuperação no HUD.
- Testes focados: 6/10/14 atletas, saída visitante, temporada com cinco clubes, dez rodadas, duas folgas e 24 pontos em oito vitórias sem duplicação; HTML gerado e primeiro quadro simulado; transporte simulado com handshake, ações, estados, descarte de entradas antigas, watchdog e retomada. Sintaxe validada. Testes permanentes adicionados, suíte Node completa, partida visual, WebRTC real e implantação Pages não confirmados. Sem novas medições de FPS.
- Painel estimado: motor 94%, gráficos 87%, animações 93%, jogabilidade 97%, arbitragem 88%, IA 92%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 88%, local 83%, desempenho 82%, GameForge 75%, interface 90%. Média comparável dos 13 indicadores: 88% arredondada. Estimativa de cobertura, não qualidade medida.

## V0.35 — Passes direcionais e bolas paradas
- Passes humanos priorizam ângulo em relação ao direcional, com faixa de desempate de 0,13 rad e pontuação por distância/espaço/risco. Sem direção, passes normais usam orientação do atleta. Alvo explícito preservado; erro de mira reduzido, antecipação menor para passe curto e velocidade de passe rasteiro ajustada por distância e atrito. Interceptações e impedimentos continuam possíveis. P1/P2 usam o mesmo cálculo.
- Lateral no ponto de cruzamento da linha: cobrador junto à linha, três opções de apoio, adversários afastados, bola elevada antes da cobrança, animações ThrowReady/ThrowIn (28 clipes no GLB), modelo leve e Canvas. Arremesso aéreo para dentro do campo. 
- Escanteio junto ao arco: opções curtas e dentro da área, defensores distribuídos, J curto / L cruzado, direção influencia alvo. Tiro de meta pelo goleiro, opções de passe curto e lançamento, adversários fora da área. Barreira de falta orientada para a meta. Reposições bloqueiam ações incompatíveis e não contam tempo de posse durante espera. As posições são organizadas instantaneamente; não é uma implementação integral de todas as regras oficiais.
- Teste integrado de 20 módulos com DOM/áudio/HUD/replay simulados: saída de bola, 60 s de física, quatro direções de passe P1 (4/4 alvos escolhidos e vetor alinhado), alvo explícito, dois laterais, escanteio curto e cruzado, distância defensiva, tiro de meta e P2 direcional. Estrutura do GLB: 28 clipes, incluindo dois novos, quaternions normalizados. Regressão permanente tests/directional-restarts.cjs adicionada; suíte Node completa, inspeção visual em navegador, gamepad físico, WebRTC real e deploy Pages não verificados. Protocolo 32 preservado; adaptador GameForge do jogo expõe novos clipes, cópia externa do Studio não atualizada nesta versão.
- Painel estimado: motor 95%, gráficos 87%, animações 94%, jogabilidade 98%, arbitragem 91%, IA 92%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 88%, local 83%, desempenho 82%, GameForge 75%, interface 90%. Média comparável arredondada: 88%. Estimativas de cobertura, não medida de qualidade.

## V0.36 — Finalizações, domínio e desmarques
- Finalizações calculam mira no plano da linha de gol, com compensação de arrasto e curva, altura por tipo/potência, erro por habilidade, pressão, alinhamento, pé e fadiga. Chutes fracos rasteiros, colocados e cobertura com trajetórias distintas; não garante gol nem alcance de chutes muito distantes.
- Passe em profundidade estima ponto de encontro por velocidade do recebedor, atrito e tempo de viagem, mantendo seleção direcional V0.35. Domínio considera velocidade relativa e preserva movimento do atleta; assistência busca primeiro ponto de recepção alcançável, com ajuda leve apenas na direção compatível e comando contrário preservado.
- Desmarques dos companheiros avaliam cinco corredores laterais a 4 Hz, evitando linhas de passe bloqueadas e preservando limite de impedimento. CPU usa mesma previsão de recepção.
- Validação integrada de 20 módulos (DOM/áudio/HUD/replay simulados), 120 s de passos da física, saída de bola, nove trajetórias isoladas (três estilos × três pontos, altura na linha 1,36/0,85/1,55 m, erro lateral menor que 0,35 m sem dispersão/interceptação), ponto de passe antecipado e domínio a 6 m/s. Primeiro teste de override apontava na direção da bola; corrigido para direção oposta e passou. Regressão permanente tests/shot-reception.cjs adicionada. Não foram executados suíte Node completa, navegador real, testes físicos de gamepad/WebRTC, benchmark FPS ou confirmação Pages. Protocolo 32 preservado; GameForge externo não alterado.
- Painel estimado: motor 96%, gráficos 87%, animações 94%, jogabilidade 98%, arbitragem 91%, IA 94%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 88%, local 83%, desempenho 82%, GameForge 75%, interface 90%. Média comparável dos 13 indicadores: 88% arredondada. Cobertura estimada, não qualidade medida.

## V0.37 — Defesa, goleiros e eficiência da IA
- Goleiros fecham o ângulo pela geometria da meta, ajustam profundidade e antecipam chutes com previsão; rebotes laterais favorecem o lado menos ocupado por adversários. Rebotes podem ser disputados por outros atletas; o goleiro que rebateu permanece temporariamente bloqueado.
- Defesa cobre zonas perigosas, distribui marcações e evita duplicar a perseguição quando um atleta humano já está perto do portador. Contra-ataques preservam amplitude e limite de impedimento. Cortes defensivos de cabeça não contam como finalizações; disputa aérea considera força, orientação e descida da bola.
- Contato corporal amortece aproximações; removido amortecimento artificial da bola perto da linha de fundo. Cache de trajetória invalida quando estado da bola ou gramado muda e compartilha previsões da recepção e IA.
- Validação integrada focada: 20 módulos, DOM/áudio/HUD/replay simulados, 120 s de passos da física, saída de bola, fechamento de ângulo, invalidação do cache, corte defensivo, rebote e contato corporal. 34.036 previsões calculadas e 20.369 reutilizações (37,4% dos 54.405 pedidos ao cache); não representa aumento de FPS. Regressão permanente tests/defense-ai.cjs adicionada, não executada via suíte Node completa. Navegador, gamepad físico, WebRTC, FPS e implantação Pages ainda não verificados. Protocolo 32 e GameForge externo mantidos.
- Painel estimado: motor 97%, gráficos 87%, animações 94%, jogabilidade 98%, arbitragem 91%, IA 96%, campeonatos 90%, Liga Master 92%, narração 78%, P2P 88%, local 83%, desempenho 85%, GameForge 75%, interface 90%. Média comparável arredondada: 89%. Estimativa de cobertura, não qualidade medida.


## V0.38 — Estabilidade e regressões
- Atualizados os simuladores de DOM dos testes: suporte a `dataset` usado pela narração. Ajustados os limites de rebote lateral (4–10 m/s com bloqueio temporário) e a estrutura atual do GLB (28 clipes, 13 juntas, 2.284 triângulos), sem reduzir as verificações de integridade.
- Corrigida perda de foco: reinicia o joystick virtual e o identificador do ponteiro, pausa partidas offline também durante reposições e envia entrada neutra P2P com número de sequência e pressão desativada. Protocolo 32 e saves preservados.
- Regressão `tests/input-stability.cjs`: reproduziu a ausência da sequência antes da correção e passou depois. Novo comando `node tests/run-all.cjs` executa os 15 testes independentes com verificação de saída e timeout. Node v24.24.0: 15/15 aprovados; 48 scripts JS verificados com `node --check`.
- Edição 0.38 nos menus principal, local e P2P. Sem alterações de modelos, balanceamento da física, campeonatos ou renderização. Testes usam DOM e transporte simulados; navegador real, gamepads físicos, WebRTC real, FPS e implantação Pages continuam por validar.


## V0.39 — Física do gol, contato e arbitragem
- A bola livre testa continuamente as traves e o travessão por aproximação cilíndrica com raio combinado de bola e armação. Detecta impactos antes da saída de campo e rebate pela normal de contato; preserva uma interceptação de atleta anterior ao impacto. A abertura válida do gol considera o raio combinado. O restante do passo de 1/60 s após o choque é descartado, evitando atravessamento e sem prometer física rígida integral. O predictor da IA continua analítico de bola livre, sem colisão com a armação.
- Contato corporal redistribui a separação não realizada quando um atleta está junto aos limites do campo. Mantidos pesos, força e amortecimento existentes.
- Vantagem em andamento é revertida à falta original se a bola sai e a reposição seria do adversário; reposição favorável preservada. Não é uma revisão integral das regras oficiais.
- No P2P, soltar a tecla de passe não envia duas ações iguais, e liberar teclas de movimento não transmite falsas ações de chute. Protocolo 32, saves, balanceamento de passes/chutes e modos preservados.
- Regressão tests/goal-frame.cjs cobre traves dos dois lados, travessão, gol válido, chute para fora, vantagem e contato na borda. tests/input-stability.cjs verifica liberações P2P. Reproduzidos os casos antes das correções; Node 24.24.0: 16/16 testes aprovados, 48 scripts verificados com node --check. Testes de DOM/transporte simulados; navegador real, desempenho, WebRTC entre dispositivos e Pages pendentes.


## V0.40 — Inteligência artificial ofensiva e defensiva
- A CPU compara distância, abertura do gol e bloqueios antes de finalizar. Na saída de bola, procura opções livres, evita entregar a bola para um companheiro impedido e pode recuar o passe sob pressão.
- A pressão dá preferência a um meio-campista quando ele pode chegar quase tão rápido quanto um zagueiro. Sob ameaça perto do gol, um meio-campista livre fecha a linha de passe pelo centro e a defesa prioriza opções centrais.
- Controles humanos, saves e protocolo multiplayer mantidos. O sistema usa as regras e física existentes; não garante conclusão de passes ou finalizações.
- Regressões permanentes: `node tests/tactical-ai.cjs` e suíte completa com `node tests/run-all.cjs`. Próximas etapas em [ROADMAP.md](ROADMAP.md).


## V0.40.1 — Identidade dos clubes da Série A
- Os 20 clubes da primeira divisão ganham nomes fictícios inspirados em clubes brasileiros, cores ajustadas, escudos vetoriais originais e novas prévias de uniforme. Não são emblemas oficiais nem indicam afiliação.
- Os escudos aparecem na seleção de clubes, no menu da partida, na apresentação, no placar e no resultado. Os símbolos e formas foram desenhados para funcionar também nos tamanhos pequenos do HUD.
- IDs, índices, número de clubes, notas e protocolo preservados. As edições do jogador têm prioridade sobre os novos nomes, siglas e cores. Algumas UFs foram atualizadas para combinar com a nova identidade.


## V0.40.2 — Toque de bola arcade
- No modo Clássica, o passe rasteiro curto chega mais rápido e o domínio de uma bola rasteira bem direcionada solta o jogador mais cedo, sem cortar sua corrida.
- Aperte passe antes de receber para tocar de primeira. Há mais tempo para preparar esse comando, e a direção é guardada no instante do toque. Se outro atleta interceptar, o comando é descartado.
- O passe em profundidade, cruzamento, bolas aéreas, impedimentos e a jogabilidade do modo Simulação mantêm as regras anteriores. Controles, saves e formato do multiplayer foram preservados.


## V0.41 — Modelos e animações dos atletas
- Refinamento original da silhueta da camisa, punhos e solas das chuteiras. GLB procedural compartilhado com 13 juntas, 11 materiais, 2.476 triângulos e 314.660 bytes.
- 39 clipes no total: 11 novos, incluindo corrida rápida, condução lenta e rápida, pedalada, elástico, corte, desarme, arrancada e suas variantes espelhadas para as habilidades.
- A seleção visual considera posse, velocidade e ação; a transição mantém a última pose de saída e limita a mistura a dois clipes ativos. LODs simplificados mantêm movimentos de condução e habilidades sem criar materiais exclusivos por jogador. Paleta estável de cinco cores de chuteiras.
- Mantidos saves, regras, controles, protocolo multiplayer e passes da V0.40.2. Teste de passes fixa semente e aceita interceptação por domínio ou desvio defensivo legítimo, exigindo cancelamento do comando antigo.
- Regressões: 20/20 testes aprovados com `node tests/run-all.cjs`; scripts em src aprovados com `node --check`. Validação de estrutura GLB e transições em ambiente simulado; aparência em navegador WebGL, FPS, controles físicos e WebRTC real ainda não medidos.

## V0.42 — Estádios, gramado e iluminação
- Cinco padrões de corte por estádio. No 3D detalhado, desgaste nas áreas dos gols, marcas de solo pesado, reflexos simulados de chuva e iluminação noturna pintada na mesma textura de 512 × 512. O modo leve mantém faixas sem depender dessa textura. O Canvas usa as paletas por clima e faixas por estádio.
- Torcida atrás dos gols e no anel superior onde existem essas arquibancadas, com as cores do mandante. Reforços nas coberturas e faixa no anel superior. Instâncias reaproveitam geometria.
- Seis perfis de luz e neblina combinam horário e estado do campo. Mantidas as duas luzes da cena e a física anterior.
- 21/21 testes em Node. O teste stadium-042 usa objetos simulados para verificar 30 combinações, alternância de qualidade e reutilização de textura. FPS e aparência em WebGL real pendentes.

## V0.43 — Otimização do estádio e dos atletas
- Pré-compilação assíncrona dos shaders do estádio quando disponível. O Canvas continua ativo durante o carregamento. Jogadores e materiais criados depois ainda podem exigir compilação no primeiro uso.
- As placas reaproveitam dois mapas de 512 × 96. Trocar para a Arena Alviverde ou voltar atualiza a arte nos mesmos mapas. A textura do campo conserva a chave de clima, horário, estádio e qualidade.
- Instâncias agrupam bandeiras animadas, estrutura dos gols, postes, painéis de luz e bandeirinhas de escanteio por material. As sombras dos atletas e do árbitro usam um lote dinâmico, separado da sombra da bola. Liberação de buffers de instâncias ao encerrar a cena.
- 22/22 testes em Node, incluindo render-043 com objetos simulados. Contagens de instâncias e texturas não medem FPS ou chamadas efetivas da GPU.

## V0.44 — Transmissão e preparação da partida
- O menu mostra o estádio do mandante. Os botões de horário, clima e duração alternam entre os valores disponíveis nas configurações.
- O placar reúne relógio, progresso de cada tempo, siglas, cores de uniforme com alternativa automática e expulsões por equipe. A barra de energia muda de cor para os dois controles locais.
- A abertura apresenta os times lado a lado, as condições da partida, as formações e as escalações. Mantidos os controles de pular a abertura e as preferências de apresentação.
- Os 48 scripts e dois estilos usam a versão na URL para renovar o cache quando o novo HTML chega. Isso não força o GitHub Pages a publicar o HTML.
- 23/23 testes em Node com DOM simulado, incluindo broadcast-044. Os testes verificam a versão dos recursos e a ordem de carregamento.

## V0.45 — Narração, torcida e efeitos de campo
- Abertura com estádio, clima e horário. Comentários de gramado pesado e chuva, gols precoces e decisivos. O comentário pós-gol aguarda o replay dentro do prazo original de 16 segundos e perde a validade se o placar mudar.
- Palmas, batidas e cânticos sintetizados variam por mandante e situação. Gol visitante recebe reação menor. Pênaltis e chutes têm efeitos próprios. A prévia de torcida em Áudio e apresentação dura quatro segundos, com fade de saída.
- Sons gerados no navegador. A voz depende de uma opção em português instalada no dispositivo. O Canvas permite jogar sem carregar a biblioteca 3D externa.
- 24/24 testes Node, incluindo audio-045 com Web Audio simulado. A fidelidade sonora depende de validação auditiva no dispositivo.

## V0.46 — Gestão na Liga Master
- Mercado e base mostram valor líquido, saldo, nova folha, GER e potencial. A mesma função calcula a prévia e a operação. Descontos de negociação expiram quando o mercado é renovado.
- A Central alerta sobre vencimentos e aposentadorias. A Gestão permite renovar o contrato do atleta próprio que voltará de empréstimo, com prévia das luvas e do salário. O jogador emprestado ao time mantém o vínculo original.
- Finanças projeta até quatro rodadas com patrocínio mínimo e salários constantes. Não inclui bilheteria, bonificações, premiações ou novas operações.
- Elenco permite treino individual ou coletivo. O bônus de XP da liga considera quem participou, inclusive reservas. Mantido o formato v6 com campo opcional focus por atleta.
- 25/25 testes em Node, incluindo master-046 com DOM e armazenamento simulados, negociação, caixa, treino, renovação e virada de temporada.

## V0.46.1 — Defesas e passes rasteiros
- Salto central e mergulhos laterais variam conforme a altura prevista. No encaixe a bola é recolhida ao peito e baixada durante os 0,5 s de recuperação. A espalmada permanece livre. Os limites de alcance e as chances de defesa foram mantidos.
- O 3D usa o modelo articulado durante a defesa para posicionar as luvas junto à bola. Canvas e replay usam a mesma trajetória de movimento.
- Passes rasteiros em jogo corrido antecipam o deslocamento do companheiro pelo tempo de viagem e atrito do campo, com limite de 6 metros e 1,12 segundo. Linhas livres ganham preferência entre alvos próximos da mira. Mantidos o alvo explícito, a interceptação, os cruzamentos e passes em profundidade.
- 26/26 testes em Node, incluindo renderização simulada, seis situações de passe em corrida, defesa vertical, lateral e encaixe. Inspeção visual no navegador pendente.

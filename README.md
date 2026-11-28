# Futebol Raiz 2002 — V0.7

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

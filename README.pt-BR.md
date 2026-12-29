# Mod Pokémon para o Claude Code

[English](README.md) · **Português**

Um time Pokémon acima do prompt do Claude Code. Escolha um inicial, encontre um Pokémon selvagem a cada hora e suba o nível do Pokémon ativo com as chamadas de ferramenta do Claude. Os Pokémon evoluem por nível, pedra ou amizade.

![Seu Pokémon ativo acima do prompt](screenshots/band.png)

![O painel /party com os seis sprites](screenshots/party.png)

## Instalação

No prompt de uma sessão do Claude Code no terminal, digite:

```
/plugin install pokemon --marketplace gabrielminoru/pokeclaude
```

Responda `y` para adicionar o marketplace e escolha o escopo (o escopo de usuário carrega o mod em todas as sessões). Ele fica ativo na hora: o Professor Carvalho (Professor Oak) aparece acima do prompt para você escolher o inicial.

## Atualização

Se você instalou pelo marketplace:

```
/plugin marketplace update pokeclaude
/plugin update pokemon
```

Depois reinicie o Claude Code. Time, Pokédex, mochila e escolhas pendentes são mantidos.

Se você roda a partir de um clone local:

```
cd ~/pokeclaude
git pull --ff-only
```

## Desenvolvimento

Para rodar a partir de uma cópia local:

1. Clone o repositório: `git clone https://github.com/gabrielminoru/pokeclaude.git ~/pokeclaude`
2. Em `~/.claude/settings.json`, adicione dentro de `"env"` (crie o bloco `"env": { }` se não existir):
   ```json
   "CLAUDE_CODE_PLUGIN_DIRS": "~/pokeclaude"
   ```
   Se `CLAUDE_CODE_PLUGIN_DIRS` já existir, acrescente `:~/pokeclaude` ao valor.
3. Abra uma nova sessão (`claude`). Alterações na pasta são recarregadas com a sessão aberta.

Para testar uma vez sem mexer nas configurações: `claude --plugin-dir ~/pokeclaude`.

Testes: `claude plugin test`. Validação: `claude plugin validate .`.

## Requisitos

- **Sprites** aparecem como imagem no **Ghostty** ou **kitty**. Nos demais terminais (inclusive tmux) são desenhados em pixel art; o app desktop mostra um selo de texto, como `[Charmander]`. Veja [Sprites](#sprites).
- **`curl`** e acesso de rede a `pokeapi.co` e `raw.githubusercontent.com`. Sprites e dados são baixados no primeiro uso e guardados em `~/.claude/plugins/data/pokemon/`.

## Começo rápido

1. Escolha o inicial acima do prompt, ou digite `/pokemon starter charmander`.
2. Trabalhe normalmente: cada chamada de ferramenta bem-sucedida dá EXP ao Pokémon ativo.
3. Quando um selvagem aparecer, responda `/pokemon keep` ou `/pokemon letgo`.
4. Digite `/pokemon` para ver seu Pokémon e a lista de comandos.

## Comandos

`<slot|nome>` é a posição no time (1–6), o apelido ou o nome da espécie. `take` aceita a posição na Box ou o nome. Se dois Pokémon tiverem o mesmo nome, use a posição.

### Seus Pokémon

| Comando | O que faz |
|---|---|
| `/pokemon` | Atributos do Pokémon ativo, seu time e a lista de comandos |
| `/pokemon starter <bulbasaur\|charmander\|squirtle>` | Escolhe o primeiro Pokémon |
| `/pokemon switch <slot\|nome>` | Torna outro membro do time o ativo |
| `/pokemon nick <slot\|nome> <apelido>` | Apelido de até 12 caracteres; vazio remove |
| `/pokemon release <slot\|nome>` | Solta o Pokémon definitivamente (nunca o último) |
| `/pokemon hide` / `show` | Esconde ou mostra o painel acima do prompt; o EXP continua contando |
| `/party` | Abre ou fecha o painel do time |

### Encontros, evolução e pedras

| Comando | O que faz |
|---|---|
| `/pokemon keep [apelido]` | Captura o selvagem que está esperando |
| `/pokemon letgo` | Deixa ele ir embora |
| `/pokemon evolve <espécie>` | Evolui na hora, escolhendo o ramo quando há mais de um |
| `/pokemon stop` | Interrompe a evolução em andamento |
| `/bag` | Lista suas pedras de evolução |
| `/bag use <pedra> <slot\|nome>` | Usa uma pedra; `fire` e `fire-stone` funcionam |

### Box

| Comando | O que faz |
|---|---|
| `/pokemon store <slot\|nome>` | Guarda na Box um Pokémon Lv. 100 |
| `/pokemon take <slot\|nome>` | Traz de volta um Pokémon da Box |
| `/pokemon swap <slot do time> <slot da box>` | Troca um membro Lv. 100 por um da Box |
| `/boxes` | Abre ou fecha o painel da Box |

### Pokédex

| Comando | O que faz |
|---|---|
| `/pokedex` | Abre o painel da Pokédex e mostra os totais |
| `/pokedex gen <1–9>` | Navega por uma geração sem mudar os encontros |
| `/pokedex seen` / `caught` | Lista até 20 espécies vistas ou capturadas da geração atual |
| `/pokedex <número>` | Diz se a espécie foi vista ou capturada |
| `/pokedex close` | Fecha o painel |

## Configurações

Cada configuração é salva por máquina. Digite `gen`, `stage` ou `levelcap` sem valor para ver a atual. `auto-store` e `skip-caught-lines` alternam entre ligado e desligado a cada vez que são digitados, e respondem com o novo estado.

| Comando | Padrão | O que muda |
|---|---|---|
| `/pokemon gen <1–9\|all>` ou `region <nome>` | `1` (Kanto) | De qual geração vêm os selvagens |
| `/pokemon stage <base\|all>` | `base` | Só formas iniciais (incluindo espécies de forma única) ou qualquer estágio |
| `/pokemon levelcap <party\|off\|número>` | `party` | Nível máximo de um selvagem (`party`: o do seu melhor Pokémon) |
| `/pokemon auto-store` | desligado | Pokémon que chega ao Lv. 100 vai para a Box |
| `/pokemon skip-caught-lines` | desligado | Não aparecem selvagens de linhas evolutivas já completas |

Regiões: `kanto`, `johto`, `hoenn`, `sinnoh`, `unova`, `kalos`, `alola`, `galar`, `paldea`.

## Como se joga

- **EXP:** cada chamada de ferramenta bem-sucedida do Claude dá EXP ao Pokémon ativo. Ele fica animado (EXP ×1,5) após 20 chamadas em 30 minutos e entediado (×0,75) após 3 horas parado. Para sair do nível `n` são necessários `4 + n` de EXP.
- **Evolução:** começa sozinha e termina em 15 segundos se você não interromper. Com mais de um ramo, escolha com `/pokemon evolve`, ou conta como interrompida.
- **Encontros:** um por hora enquanto houver vaga no time (máximo 6). Um em cada 256 é shiny.
- **Pedras:** uma pedra de evolução pode aparecer depois de 4 horas desde a última.
- **Sem dano:** nada faz seu Pokémon desmaiar.

O progresso é salvo por máquina.

## Box

Um Pokémon que chega ao **Lv. 100** pode ser guardado na Box. Com `/pokemon auto-store` ligado (vem desligado), ele vai sozinho, seja o ativo ou um que subiu de nível no time, depois que a evolução por nível em andamento terminar.

Só conta o momento de chegar ao Lv. 100: um Pokémon que você tira da Box fica no time, e um que já era Lv. 100 é guardado com `/pokemon store`. Para usar uma pedra em um Pokémon guardado, tire-o da Box antes.

Níveis menores são recusados, e o último Pokémon do time nunca é guardado. Com o time cheio, tirar um da Box exige uma vaga: guarde um membro Lv. 100 ou solte um antes. `/boxes` mostra 30 por página.

## Gerações

Por padrão os selvagens vêm de **Kanto (Geração I)**, as 151 espécies dos primeiros jogos. `/pokemon gen 3` ou `/pokemon region hoenn` trocam a geração, e `/pokemon gen all` libera todas.

Os totais da Pokédex consideram a geração atual, então é possível completá-la: `Seen 12/151 · Caught 4/151` em Kanto, de 1025 espécies no total.

## Estágios

Por padrão só aparecem **formas iniciais**: um Charmander, nunca um Charizard. Espécies de forma única também aparecem. `/pokemon stage all` libera todos os estágios. Seus Pokémon continuam evoluindo normalmente.

A forma inicial pode ser de uma geração posterior: em Kanto, o Pikachu não aparece porque evolui do Pichu (Geração II). Use `/pokemon gen all` ou `/pokemon stage all` para encontrá-lo.

## Linhas completas

Com `/pokemon skip-caught-lines`, quando todas as formas de uma linha evolutiva foram capturadas, da primeira a todos os ramos, nenhuma delas volta a aparecer. Uma linha com forma de outra geração pode nunca ficar completa. Se não sobrar nenhuma espécie na geração, nenhum selvagem aparece.

## Limite de nível

Um selvagem não passa do nível do seu melhor Pokémon, e espécies fortes demais para o time não aparecem. `/pokemon levelcap 25` fixa um limite e `/pokemon levelcap off` remove.

## Pokédex

`/pokedex` abre o painel, dividido por geração (**I–IX**), com 30 Pokémon por página. Uma espécie não encontrada é uma silhueta com `???`; uma vista mostra nome e sprite com `○ seen`; uma capturada mostra `● caught` com a ficha completa: tipos, habilidade, atributos base e linha evolutiva. Espécies obtidas por evolução contam como capturadas.

## Sprites

Onde o terminal não mostra imagens, o sprite é desenhado em pixel art com blocos coloridos. Fica melhor com cores de 24 bits: se parecerem desbotadas, inicie o Claude Code com `COLORTERM=truecolor`.

| Variável de ambiente | Valores | O que faz |
|---|---|---|
| `POKEMON_SPRITE` | `image` \| `pixel` \| `text` | Força o modo de desenho |
| `POKEMON_PIXEL_ROWS` | `3`–`12` | Altura da pixel art em linhas (padrão 8) |
| `POKEMON_PIXEL_DETAIL` | `fine` \| `half` | `half` usa só meios-blocos, para fontes sem quartos de bloco |

## Aviso legal

Projeto de fã, não oficial, sem vínculo nem endosso de Nintendo, Game Freak, The Pokémon Company ou Anthropic. Pokémon e os nomes dos personagens são marcas de Nintendo, Game Freak e The Pokémon Company.

O código não inclui artes de Pokémon: os sprites são baixados em tempo de execução da [PokeAPI](https://pokeapi.co/). As capturas de tela mostram sprites © Nintendo / Game Freak.

O código é distribuído sob a [licença MIT](LICENSE), que cobre apenas o código.

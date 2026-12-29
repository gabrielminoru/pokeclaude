# Pokémon mod for Claude Code

**English** · [Português](README.pt-BR.md)

A Pokémon party above your Claude Code prompt. Pick a starter, meet a wild Pokémon every hour, and level up your active Pokémon with Claude's tool calls. Pokémon evolve by level, stone or friendship.

![Your active Pokémon above the prompt](screenshots/band.png)

![The /party pane with all six sprites](screenshots/party.png)

## Install

At the prompt of a Claude Code terminal session, type:

```
/plugin install pokemon --marketplace gabrielminoru/pokeclaude
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session). It's active right away: Professor Oak appears above the prompt, so choose your starter.

## Update

If you installed the plugin from the marketplace, update it from a Claude Code session:

```
/plugin marketplace update pokeclaude
/plugin update pokemon
```

Then restart Claude Code to apply the new version. `/plugin update pokemon` on its own is usually enough; refreshing the marketplace first makes sure the latest catalog is visible.

Your party, Pokédex, bag and pending choices are kept. The Boxes start empty; the new generation view reads the Pokédex you already have.

If you run from a local clone instead, update the clone and restart the session if the new code is not picked up:

```
cd ~/pokeclaude
git pull --ff-only
```

## Development

To run it from a local copy instead:

1. Clone this repository: `git clone https://github.com/gabrielminoru/pokeclaude.git ~/pokeclaude`
2. Open `~/.claude/settings.json` and add this line inside `"env"` (create the `"env": { }` block if it isn't there):
   ```json
   "CLAUDE_CODE_PLUGIN_DIRS": "~/pokeclaude"
   ```
   If you already have a `CLAUDE_CODE_PLUGIN_DIRS`, append `:~/pokeclaude` to it instead.
3. Start a new Claude Code session (`claude`). Edits to the folder reload while it runs.

To try it once without touching settings, run `claude --plugin-dir ~/pokeclaude` instead of step 2.

## Requirements

- **Sprites** show as images in **Ghostty** or **kitty**. Every other terminal, tmux included, draws them as pixel art; the desktop app shows a `[Charmander]` text badge instead. See [Sprites](#sprites).
- **`curl`**, plus network access to `pokeapi.co` and `raw.githubusercontent.com`. Sprites and data download on first use and are cached in `~/.claude/plugins/data/pokemon/`.

## Quick start

1. Choose your starter above the prompt, or type `/pokemon starter charmander`.
2. Work as usual: every successful tool call gives your active Pokémon EXP.
3. When a wild Pokémon appears, answer `/pokemon keep` or `/pokemon letgo`.
4. Type `/pokemon` to see your Pokémon and the list of commands.

## Commands

`<slot|name>` is a party slot (1–6), a nickname or a species name. `take` accepts a box slot or a name. When two Pokémon share a name, use the slot.

### Your Pokémon

| Command | What it does |
|---|---|
| `/pokemon` | Active Pokémon's stats, your party and the command list |
| `/pokemon starter <bulbasaur\|charmander\|squirtle>` | Choose your first Pokémon |
| `/pokemon switch <slot\|name>` | Make another party member the active one |
| `/pokemon nick <slot\|name> <nickname>` | Nickname up to 12 characters; leave it empty to clear |
| `/pokemon release <slot\|name>` | Release a Pokémon for good (never your last one) |
| `/pokemon hide` / `show` | Hide or show the display above the prompt; EXP keeps counting |
| `/party` | Open or close the party pane |

### Wild encounters, evolution and stones

| Command | What it does |
|---|---|
| `/pokemon keep [nickname]` | Catch the waiting wild Pokémon |
| `/pokemon letgo` | Let it go |
| `/pokemon evolve <species>` | Evolve now, choosing the branch when there is more than one |
| `/pokemon stop` | Stop the evolution in progress |
| `/bag` | List your evolution stones |
| `/bag use <stone> <slot\|name>` | Use a stone; `fire` and `fire-stone` both work |

### Boxes

| Command | What it does |
|---|---|
| `/pokemon store <slot\|name>` | Put a Lv. 100 Pokémon into the Boxes |
| `/pokemon take <slot\|name>` | Bring a boxed Pokémon back |
| `/pokemon swap <party slot> <box slot>` | Trade a Lv. 100 party member for a boxed one |
| `/boxes` | Open or close the Boxes pane |

### Pokédex

| Command | What it does |
|---|---|
| `/pokedex` | Open the Pokédex pane and show your totals |
| `/pokedex gen <1–9>` | Browse a generation without changing the wild encounters |
| `/pokedex seen` / `caught` | List up to 20 species of the generation in play |
| `/pokedex <number>` | Say whether a species was seen or caught |
| `/pokedex close` | Close the pane |

## Settings

Each setting is saved per machine. Type `gen`, `stage` or `levelcap` without a value to see the current one. `auto-store` and `skip-caught-lines` flip on and off each time you type them, and answer with the new state.

| Command | Default | What it changes |
|---|---|---|
| `/pokemon gen <1–9\|all>` or `region <name>` | `1` (Kanto) | Which generation wild Pokémon come from |
| `/pokemon stage <base\|all>` | `base` | Only first forms (single-form species included), or any stage |
| `/pokemon levelcap <party\|off\|number>` | `party` | The highest level a wild Pokémon may have |
| `/pokemon auto-store` | off | A Pokémon that reaches Lv. 100 goes to the Boxes |
| `/pokemon skip-caught-lines` | off | No wild Pokémon from evolution lines you fully caught |

## How it plays

- **EXP:** every successful tool call Claude makes gives EXP to your active Pokémon. It gets excited (×1.5 EXP) after 20 calls in 30 minutes and bored (×0.75) after 3 idle hours. Going from level `n` to the next takes `4 + n` EXP.
- **Evolution:** an evolution starts on its own and finishes after 15 seconds unless you stop it. With more than one branch, choose one with `/pokemon evolve`, or it counts as stopped.
- **Wild encounters:** one per hour while you have a free slot (party max 6). Shinies are 1 in 256.
- **Stones:** an evolution stone can turn up once 4 hours have passed since the last one.
- **No harm:** nothing can make your Pokémon faint.

Your party is saved per machine.

## Boxes

A Pokémon that reaches **Lv. 100** can retire to the Boxes. With `/pokemon auto-store` on (it is off by default), it goes there on its own, whether it is the active one or leveled up in the party, after any level-up evolution in progress settles.

Only the moment of reaching Lv. 100 counts: a Pokémon you take back stays in the party, and one that was already at Lv. 100 is stored with `/pokemon store`. To use a stone on a boxed Pokémon, take it back first.

Lower levels are refused, and the last Pokémon in your party is never stored. With a full party, taking a boxed Pokémon needs a free slot: store a Lv. 100 member or release one first. `/boxes` shows 30 per page.

## Generations

Wild encounters come from **Kanto (Generation I)** by default — the 151 species of the first games. `/pokemon gen` shows the one in play, `/pokemon gen 3` or `/pokemon region hoenn` switches to another, and `/pokemon gen all` brings every species back.

The Pokédex counts against the generation in play, so it can actually be finished: `Seen 12/151 · Caught 4/151` in Kanto, out of the 1025 species of the whole dex. The pane lets you browse any generation; only the `gen` command changes which generation wild encounters come from.

## Stages

Wild encounters come from **base forms** by default: a Charmander, never a Charizard. `/pokemon stage` shows the one in play, and `/pokemon stage all` brings every stage of the chain back.

A first form can belong to a later generation: in Kanto, Pikachu does not appear in the wild because it evolves from Pichu (Generation II). Use `/pokemon gen all` or `/pokemon stage all` to meet it.

Your own Pokémon still evolves the usual way, so the forms you reach fill the Pokédex like any other species.

`/pokemon skip-caught-lines` favors new species: once every form of an evolution line is caught, from the first form through all branches, none of them appears in the wild again. A line with a form from a generation you are not playing may stay incomplete. When nothing is left in the generation, no wild Pokémon comes.

## Level caps

A wild encounter never goes past the level of your best Pokémon: a party at level 5 meets a level 5 Pokémon, not a Dusclops at level 40.

A species that is too strong for the party does not come at all — a form only reached at level 36 waits for a party that is close to it.

`/pokemon levelcap` shows the ceiling in play, `/pokemon levelcap 25` sets a fixed one, and `/pokemon levelcap off` lifts it.

## The Pokédex

`/pokedex` opens the Pokédex pane. It is split by generation: pick **I–IX** at the top, 30 Pokémon per page, and press **View** for a registered species. `/pokedex gen 3` opens it on Hoenn without changing the generation wild encounters come from.

A species you have not met is a dark silhouette with `???` and no details. A species you have seen shows its name and sprite with `○ seen`, and a caught species shows `● caught` with its full card: types, ability, base stats and evolution line.

Any species obtained by evolution is registered as caught. Charmander → Charmeleon → Charizard fills all three entries, even without catching the later forms in the wild.

`/pokedex seen` and `/pokedex caught` still list the species as text, in Pokédex order, and `/pokedex <number>` asks about one of them:

```
$ /pokedex caught
Caught (4): Charmander, Gengar, Eevee, Dragonite

$ /pokedex 25
#025 Pikachu — seen
```

## The card

Each Pokémon carries its own numbers, read from PokeAPI: its type, its base stats and its ability. The party pane shows them on a card of its own, one per Pokémon, and `/pokemon` prints the active one's in full.

## Sprites

Where the terminal cannot show an image, the sprite is drawn as pixel art made of colored blocks, read from the same PNG. It looks best in a terminal with 24-bit color: if the colors look washed out, start Claude Code with `COLORTERM=truecolor`.

<p>
  <img src="screenshots/bulbasaur-8bit.png" alt="Bulbasaur as pixel art" width="144">
  <img src="screenshots/charmander-8bit.png" alt="Charmander as pixel art" width="144">
  <img src="screenshots/squirtle-8bit.png" alt="Squirtle as pixel art" width="144">
  <img src="screenshots/dragonite-8bit.png" alt="Dragonite as pixel art" width="144">
</p>

Three environment variables change it:

| Variable | Values | What it does |
|---|---|---|
| `POKEMON_SPRITE` | `image` \| `pixel` \| `text` | Forces how the sprite is drawn instead of picking it from the terminal |
| `POKEMON_PIXEL_ROWS` | `3`–`12` | Height of the pixel art in terminal rows (8 by default, above the prompt and in `/party`) |
| `POKEMON_PIXEL_DETAIL` | `fine` \| `half` | `half` draws with half blocks only, for a font that lacks the quarter blocks |

## Legal

This is an unofficial fan project, not affiliated with or endorsed by Nintendo, Game Freak, The Pokémon Company, or Anthropic. Pokémon and Pokémon character names are trademarks of Nintendo, Game Freak and The Pokémon Company.

The code ships no Pokémon artwork: sprites are downloaded at runtime from [PokeAPI](https://pokeapi.co/). The screenshots above show Pokémon sprites © Nintendo / Game Freak.

The code is released under the [MIT License](LICENSE). The license covers the code only, not Pokémon names, data or artwork.

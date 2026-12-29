import { expect, test } from 'claude-code/testing'

import type { ChainForm, Member, Meta, Progress } from '../types'
import { classify, conditionsFor, fallbackLevel, parseForm, parseOffset } from '../hooks/pokeapi'
import {
  BOX_PAGE_SIZE, DEX_PAGE_SIZE, HOUR, SHARE_FACTOR, canStore, caughtInGeneration, encounterLevel,
  expShareGeneration, expShareRoll, findTarget, friendshipStep, gainCall, gainExp, generationCount, generationName,
  generationOf, generationRange, isShiny, levelCapOf, levelCapValue, levelUpPaths, moodOf, newProgress, pageCount,
  parseGeneration, parseLevelCap, parseStage, pixelDetailOf, pixelRowsOf, rngFor, sortChoices, speciesIdFor, speciesPool, isLineCaught,
  speciesPage, spriteModeOf, stageOf, stoneFor, stonePaths, stoneTarget, timeMatches,
} from '../hooks/rules'
import { CHAINS } from './fixtures'

const form = (chainId: number, species: string): ChainForm => parseForm(CHAINS[chainId], species)
const member = (id: string, chain: ChainForm, nickname: string | null = null): Member => ({
  id, speciesId: chain.id, name: chain.name, chain, shiny: false, nickname, caughtAt: 0,
})
const NOON = 12
const NIGHT = 22

const meta: Meta = {
  salt: 'salt', installedAt: 0, utcOffsetMinutes: 0, lastRollHour: 0, lastStoneHour: 0, lastFriendshipBucket: 0,
}

test('Charmander evolves at the game levels', async () => {
  const charmander = form(2, 'charmander')
  expect(charmander.edges[0]?.conditions).toEqual([{ kind: 'level', level: 16, time: null }])
  expect(charmander.edges[0]?.to.edges[0]?.conditions).toEqual([{ kind: 'level', level: 36, time: null }])
  expect(levelUpPaths(charmander, 15, 70, NOON)).toEqual([])
  expect(levelUpPaths(charmander, 16, 70, NOON)).toEqual([{ id: 5, name: 'charmeleon' }])
})

test('Eevee: stones from the default entries, friendship 160 by day or night, Sylveon as friendship', async () => {
  const eevee = form(67, 'eevee')
  const byName = Object.fromEntries(eevee.edges.map(e => [e.to.name, e.conditions]))
  expect(byName.vaporeon).toEqual([{ kind: 'stone', stone: 'water-stone' }])
  expect(byName.leafeon).toEqual([{ kind: 'stone', stone: 'leaf-stone' }])
  expect(byName.glaceon).toEqual([{ kind: 'stone', stone: 'ice-stone' }])
  expect(byName.espeon).toEqual([{ kind: 'friendship', min: 160, time: 'day' }])
  expect(byName.umbreon).toEqual([{ kind: 'friendship', min: 160, time: 'night' }])
  expect(byName.sylveon).toEqual([{ kind: 'friendship', min: 160, time: null }])
  expect(levelUpPaths(eevee, 20, 160, NOON).map(p => p.name)).toEqual(['espeon', 'sylveon'])
  expect(levelUpPaths(eevee, 20, 160, NIGHT).map(p => p.name)).toEqual(['umbreon', 'sylveon'])
  expect(levelUpPaths(eevee, 20, 159, NOON)).toEqual([])
  expect(stonePaths(eevee, 'fire-stone').map(p => p.name)).toEqual(['flareon'])
})

test("Wurmple's coin flip is ignored: both level-7 branches are offered", async () => {
  const wurmple = form(135, 'wurmple')
  expect(wurmple.edges.map(e => e.conditions)).toEqual([
    [{ kind: 'level', level: 7, time: null }],
    [{ kind: 'level', level: 7, time: null }],
  ])
  expect(levelUpPaths(wurmple, 7, 70, NOON).map(p => p.name)).toEqual(['silcoon', 'cascoon'])
})

test("Raichu's duplicate entries collapse; Pichu evolves by friendship 220", async () => {
  const pichu = form(10, 'pichu')
  expect(pichu.edges[0]?.conditions).toEqual([{ kind: 'friendship', min: 220, time: null }])
  expect(pichu.edges[0]?.to.edges[0]?.conditions).toEqual([{ kind: 'stone', stone: 'thunder-stone' }])
})

test('Lycanroc keeps day, night and dusk; Vulpix takes a fire or an ice stone', async () => {
  const rockruff = form(383, 'rockruff')
  expect(rockruff.edges[0]?.conditions.map(c => (c.kind === 'level' ? c.time : null))).toEqual(['day', 'night', 'dusk'])
  expect(levelUpPaths(rockruff, 25, 70, 18)).toEqual([{ id: 745, name: 'lycanroc' }]) // dusk and night both hold; one path
  const vulpix = form(15, 'vulpix')
  expect(vulpix.edges[0]?.conditions).toEqual([{ kind: 'stone', stone: 'fire-stone' }, { kind: 'stone', stone: 'ice-stone' }])
})

test('anything else is a fallback level', async () => {
  expect(classify({ trigger: { name: 'trade' } }, 5)).toEqual({ kind: 'fallback', level: 38 })
  expect(classify({ trigger: { name: 'level-up' }, min_level: 20, known_move: { name: 'x' } }, 30)).toEqual({ kind: 'fallback', level: 40 })
  expect(classify({ trigger: { name: 'use-item' }, item: { name: 'linking-cord' } }, 5)).toEqual({ kind: 'fallback', level: 38 })
  expect(fallbackLevel(5)).toBe(38)
  expect(conditionsFor([], 5)).toEqual([{ kind: 'fallback', level: 38 }])
})

test('a mid-chain species starts its line there, with the level it is reached at', async () => {
  const charmeleon = form(2, 'charmeleon')
  expect(charmeleon.reachLevel).toBe(16)
  expect(form(2, 'charizard').reachLevel).toBe(36)
  const level = encounterLevel(charmeleon.reachLevel, rngFor('s', 1, 'level'))
  expect(level >= 16 && level <= 19).toBe(true)
  expect(encounterLevel(1, () => 0)).toBe(5)
})

test('day, night and dusk windows', async () => {
  expect(timeMatches('day', 6)).toBe(true)
  expect(timeMatches('day', 18)).toBe(false)
  expect(timeMatches('night', 5)).toBe(true)
  expect(timeMatches('dusk', 17)).toBe(true)
  expect(timeMatches('dusk', 20)).toBe(false)
  expect(parseOffset('-0300')).toBe(-180)
  expect(parseOffset('+0530')).toBe(330)
  expect(parseOffset('garbage')).toBe(null)
})

const progress = (overrides: Partial<Progress>): Progress => ({ ...newProgress(5, 70, 0), ...overrides })

test('EXP: mood multiplies it and fractions carry over', async () => {
  const now = 10 * HOUR
  const excited = progress({ lastXpAt: now, recentCalls: Array.from({ length: 20 }, (_, i) => now - i * 1000) })
  expect(moodOf(excited, now)).toBe('excited')
  const one = gainCall(excited, now).progress
  expect([one.xp, one.xpFrac]).toEqual([1, 0.5])
  expect(gainCall(one, now).progress.xp).toBe(3)

  const bored = progress({ lastXpAt: now - 3 * HOUR })
  expect(moodOf(bored, now)).toBe('bored')
  const slow = gainCall(bored, now).progress
  expect([slow.xp, slow.xpFrac]).toEqual([0, 0.75])
  expect(moodOf(slow, now)).toBe('normal') // it just gained EXP

  const leveled = gainCall(progress({ xp: 8, lastXpAt: now }), now)
  expect([leveled.progress.level, leveled.progress.xp, leveled.levelsGained]).toEqual([6, 0, 1])
})

test('friendship: +1 normal, +2 excited, −1 every third bucket while bored', async () => {
  const now = 10 * HOUR
  expect(friendshipStep(progress({ lastXpAt: now }), now, 1).friendship).toBe(71)
  const excited = progress({ lastXpAt: now, recentCalls: Array.from({ length: 20 }, () => now) })
  expect(friendshipStep(excited, now, 1).friendship).toBe(72)
  const bored = progress({ lastXpAt: 0 })
  expect(friendshipStep(bored, now, 3).friendship).toBe(69)
  expect(friendshipStep(bored, now, 4).friendship).toBe(70)
  expect(friendshipStep(progress({ friendship: 255, lastXpAt: now }), now, 1).friendship).toBe(255)
})

test('seeded rolls repeat for the same hour and salt', async () => {
  const a = rngFor('salt', 42, 'species')
  const b = rngFor('salt', 42, 'species')
  expect([a(), a(), a()]).toEqual([b(), b(), b()])
  expect(rngFor('salt', 43, 'species')()).not.toBe(rngFor('salt', 42, 'species')())
})

test('shinies come up about 1 in 256', async () => {
  let shinies = 0
  const trials = 51_200
  for (let hour = 0; hour < trials; hour++) if (isShiny(rngFor('salt', hour, 'shiny'))) shinies++
  expect(shinies > 140 && shinies < 260).toBe(true) // expected 200
})

test('stones: never within 4 hours of the last, about half the hours after', async () => {
  expect(stoneFor('salt', 103, 100)).toBe(null)
  let drops = 0
  for (let hour = 1000; hour < 3000; hour++) if (stoneFor('salt', hour, 0)) drops++
  expect(drops > 850 && drops < 1150).toBe(true)
})

test('a found stone goes to the active member first, else whoever can use it', async () => {
  const vulpix = member('a', form(15, 'vulpix'))
  const eevee = member('b', form(67, 'eevee'))
  expect(stoneTarget([vulpix, eevee], 'b', 'fire-stone')?.id).toBe('b')
  expect(stoneTarget([vulpix, eevee], 'a', 'ice-stone')?.id).toBe('a')
  expect(stoneTarget([vulpix], 'a', 'moon-stone')).toBe(null)
})

test('targets: slot numbers, names, and refusing an ambiguous name', async () => {
  const pidgeys = [member('a', form(2, 'charmander'), 'ZIPPY'), member('b', form(2, 'charmander')), member('c', form(2, 'charmander'))]
  expect(findTarget(pidgeys, '2')).toEqual({ member: pidgeys[1] })
  expect(findTarget(pidgeys, 'zippy')).toEqual({ member: pidgeys[0] })
  expect(findTarget(pidgeys, 'charmander')).toEqual({ error: 'More than one matches "charmander": slots 1, 2, 3. Use the slot number.' })
  expect('error' in findTarget(pidgeys, '9')).toBe(true)
})

test('pending choices: evolution before starter before encounter before stone', async () => {
  const sorted = sortChoices([
    { kind: 'stone', id: 's', createdAt: 1, stone: 'fire-stone', memberId: 'a' },
    { kind: 'starter', id: 'starter', createdAt: 3 },
    { kind: 'evolution', id: 'e', createdAt: 4, memberId: 'a', paths: [], deadline: 0, stone: null },
  ])
  expect(sorted.map(c => c.kind)).toEqual(['evolution', 'starter', 'stone'])
})

test('the generations tile the national dex, with no gap and no overlap', async () => {
  expect(generationRange(1)).toEqual([1, 151])
  expect(generationRange(2)).toEqual([152, 251])
  expect(generationRange(9)).toEqual([906, 1025])
  expect(generationRange('all')).toEqual([1, 1025])
  expect(generationCount(1)).toBe(151)
  expect(generationCount('all')).toBe(1025)
  for (let generation = 2; generation <= 9; generation++) {
    const [lo, hi] = generationRange(generation)
    const [previousLo, previousHi] = generationRange(generation - 1)
    expect(lo).toBe(previousHi + 1)
    expect(hi - lo + 1).toBe(generationCount(generation))
  }
})

test('a generation is named by number or by region, and unknown names are refused', async () => {
  expect(parseGeneration('3')).toBe(3)
  expect(parseGeneration('hoenn')).toBe(3)
  expect(parseGeneration('kanto')).toBe(1)
  expect(parseGeneration('all')).toBe('all')
  expect(parseGeneration('  IX ')).toBe(9)
  expect(parseGeneration('10')).toBe(null)
  expect(parseGeneration('0')).toBe(null)
  expect(parseGeneration('kantoo')).toBe(null)
  expect(parseGeneration('')).toBe(null)
  expect(generationName(1)).toBe('Generation I (Kanto)')
  expect(generationName(9)).toBe('Generation IX (Paldea)')
  expect(generationName('all')).toBe('every generation')
})

test('the encounters a generation draws always belong to it', async () => {
  const rng = rngFor('salt', 7, 'species')
  for (let draw = 0; draw < 500; draw++) {
    const id = speciesIdFor(rng, speciesPool(3))
    expect(id >= 252 && id <= 386).toBe(true)
  }
  const every = rngFor('salt', 7, 'species')
  expect(speciesIdFor(every, speciesPool('all'))).toBeGreaterThanOrEqual(1)
  expect(speciesIdFor(every, speciesPool('all'))).toBeLessThanOrEqual(1025)
})

test('without a generation in the meta, the encounters come from Kanto', async () => {
  expect(generationOf(null)).toBe(1)
  expect(generationOf({ ...meta, generation: 4 })).toBe(4)
  expect(generationOf({ ...meta, generation: 'all' })).toBe('all')
  expect(generationOf({ ...meta, generation: 42 })).toBe(1)
})

test('stages: base forms only by default, and only base and all are known', async () => {
  expect(stageOf(null)).toBe('base')
  expect(stageOf({ stage: 'all' } as Meta)).toBe('all')
  expect(stageOf({ stage: 'base' } as Meta)).toBe('base')
  expect(stageOf({ stage: 'nonsense' } as Meta)).toBe('base')
  expect(parseStage('base')).toBe('base')
  expect(parseStage('ALL')).toBe('all')
  expect(parseStage('evolved')).toBe(null)
})

test('the level cap: the party best by default, a fixed one, or none', async () => {
  expect(levelCapOf(null)).toBe('party')
  expect(levelCapValue('party', [5, 12])).toBe(12)
  expect(levelCapValue('party', [])).toBe(5)
  expect(levelCapValue('off', [5, 12])).toBe(Infinity)
  expect(levelCapValue(20, [5, 12])).toBe(20)
  expect(levelCapValue(3, [5])).toBe(5)
  expect(parseLevelCap('off')).toBe('off')
  expect(parseLevelCap('party')).toBe('party')
  expect(parseLevelCap('25')).toBe(25)
  expect(parseLevelCap('nope')).toBe(null)
})

test('the encounter level never goes past the cap', async () => {
  expect(encounterLevel(5, () => 0.9, 20)).toBe(8)
  expect(encounterLevel(36, () => 0.9, 20)).toBe(20)
  expect(encounterLevel(36, () => 0.9)).toBe(39)
})

test('only a Lv. 100 Pokémon can be stored', async () => {
  expect(canStore(99)).toBe(false)
  expect(canStore(100)).toBe(true)
  expect(canStore(101)).toBe(true)
})

test('a generation counts its own distinct caught species', async () => {
  const caught = [1, 1, 2, 151, 152, 300]
  expect(caughtInGeneration(caught, 1)).toBe(3)
  expect(caughtInGeneration(caught, 2)).toBe(1)
  expect(caughtInGeneration(caught, 'all')).toBe(5)
  expect(expShareGeneration(1)).toBe(true)
  expect(expShareGeneration('all')).toBe(true)
  expect(expShareGeneration(2)).toBe(false)
})

test('pages of 30 tile a generation', async () => {
  expect(BOX_PAGE_SIZE).toBe(30)
  expect(DEX_PAGE_SIZE).toBe(30)
  expect(speciesPage(1, 0, 30)).toHaveLength(30)
  expect(speciesPage(1, 0, 30)[0]).toBe(1)
  expect(speciesPage(1, 0, 30)[29]).toBe(30)
  expect(speciesPage(1, 5, 30)).toEqual([151])
  expect(speciesPage(1, 6, 30)).toEqual([])
  expect(pageCount(1, 30)).toBe(6)
  expect(pageCount('all', 30)).toBe(35)
  expect(speciesPage('all', 0, 30)[0]).toBe(1)
})

test('a shared EXP gain is flat and the fractions still carry', async () => {
  const now = 10 * HOUR
  const first = gainExp(progress({ lastXpAt: now }), SHARE_FACTOR, now).progress
  expect([first.xp, first.xpFrac]).toEqual([0, 0.5])
  const second = gainExp(first, SHARE_FACTOR, now).progress
  expect([second.xp, second.xpFrac]).toEqual([1, 0])
})

test('EXP Share rolls about 1 in 512', async () => {
  let hits = 0
  const trials = 51_200
  for (let hour = 0; hour < trials; hour++) if (expShareRoll(rngFor('salt', hour, 'exp-share'))) hits++
  expect(hits > 70 && hits < 130).toBe(true)
})

test('a box target is named as a box, not a party member', async () => {
  const eevee = member('b', form(67, 'eevee'))
  expect(findTarget([eevee], 'nope', 'boxes')).toEqual({ error: 'No Pokémon called "nope" in your boxes.' })
  expect(findTarget([eevee], '1', 'boxes')).toEqual({ member: eevee })
})

test('the sprite mode: images where the terminal reads a sprite file, pixel art elsewhere, and a choice beats both', async () => {
  expect(spriteModeOf(undefined, { program: 'ghostty' })).toBe('image')
  expect(spriteModeOf(undefined, { program: 'iTerm.app' })).toBe('pixel')
  expect(spriteModeOf(undefined, { program: 'WezTerm' })).toBe('pixel')
  expect(spriteModeOf(undefined, { term: 'xterm-kitty' })).toBe('image')
  expect(spriteModeOf(undefined, { program: 'JetBrains-JediTerm' })).toBe('pixel')
  expect(spriteModeOf(undefined, { program: 'tmux', term: 'screen-256color' })).toBe('pixel')
  expect(spriteModeOf(undefined, {})).toBe('pixel')
  expect(spriteModeOf('text', { program: 'ghostty' })).toBe('text')
  expect(spriteModeOf('image', {})).toBe('image')
  expect(spriteModeOf('nope', { program: 'ghostty' })).toBe('image')
})

test('the pixel rows come from 3 to 12, and anything else keeps the fallback', async () => {
  expect(pixelRowsOf('6', 5)).toBe(6)
  expect(pixelRowsOf('12', 5)).toBe(12)
  expect(pixelRowsOf('2', 5)).toBe(5)
  expect(pixelRowsOf('13', 5)).toBe(5)
  expect(pixelRowsOf('4.5', 5)).toBe(5)
  expect(pixelRowsOf('big', 5)).toBe(5)
  expect(pixelRowsOf(undefined, 4)).toBe(4)
})

test('the pixel detail is fine unless the half one is asked for', async () => {
  expect(pixelDetailOf(undefined)).toBe('fine')
  expect(pixelDetailOf('half')).toBe('half')
  expect(pixelDetailOf('anything')).toBe('fine')
})

test('the pool leaves out excluded species, and a line counts only when whole', () => {
  expect(speciesPool(1, new Set([1, 2]))[0]).toBe(3)
  expect(speciesPool(1).length).toBe(151)
  expect(isLineCaught([4, 5, 6], [4, 5])).toBe(false)
  expect(isLineCaught([4, 5, 6], [6, 5, 4, 1])).toBe(true)
})

const assert = require('node:assert/strict')
const { test } = require('node:test')
const { setup } = require('./support/game-fixture.cjs')

const groupsIn = plan => plan.encounters.flatMap(encounter => Array.from(encounter.groups))

test('the first four encounter plans have distinct identities and introduce one mechanic at a time', () => {
    const { Game } = setup({ readyEnemies: false })
    const plans = [1, 2, 3, 4].map(level => Game.rules.encounterPlan(level, 42, '', Game.config))
    assert.deepEqual(plans.map(plan => plan.identity), [
        'arcade-fundamentals', 'moving-formations', 'hunters', 'prediction-and-dives'
    ])
    const mechanics = plans.map(plan => ({
        roles: new Set(groupsIn(plan).map(group => group.role)),
        patterns: new Set(groupsIn(plan).map(group => group.pattern))
    }))
    assert.deepEqual([...mechanics[0].roles], ['pressure'])
    assert.ok(mechanics[0].patterns.has('patrol') && mechanics[0].patterns.has('sine'))
    assert.ok(mechanics[1].roles.has('aggressor'))
    assert.ok(mechanics[2].patterns.has('zigzag'))
    assert.ok(mechanics[3].roles.has('marksman'))
    assert.ok(mechanics[3].patterns.has('diver'))
    assert.ok(plans.every(plan => plan.encounters.at(-1).phase === 'relief'))
})

test('variant selection avoids repeating the same composition when an alternative exists', () => {
    const { Game } = setup({ readyEnemies: false })
    const pool = Game.rules.ENCOUNTER_LEVEL_BLUEPRINTS[1].stages[1].pool
    const first = Game.rules.selectEncounterVariant(pool, 7, '', 1, Game.config)
    const firstSignature = Game.rules.encounterSignature(first)
    const second = Game.rules.selectEncounterVariant(pool, 7, firstSignature, 1, Game.config)
    assert.notEqual(Game.rules.encounterSignature(second), firstSignature)
})

test('every authored wave respects its threat budget and incompatible attacks are rejected', () => {
    const { Game } = setup({ readyEnemies: false })
    for (let level = 1; level <= 4; level++) {
        const plan = Game.rules.encounterPlan(level, level * 19, '', Game.config)
        for (const encounter of plan.encounters) {
            assert.ok(encounter.threat <= plan.threatBudget + 0.000001,
                `${encounter.id} exceeds level ${level} budget`)
            assert.equal(Game.rules.hasEncounterIncompatibility(encounter, level, Game.config), false)
        }
        assert.ok(Game.rules.encounterSpawnTickets(plan, Game.config).length
            <= Game.config.encounters.maximumQueuedSpawns)
    }
    const unsafe = { groups: [
        { role: 'controller', pattern: 'patrol', count: 1 },
        { role: 'marksman', pattern: 'patrol', count: 1 }
    ] }
    assert.equal(Game.rules.hasEncounterIncompatibility(unsafe, 6, Game.config), true)
})

test('encounter progression advances through phases and gives level two a new identity immediately', () => {
    const { Game } = setup({ readyEnemies: false })
    Game.updateProgression(Game.config.progression.introDuration)
    assert.equal(Game.waveStage, 'wave')
    assert.equal(Game.encounter.active, true)
    assert.equal(Game.encounter.identity, 'arcade-fundamentals')
    Game.updateEncounterDirector(0.01)
    assert.equal(Game.encounter.currentPhase, 'introduce')
    Game.updateEncounterDirector(4.2)
    assert.equal(Game.encounter.currentPhase, 'practice')
    Game.updateEncounterDirector(4.2)
    assert.equal(Game.encounter.currentPhase, 'surprise')
    Game.progressionTime = Game.nextDifficultyAt - 0.1
    Game.updateProgression(0.2)
    assert.equal(Game.difficulty, 2)
    assert.equal(Game.encounter.identity, 'moving-formations')
    assert.equal(Game.encounter.currentPhase, 'anticipation')
})

test('spawn choreography preserves group timing, side order, role and movement pattern', () => {
    const { Game } = setup({ readyEnemies: false, runSeed: 3 })
    Game.waveStage = 'wave'
    Game.introRemaining = 0
    Game.difficulty = 2
    Game.applyWaveProfile()
    Game.beginEncounterLevel(2)
    Game.updateEncounterDirector(0.01)
    Game.updateSpawns(0.01)
    assert.equal(Object.keys(Game.enemies).length, 1)
    for (let elapsed = 0; elapsed < 1.6 && Object.keys(Game.enemies).length < 2; elapsed += 0.05) {
        Game.dt = 0.05
        Game.updateEncounterDirector(0.05)
        Game.updateSpawns(0.05)
        for (const enemy of Object.values(Game.enemies)) enemy.update()
    }
    const pair = Object.values(Game.enemies).sort((left, right) => left.index - right.index)
    assert.equal(pair.length, 2)
    assert.ok(pair[0].entryStartX + pair[0].width < 0)
    assert.ok(pair[1].entryStartX > Game.view.width)
    assert.ok(pair.every(enemy => enemy.role === 'pressure' && enemy.pattern === 'sine'))
    assert.ok(pair.every(enemy => enemy.encounterId === 'l2-opening-pincer'))
    assert.ok(pair[0].entryTargetX < pair[1].entryTargetX)
})

test('common descent is visually meaningful over a short gameplay interval and remains gradual', () => {
    const { Game, Enemy } = setup({ readyEnemies: false, width: 900, height: 540 })
    Game.waveStage = 'wave'
    Game.pendingSpawns = []
    const enemy = new Enemy({ x: 120, y: Game.config.progression.enemyTopMargin })
    enemy.entering = false
    enemy.role = 'pressure'
    enemy.pattern = 'patrol'
    enemy.shootInterval = 100000
    Game.resetEnemyMotion(enemy)
    const start = { x: enemy.x, y: enemy.y }
    for (let elapsed = 0; elapsed < 3; elapsed += 0.05) Game.moveEnemy(enemy, 0.05)
    const descent = enemy.y - start.y
    assert.ok(descent >= 12, `expected a visible descent, received ${descent}`)
    assert.ok(descent < 20, 'descent remains slower than a fall')
    assert.notEqual(enemy.x, start.x)
    assert.ok(enemy.maxY - Game.config.progression.enemyTopMargin >= 50,
        'the opening depth leaves enough visible vertical travel')
})

test('a long directed simulation crosses four identities without deadlock or unbounded queues', () => {
    const { Game, app } = setup({ readyEnemies: false, width: 900, height: 540, seed: 2026 })
    Game.nextBossAt = 99
    Game.player.shield = 10000
    const identities = new Set()
    const waves = new Set()
    const roles = new Set()
    const patterns = new Set()
    let maximumQueue = 0
    for (let step = 0; step < 1660; step++) {
        if (step > 0 && step % 28 === 0) {
            const target = Object.values(Game.enemies).find(enemy => !enemy.entering)
            if (target) target.die()
        }
        Game.invincibleMode(1000000)
        Game.player.shield = 10000
        Game.updateWorld(0.05)
        const telemetry = Game.encounterTelemetry()
        if (telemetry.encounter) identities.add(telemetry.encounter)
        if (telemetry.wave) waves.add(telemetry.wave)
        for (const enemy of Object.values(Game.enemies)) {
            roles.add(enemy.role)
            patterns.add(enemy.pattern)
            assert.ok(Number.isFinite(enemy.x) && Number.isFinite(enemy.y))
        }
        maximumQueue = Math.max(maximumQueue, Game.encounter.queue.length)
        assert.ok(Object.keys(Game.enemies).length <= Game.maxEnemies)
        assert.ok(Game.pendingSpawns.length <= Game.maxEnemies)
        assert.ok(Game.encounter.queue.length <= app.config.encounters.maximumQueuedSpawns)
        assert.ok(Object.keys(Game.enemyBullets).length <= app.config.progression.maxEnemyBullets)
        if (Game.encounter.active) {
            assert.ok(telemetry.estimatedThreat <= telemetry.threatBudget + 0.000001)
        }
    }
    assert.ok(Game.difficulty >= 5)
    assert.deepEqual([...identities], [
        'arcade-fundamentals', 'moving-formations', 'hunters', 'prediction-and-dives'
    ])
    assert.ok(waves.size >= 16)
    assert.ok(roles.has('pressure') && roles.has('aggressor') && roles.has('marksman'))
    assert.ok(patterns.has('patrol') && patterns.has('sine')
        && patterns.has('zigzag') && patterns.has('diver'))
    assert.ok(maximumQueue > 0)
    assert.ok(Game.score > 0)
})

test('run seeds are reproducible while different seeds produce visibly different routes', () => {
    const { Game } = setup({ readyEnemies: false, runSeed: 2026 })
    const route = seed => [1, 2, 3, 4].map(level => {
        const plan = Game.rules.encounterPlan(level, seed + level * 101, [], Game.config)
        return plan.encounters.map(item => `${item.id}:${item.variant}`).join('>')
    }).join('|')
    assert.equal(route(77), route(77))
    assert.notEqual(route(77), route(78))
    const routes = new Set(Array.from({ length: 24 }, (_, seed) => route(seed)))
    assert.ok(routes.size >= 16, `expected broad controlled variety, received ${routes.size} routes`)

    const firstNormalSeed = Game.encounter.seed
    Game.init()
    assert.notEqual(Game.encounter.seed, firstNormalSeed, 'a normal restart receives fresh run entropy')
    Game.setEncounterSeed(77)
    Game.beginEncounterLevel(1)
    const explicitRoute = Game.encounter.plan.variant
    Game.stopEncounterDirector()
    Game.setEncounterSeed(77)
    Game.beginEncounterLevel(1)
    assert.equal(Game.encounter.plan.variant, explicitRoute)
})

test('anti-repetition considers three recent signatures and safely falls back for small pools', () => {
    const { Game } = setup({ readyEnemies: false })
    const pool = ['row', 'staggered', 'diagonal-up', 'diagonal-down'].map((formation, index) => ({
        id: `candidate-${index}`,
        groups: [{ role: 'pressure', pattern: 'patrol', count: 1, entry: 'top', formation }]
    }))
    const recent = pool.slice(0, 3).map(Game.rules.encounterSignature)
    const selected = Game.rules.selectEncounterVariant(pool, 9, recent, 1, Game.config)
    assert.equal(Game.rules.encounterSignature(selected), Game.rules.encounterSignature(pool[3]))
    const fallback = Game.rules.selectEncounterVariant(pool.slice(0, 2), 9,
        pool.slice(0, 2).map(Game.rules.encounterSignature), 1, Game.config)
    assert.ok(pool.slice(0, 2).includes(fallback), 'recent history cannot deadlock a small pool')
})

test('controlled variants alter side, orientation and timing without losing level identity', () => {
    const { Game } = setup({ readyEnemies: false })
    const variants = new Set()
    const entries = new Set()
    const timings = new Set()
    for (let seed = 0; seed < 24; seed++) {
        const plan = Game.rules.encounterPlan(2, seed, [], Game.config)
        assert.equal(plan.identity, 'moving-formations')
        const opening = plan.encounters[0]
        const tickets = Game.rules.encounterSpawnTickets(plan, Game.config)
            .filter(ticket => ticket.encounterId === opening.id)
        variants.add(opening.variant)
        entries.add(tickets.map(ticket => ticket.entry).join(','))
        timings.add(tickets.map(ticket => ticket.readyAt.toFixed(2)).join(','))
    }
    assert.ok(variants.size >= 6)
    assert.ok(entries.has('left,right') && entries.has('right,left'))
    assert.ok(timings.size >= 8)
})

test('authored decisions stay fair, arrive early and preserve a 1.5 second final relief', () => {
    const { Game } = setup({ readyEnemies: false })
    for (let level = 1; level <= 4; level++) {
        const definition = Game.rules.ENCOUNTER_LEVEL_BLUEPRINTS[level]
        for (const authoredStage of definition.stages) {
            for (const candidate of authoredStage.pool) {
                assert.ok(Game.rules.encounterThreat(candidate, level, Game.config)
                    <= Game.config.encounters.threatBudgets[level] + 0.000001)
                assert.equal(Game.rules.hasEncounterIncompatibility(candidate, level, Game.config), false)
                if (authoredStage.phase === 'climax') assert.ok(candidate.decisionTags.length >= 2)
            }
        }
        const plan = Game.rules.encounterPlan(level, 300 + level, [], Game.config)
        const breathIndex = plan.encounters.findIndex(item => item.phase === 'breath')
        assert.ok(breathIndex > 0)
        const breathDuration = plan.encounters[breathIndex + 1].at - plan.encounters[breathIndex].at
        assert.ok(breathDuration >= 0.5 && breathDuration <= 1)
        assert.equal(Game.config.difficultyInterval - plan.encounters.at(-1).at,
            Game.config.encounters.finalReliefDuration)
    }
    const blueprints = Game.rules.ENCOUNTER_LEVEL_BLUEPRINTS
    assert.ok(blueprints[2].stages[0].pool.every(candidate => candidate.groups.some(group =>
        group.entry === 'alternating-sides' || group.pattern === 'sine')))
    assert.ok(blueprints[3].stages[0].pool.every(candidate => candidate.groups.some(group =>
        group.role === 'aggressor')))
    assert.ok(blueprints[4].stages[0].pool.every(candidate => candidate.groups.some(group =>
        group.role === 'marksman')))
})

test('telemetry exposes run variety and meaningful wave clears provide restrained feedback', () => {
    const { Game, Enemy } = setup({ readyEnemies: false, runSeed: 3 })
    Game.waveStage = 'wave'
    Game.difficulty = 3
    Game.applyWaveProfile()
    let cues = 0
    let clears = 0
    Game.playEncounterCueSound = () => { cues++ }
    Game.playEncounterClearSound = () => { clears++ }
    Game.beginEncounterLevel(3)
    Game.updateEncounterDirector(0.01)
    assert.equal(cues, 1)
    const selected = Game.encounter.plan.encounters.find(item => item.decisionTags.length >= 2)
    Game.encounter.queue = []
    Game.encounter.currentId = selected.id
    const enemy = new Enemy({ x: 100, y: 80, roleHint: 'pressure', encounterId: selected.id })
    enemy.entering = false
    enemy.die()
    assert.equal(clears, 1)
    assert.ok(Game.encounter.successPulse > 0)
    assert.ok(Game.levelFlash > 0)
    const telemetry = Game.encounterTelemetry()
    assert.equal(telemetry.seed, 3)
    assert.equal(typeof telemetry.variant, 'string')
    assert.ok(Array.isArray(telemetry.recentEncounters))

    Game.player.die({ color: '#FFB347', attackType: 'precision', x: 0, width: 4 })
    assert.equal(Game.damageCue.color, '#FFB347')
    assert.equal(Game.damageCue.attackType, 'precision')
    Game.updateWorld(0.5)
    assert.equal(Game.damageCue, null)
})

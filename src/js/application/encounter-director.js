(function (app) {
    app.createEncounterDirector = function (Game) {
        const settings = Game.config.encounters
        const normalizedSeed = seed => Math.floor(Math.abs(Number(seed) || 0)) >>> 0
        return {
            initializeEncounterDirector: function (explicitSeed) {
                this.encounter.enabled = true
                const clockPart = Math.floor((this.platform.now?.() || 0) * 1000) >>> 0
                this.encounter.seed = explicitSeed === undefined
                    ? normalizedSeed(this.platform.runSeed?.() ?? clockPart)
                    : normalizedSeed(explicitSeed)
                this.encounter.debug = Boolean(settings.debug)
            },

            setEncounterSeed: function (seed) {
                this.encounter.seed = normalizedSeed(seed)
                this.encounter.cycle = 0
                this.encounter.history = []
                this.encounter.completed = []
                return this.encounter.seed
            },

            beginEncounterLevel: function (level = this.difficulty) {
                if (!this.encounter.enabled) return false
                const recent = this.encounter.history
                    .slice(-settings.recentSignatureWindow).map(item => item.signature)
                const planSeed = (this.encounter.seed + this.encounter.cycle * 101) >>> 0
                const plan = this.rules.encounterPlan(level, planSeed, recent, this.config)
                if (!plan) {
                    this.stopEncounterDirector()
                    return false
                }
                this.pendingSpawns = []
                this.encounter.active = true
                this.encounter.level = level
                this.encounter.elapsed = 0
                this.encounter.plan = plan
                this.encounter.queue = this.rules.encounterSpawnTickets(plan, this.config)
                    .slice(0, settings.maximumQueuedSpawns)
                this.encounter.currentId = null
                this.encounter.currentVariant = null
                this.encounter.currentPhase = 'anticipation'
                this.encounter.identity = plan.identity
                this.encounter.threatBudget = plan.threatBudget
                this.encounter.estimatedThreat = 0
                this.encounter.defeated = 0
                this.encounter.lastPeakAt = null
                this.encounter.cueRemaining = 0
                this.encounter.successPulse = 0
                this.encounter.completed = []
                this.encounter.cycle++
                this.refreshEnemyCount()
                return true
            },

            stopEncounterDirector: function () {
                this.encounter.active = false
                this.encounter.queue = []
                this.encounter.plan = null
                this.encounter.currentId = null
                this.encounter.currentVariant = null
                this.encounter.currentPhase = null
                this.encounter.identity = null
                this.encounter.threatBudget = 0
                this.encounter.estimatedThreat = 0
                this.encounter.cueRemaining = 0
                this.encounter.successPulse = 0
            },

            updateEncounterDirector: function (dt) {
                const state = this.encounter
                if (!state.active || this.paused || this.isGameOver
                    || this.waveStage !== this.rules.WAVE_STAGES.WAVE || this.bossActive) return
                const elapsed = Math.max(0, dt)
                state.elapsed += elapsed
                state.cueRemaining = Math.max(0, state.cueRemaining - elapsed)
                state.successPulse = Math.max(0, state.successPulse - elapsed)
                const activeEncounter = state.plan.encounters
                    .filter(item => item.at <= state.elapsed).at(-1)
                if (activeEncounter && activeEncounter.id !== state.currentId) {
                    state.currentId = activeEncounter.id
                    state.currentVariant = activeEncounter.variant
                    state.currentPhase = activeEncounter.phase
                    state.history.push({
                        level: state.level,
                        id: activeEncounter.id,
                        variant: activeEncounter.variant,
                        phase: activeEncounter.phase,
                        signature: activeEncounter.signature,
                        at: this.progressionTime
                    })
                    if (state.history.length > settings.historyLimit) state.history.shift()
                    if (activeEncounter.phase === 'climax') state.lastPeakAt = this.progressionTime
                    if (activeEncounter.cue) {
                        state.cueRemaining = settings.cueDuration
                        this.playEncounterCueSound?.(activeEncounter.phase)
                    }
                    if (activeEncounter.phase === 'relief') state.queue = []
                }
                state.estimatedThreat = this.currentEncounterThreat()
            },

            currentEncounterThreat: function () {
                return Object.values(this.enemies).filter(enemy => !enemy.dead)
                    .reduce((total, enemy) => total + this.rules.encounterThreat({ groups: [{
                        role: enemy.role, pattern: enemy.pattern, count: 1
                    }] }, enemy.profile?.level || this.difficulty, this.config), 0)
            },

            nextEncounterSpawn: function () {
                const state = this.encounter
                const ticket = state.active ? state.queue[0] : null
                if (!ticket || ticket.readyAt > state.elapsed) return null
                if (Object.keys(this.enemies).length >= this.maxEnemies) return null
                const projectedThreat = this.currentEncounterThreat() + ticket.threat
                if (projectedThreat > state.threatBudget + 0.000001) return null
                const activeGroups = Object.values(this.enemies).filter(enemy => !enemy.dead)
                    .map(enemy => ({ role: enemy.role, pattern: enemy.pattern, count: 1 }))
                if (this.rules.hasEncounterIncompatibility(
                    { groups: [...activeGroups, { role: ticket.role, pattern: ticket.pattern, count: 1 }] },
                    state.level, this.config)) return null
                return ticket
            },

            consumeEncounterSpawn: function (ticket) {
                if (this.encounter.queue[0] === ticket) this.encounter.queue.shift()
                this.encounter.estimatedThreat = this.currentEncounterThreat() + ticket.threat
            },

            onEncounterEnemyDefeated: function (enemy) {
                const state = this.encounter
                if (!state.active) return false
                state.defeated++
                state.estimatedThreat = this.currentEncounterThreat()
                const cleared = state.plan?.encounters.find(item => item.id === enemy?.encounterId)
                const key = cleared ? `${cleared.id}:${cleared.variant}` : null
                const remains = key && (Object.values(this.enemies)
                    .some(active => !active.dead && active.encounterId === cleared.id)
                    || state.queue.some(ticket => ticket.encounterId === cleared.id))
                if (cleared && !remains && !state.completed.includes(key)) {
                    state.completed.push(key)
                    const meaningful = cleared.phase === 'climax' || cleared.decisionTags.length >= 2
                    if (meaningful) {
                        state.successPulse = settings.successPulseDuration
                        this.levelFlash = Math.max(this.levelFlash, 0.08)
                        this.playEncounterClearSound?.()
                    }
                }
                return true
            },

            setEncounterDebug: function (enabled) {
                this.encounter.debug = Boolean(enabled)
                return this.encounter.debug
            },

            encounterTelemetry: function () {
                const enemies = Object.values(this.enemies).filter(enemy => !enemy.dead)
                const archetypes = enemies.reduce((totals, enemy) => {
                    totals[enemy.role] = (totals[enemy.role] || 0) + 1
                    return totals
                }, {})
                return {
                    level: this.difficulty,
                    encounter: this.encounter.identity,
                    wave: this.encounter.currentId,
                    variant: this.encounter.currentVariant,
                    seed: this.encounter.seed,
                    phase: this.encounter.currentPhase,
                    recentEncounters: this.encounter.history.slice(-settings.recentSignatureWindow)
                        .map(item => `${item.id}/${item.variant}`),
                    activeEnemies: enemies.length,
                    estimatedThreat: this.currentEncounterThreat(),
                    threatBudget: this.encounter.threatBudget,
                    pendingSpawns: this.pendingSpawns.length + this.encounter.queue.length,
                    timeSinceLastPeak: this.encounter.lastPeakAt === null
                        ? null : Math.max(0, this.progressionTime - this.encounter.lastPeakAt),
                    archetypes
                }
            }
        }
    }
}(globalThis.ShootingGame))

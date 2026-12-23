(function (app) {
    app.createSpawning = function (Game) {
        const config = Game.config.progression
        const formation = Game.rules.formation
        const stages = Game.rules.WAVE_STAGES
        const initialFormationTarget = (index, size, bounds, total) => {
            const width = bounds.right - bounds.left
            const maximumColumns = Math.max(1,
                Math.floor((width + config.enemySeparation) / (size.width + config.enemySeparation)))
            const columns = Math.max(1, Math.min(total, maximumColumns))
            const slot = index % Math.max(1, total)
            const column = slot % columns
            const row = Math.floor(slot / columns)
            const gutter = Math.max(0, (width - columns * size.width) / (columns + 1))
            const jitter = (slot % 3) * config.initialFormationJitter / 2
            return {
                x: bounds.left + gutter + column * (size.width + gutter),
                y: Math.min(bounds.bottom - size.height,
                    bounds.top + row * (size.height + config.enemySeparation) + jitter)
            }
        }
        const choreographedTarget = (ticket, size, bounds, lateralTravel) => {
            const count = Math.max(1, ticket.count || 1)
            const slot = Math.max(0, ticket.slot || 0)
            const availableWidth = Math.max(0, bounds.right - bounds.left - size.width)
            const availableHeight = Math.max(0, bounds.bottom - bounds.top - size.height)
            const ratio = (slot + 1) / (count + 1)
            let x = bounds.left + availableWidth * ratio
            let y = bounds.top
            if (ticket.formation === 'center') x = bounds.left + availableWidth / 2
            if (ticket.formation === 'flank') {
                x = ticket.entry === 'right'
                    ? bounds.right - size.width - lateralTravel
                    : bounds.left + lateralTravel
            }
            if (ticket.formation === 'pinch') {
                x = ticket.entry === 'right'
                    ? bounds.right - size.width - lateralTravel
                    : bounds.left + lateralTravel
                y += Math.min(availableHeight, slot * 14)
            }
            if (ticket.formation === 'diagonal-down') {
                y += Math.min(availableHeight, slot * Math.min(24, availableHeight / Math.max(1, count - 1)))
            }
            if (ticket.formation === 'diagonal-up') {
                y += Math.min(availableHeight,
                    (count - slot - 1) * Math.min(24, availableHeight / Math.max(1, count - 1)))
            }
            if (ticket.formation === 'staggered') y += Math.min(availableHeight, (slot % 2) * 24)
            if (ticket.formation === 'wave-row') y += Math.min(availableHeight, (slot % 2) * 14)
            return {
                x: Math.max(bounds.left, Math.min(bounds.right - size.width, x)),
                y: Math.max(bounds.top, Math.min(bounds.bottom - size.height, y))
            }
        }
        const entryPath = (landing, size, occupied, allowedKinds, lateralSide, routeSway, fallback = false) => {
            const margin = config.enemySeparation
            const sway = Math.max(0, Number(routeSway) || 0)
            const lateralEntryActive = occupied.some(other => other.entering && other.entryKind === 'side')
            const routes = [
                {
                    kind: 'top', start: { x: landing.x, y: -size.height - margin }, seed: 0, sway,
                    path: {
                        x: landing.x, y: -size.height - margin,
                        width: size.width + sway,
                        height: landing.y + size.height * 2 + margin
                    }
                },
                {
                    kind: 'top', start: { x: landing.x, y: -size.height - margin }, seed: 1, sway,
                    path: {
                        x: landing.x - sway, y: -size.height - margin,
                        width: size.width + sway,
                        height: landing.y + size.height * 2 + margin
                    }
                },
                {
                    kind: 'top', start: { x: landing.x, y: -size.height - margin }, seed: 0, sway: 0,
                    path: {
                        x: landing.x, y: -size.height - margin,
                        width: size.width,
                        height: landing.y + size.height * 2 + margin
                    }
                },
                {
                    kind: 'side', side: 'left', start: { x: -size.width - margin, y: landing.y }, seed: 0, sway,
                    path: {
                        x: -size.width - margin, y: landing.y,
                        width: landing.x + size.width * 2 + margin + sway,
                        height: size.height
                    }
                },
                {
                    kind: 'side', side: 'right', start: { x: Game.view.width + margin, y: landing.y }, seed: 1, sway,
                    path: {
                        x: landing.x - sway,
                        y: landing.y,
                        width: Game.view.width - landing.x + size.width + margin + sway,
                        height: size.height
                    }
                }
            ]
            const availableRoutes = routes.filter(route => allowedKinds.includes(route.kind)
                && (route.kind !== 'side' || !lateralSide || route.side === lateralSide))
            return fallback
                ? formation.findFallbackEntryRoute(availableRoutes, occupied, margin, lateralEntryActive)
                : formation.findEntryRoute(availableRoutes, occupied, margin, lateralEntryActive)
        }
        return {
            enemyBounds: function (aggressive = false, level = this.difficulty) {
                const top = config.enemyTopMargin
                const height = Game.config.enemySize.height
                const playerY = this.player ? this.player.y : this.view.height - 70
                const depth = aggressive ? Math.min(config.maximumIncursionDepth,
                    config.incursionEnemyDepth + Math.max(0, level - 2) * config.incursionDepthPerLevel)
                    : level === 1 ? config.initialEnemyDepth : config.normalEnemyDepth
                // Bound the whole ship, not just its origin. Crowding must not
                // push the introductory formation into the middle of the screen.
                const bottomY = Math.max(top, Math.min(playerY - config.enemyPlayerClearance,
                    this.view.height * depth - height))
                return { left: 0, right: this.view.width, top, bottom: bottomY + height }
            },

            enemyLandingReservations: function () {
                return Object.values(this.enemies).filter(enemy => !enemy.dead).map(enemy => {
                    if (!enemy.entering || !Number.isFinite(enemy.entryTargetX) || !Number.isFinite(enemy.entryY)) return enemy
                    return { x: enemy.entryTargetX, y: enemy.entryY, width: enemy.width, height: enemy.height }
                })
            },

            refreshEnemyCount: function () {
                this.enemiesAlive = Object.keys(this.enemies).length + this.pendingSpawns.length
            },

            scheduleEnemy: function (delay) {
                this.refreshEnemyCount()
                if (![stages.INTRO, stages.WAVE].includes(this.waveStage) || this.isGameOver || this.enemiesAlive >= this.maxEnemies) return false
                this.pendingSpawns.push(delay / 1000)
                this.refreshEnemyCount()
                return true
            },

            fillEnemySlots: function (delay = 0.5) {
                this.refreshEnemyCount()
                const slots = this.maxEnemies - this.enemiesAlive
                for (let i = 0; i < slots; i++) this.scheduleEnemy((delay + i * config.spawnSpacing) * 1000)
            },

            updateSpawns: function (dt) {
                if (this.paused || this.isGameOver) return
                if (this.bossActive) {
                    this.pendingSpawns = []
                    this.refreshEnemyCount()
                    return
                }
                this.spawnCooldown = Math.max(0, this.spawnCooldown - dt)
                this.pendingSpawns = this.pendingSpawns.map(delay => delay - dt)
                if (this.waveStage !== stages.WAVE || this.spawnCooldown > 0) return
                if (this.encounter?.active) {
                    const ticket = this.nextEncounterSpawn()
                    if (!ticket) return
                    const overdue = Math.max(0, this.encounter.elapsed - ticket.readyAt)
                    if (this.trySpawnEnemy(ticket, overdue)) this.consumeEncounterSpawn(ticket)
                    return
                }
                const index = this.pendingSpawns.findIndex(delay => delay <= 0)
                if (index < 0) return
                if (this.trySpawnEnemy(null, Math.max(0, -this.pendingSpawns[index]))) {
                    this.pendingSpawns.splice(index, 1)
                    this.refreshEnemyCount()
                }
            },

            trySpawnEnemy: function (ticket = null, overdue = 0) {
                const size = Game.config.enemySize
                const preferredRole = ticket?.role || this.rules.variedEnemyRolePreference(
                    this.waveProfile, this.enemyIndex, this.bossCount)
                const activeRoles = Object.values(this.enemies)
                    .filter(enemy => !enemy.dead)
                    .map(enemy => enemy.role)
                const entryRole = this.rules.canAssignEnemyRole(preferredRole, activeRoles,
                    this.maxEnemies, config.maxSpecialistsPerRole, config.minimumCommonEnemies)
                    ? preferredRole : 'pressure'
                if (ticket && entryRole !== ticket.role) return false
                const directedSide = ticket && ['left', 'right'].includes(ticket.entry) ? ticket.entry : null
                const allowedEntryKinds = directedSide
                    ? ['side']
                    : ticket?.entry === 'top' ? ['top']
                        : this.rules.enemyEntryKindsForRole(this.waveProfile, entryRole)
                const lateralSide = directedSide
                    || (entryRole === 'aggressor' ? this.nextLateralEntrySide : null)
                const signature = this.rules.enemyArchetypeSignature(entryRole)
                const routeSway = Game.config.motion.entrySway * signature.entrySwayScale
                // Preserve the proven formation geometry even when the visible
                // archetype order is shuffled. Role variety must never consume
                // or deadlock a landing slot.
                const placementRole = ticket?.role
                    || this.rules.enemyRolePreference(this.waveProfile, this.enemyIndex)
                const pattern = ticket?.pattern
                    || this.waveProfile.patterns[this.enemyIndex % this.waveProfile.patterns.length]
                const bounds = this.enemyBounds(['aggressor', 'marksman'].includes(placementRole) || pattern === 'diver', this.waveProfile.level)
                const initialFormation = this.waveProfile.level === 1
                    && entryRole === 'pressure' && pattern === 'patrol'
                const placementBounds = initialFormation ? {
                    ...bounds,
                    bottom: Math.min(bounds.bottom,
                        bounds.top + size.height + config.initialFormationBandHeight)
                } : bounds
                const lateralTravel = Math.min((bounds.right - bounds.left - size.width) / 2,
                    Math.max(size.width + config.enemySeparation,
                        this.view.width * Game.config.motion.lateralEntryDepthRatio))
                const sideLandingX = lateralSide === 'left'
                    ? bounds.left + lateralTravel
                    : bounds.right - size.width - lateralTravel
                const preferred = ticket
                    ? choreographedTarget(ticket, size, placementBounds, lateralTravel)
                    : initialFormation
                    ? initialFormationTarget(this.enemyIndex, size, placementBounds, this.maxEnemies)
                    : {
                        x: entryRole === 'aggressor'
                            ? sideLandingX
                            : this.random(0, Math.max(1, this.view.width - size.width)),
                        y: this.random(bounds.top, Math.max(bounds.top + 1, bounds.bottom - size.height + 1))
                    }
                const occupied = Object.values(this.enemies).filter(enemy => !enemy.dead)
                const reservations = this.enemyLandingReservations()
                let route = null
                let landing = formation.findPosition(size, placementBounds, reservations, preferred,
                    config.enemySeparation, candidate => {
                        route = entryPath(candidate, size, occupied, allowedEntryKinds, lateralSide, routeSway)
                        return route !== null
                    })
                let fallback = false
                if (!landing && overdue >= config.spawnFallbackDelay) {
                    // Separation is a spawn preference, never a progress gate.
                    // After a short retry window, pick the least crowded slot
                    // and route so a reserved reinforcement cannot wait forever.
                    fallback = true
                    landing = formation.findFallbackPosition(size, placementBounds, reservations,
                        preferred, config.enemySeparation)
                    if (landing) {
                        route = entryPath(landing, size, occupied, allowedEntryKinds,
                            lateralSide, routeSway, true)
                    }
                }
                if (!landing) return false
                route = route || entryPath(landing, size, occupied, allowedEntryKinds,
                    lateralSide, routeSway, fallback)
                if (!route) return false
                const entrance = { x: route.start.x, y: route.start.y, width: size.width, height: size.height }
                const entranceOccupied = Object.values(this.enemies).some(enemy => enemy.entering && !enemy.dead
                    && formation.overlaps(entrance, enemy, config.enemySeparation))
                // Vertically separated landing slots may share a column, but
                // their ships prefer to enter that column one after another.
                // The fallback is deliberately non-blocking; entry motion will
                // complete even if two visual paths cross.
                if (entranceOccupied && !fallback) return false
                new this.entities.Enemy({
                    x: route.start.x,
                    y: route.start.y,
                    targetX: landing.x,
                    targetY: landing.y,
                    entryMotionSeed: route.seed,
                    entrySway: route.sway,
                    entryKind: route.kind,
                    entryPathBounds: route.path,
                    roleHint: entryRole,
                    patternHint: pattern,
                    movingLeft: ticket?.movingLeft,
                    encounterId: ticket?.encounterId || null
                })
                if (route.kind === 'side' && !directedSide) {
                    this.nextLateralEntrySide = route.side === 'left' ? 'right' : 'left'
                }
                this.spawnCooldown = config.spawnSpacing
                this.refreshEnemyCount()
                return true
            },

            separateEnemiesAfterResize: function () {
                const placed = []
                for (const enemy of Object.values(this.enemies)) {
                    let position = null
                    if (!enemy.entering) {
                        position = formation.findPosition(enemy,
                            this.enemyBounds(enemy.pattern === 'diver' || enemy.isAggressor || enemy.isMarksman,
                                enemy.profile.level), placed, enemy, config.enemySeparation)
                    }
                    if (!position) {
                        enemy.entering = true
                        let y = -enemy.height - config.enemySeparation
                        do {
                            position = formation.findPosition(enemy,
                                { left: 0, right: this.view.width, top: y, bottom: y + enemy.height },
                                placed, { x: enemy.x, y }, config.enemySeparation)
                            y -= enemy.height + config.enemySeparation
                        } while (!position)
                    }
                    const displaced = enemy.x !== position.x || enemy.y !== position.y
                    enemy.x = position.x
                    enemy.y = position.y
                    if (enemy.entering) {
                        enemy.entryPathBounds = null
                        enemy.entrySway = 0
                        enemy.entryKind = 'top'
                    }
                    if (enemy.pendingAttack && displaced) {
                        this.releaseFan(enemy)
                        enemy.pendingAttack = null
                        enemy.shootTimer = 0
                        enemy.setAIState(this.rules.ENEMY_AI_STATES.RECOVERY)
                        this.enemyAttackCooldown = config.enemyAttackGap
                    }
                    placed.push(enemy)
                    this.resetEnemyMotion(enemy)
                }
            }
        }
    }
}(globalThis.ShootingGame))

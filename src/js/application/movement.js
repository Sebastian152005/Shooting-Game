(function (app) {
    app.createMovement = function (Game) {
        const config = Game.config.motion
        const sample = (enemy, time) => Game.rules.enemyMotion(enemy.pattern, time, enemy.index, enemy.minY, enemy.maxY, config)
        const descendsWhilePatrolling = enemy => enemy.role === 'pressure' && enemy.pattern === 'patrol'
        const patrolDescentSpeed = enemy => Math.min(config.patrolDescentMaxSpeed,
            config.patrolDescentBaseSpeed
            + Math.max(0, (enemy.profile?.level || 1) - 1) * config.patrolDescentSpeedPerLevel)
        return {
            resetEnemyMotion: function (enemy) {
                enemy.motionTime = 0
                enemy.diveX = null
                enemy.patrolDescentY = null
                const start = sample(enemy, 0)
                enemy.entryY = start.y
                enemy.homeY = start.home === undefined ? start.y : start.home
                enemy.motionOriginY = enemy.entering ? start.y : Math.max(enemy.minY, Math.min(enemy.maxY, enemy.y))
                if (enemy.entering) {
                    enemy.entryDuration = Game.rules.enemyEntryDuration(
                        enemy.entryKind, enemy.index, config.entryDuration,
                        config.lateralFastEntryMultiplier, config.lateralSmoothEntryMultiplier)
                        * (enemy.archetype?.entryDurationScale || 1)
                    enemy.entryElapsed = 0
                    enemy.entryStartX = enemy.x
                    enemy.entryStartY = enemy.y
                    enemy.entryTargetX = enemy.x
                    if (!enemy.entryPathBounds) {
                        enemy.entryPathBounds = {
                            x: enemy.x,
                            y: Math.min(enemy.y, enemy.entryY),
                            width: enemy.width,
                            height: Math.abs(enemy.entryY - enemy.y) + enemy.height
                        }
                    }
                }
            },

            moveEnemy: function (enemy, dt) {
                if (enemy.intent) enemy.movingLeft = enemy.intent.movingLeft
                const previousSample = sample(enemy, enemy.motionTime)
                const nextTime = enemy.motionTime + dt
                const nextSample = sample(enemy, nextTime)
                if (enemy.pattern === 'diver') {
                    if (!previousSample.diving && nextSample.diving) enemy.diveX = enemy.x
                    if (previousSample.diving && !nextSample.diving) enemy.diveX = null
                }
                const direction = enemy.movingLeft ? -1 : 1
                let x = enemy.x
                if (!(enemy.pattern === 'diver' && nextSample.diving)) {
                    const lateralScale = enemy.pattern === 'zigzag' ? 1.08
                        : enemy.pattern === 'sine' ? 0.88
                            : 1
                    const tacticalScale = Math.max(1, enemy.intent?.movementMultiplier || 1)
                    const archetypeScale = enemy.archetype?.movementScale || 1
                    x += direction * enemy.speed * lateralScale * tacticalScale
                        * archetypeScale * dt * 60
                    if (x < 0 || x > this.view.width - enemy.width) {
                        enemy.movingLeft = !enemy.movingLeft
                        x = Math.max(0, Math.min(this.view.width - enemy.width, x))
                    }
                } else if (Number.isFinite(enemy.diveX)) {
                    x = enemy.diveX
                }
                const blend = Math.min(1, nextTime / config.transitionTime)
                const baseY = enemy.motionOriginY * (1 - blend) + nextSample.y * blend
                enemy.x = x
                if (descendsWhilePatrolling(enemy)) {
                    if (!Number.isFinite(enemy.patrolDescentY)) {
                        enemy.patrolDescentY = Math.max(enemy.minY, Math.min(enemy.maxY, enemy.y))
                    }
                    enemy.patrolDescentY = Math.min(enemy.maxY,
                        enemy.patrolDescentY + patrolDescentSpeed(enemy) * dt)
                    enemy.y = enemy.patrolDescentY
                } else {
                    enemy.patrolDescentY = null
                    enemy.y = Math.max(enemy.minY, Math.min(enemy.maxY, baseY))
                }
                enemy.motionTime = nextTime
            }
        }
    }
}(globalThis.ShootingGame))

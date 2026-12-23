(function (app) {
    app.createHud = function (Game) {
        return {
            drawPause: function () {
                const dialog = document.getElementById('pauseMenu')
                if (!dialog.open) dialog.showModal()
            },

            hidePause: function () {
                const sound = document.getElementById('audioSettings')
                if (sound) sound.open = false
                const dialog = document.getElementById('pauseMenu')
                if (dialog.open) dialog.close()
            },

            drawGameOver: function (isNewRecord) {
                const ctx = this.ctx
                const W   = this.view.width
                const H   = this.view.height
                const cx  = W / 2
                const cy  = H / 2

                // dark overlay
                ctx.fillStyle = 'rgba(0,0,0,0.75)'
                ctx.fillRect(0, 0, W, H)

                // vignette — dark space feel
                const vig = ctx.createRadialGradient(cx, cy, H * 0.1, cx, cy, H * 0.85)
                vig.addColorStop(0, 'rgba(0,10,20,0)')
                vig.addColorStop(1, 'rgba(0,0,0,0.62)')
                ctx.fillStyle = vig
                ctx.fillRect(0, 0, W, H)

                // panel — misma estética que el HUD
                const pw = Math.min(400, W - 60)
                const ph = 278
                const px = cx - pw / 2
                const py = cy - ph / 2 - 10

                this._roundRect(px, py, pw, ph, 14)
                ctx.fillStyle   = 'rgba(0,0,0,0.82)'
                ctx.fill()
                ctx.strokeStyle = isNewRecord ? 'rgba(255,215,0,0.45)' : 'rgba(0,225,255,0.35)'
                ctx.lineWidth   = 1.5
                ctx.stroke()

                // top accent line — cian como el panel PUNTAJE
                ctx.save()
                ctx.strokeStyle = isNewRecord ? '#FFD700' : 'rgba(0,225,255,0.85)'
                ctx.lineWidth   = 2
                ctx.shadowColor = ctx.strokeStyle
                ctx.shadowBlur  = 10
                ctx.beginPath()
                ctx.moveTo(px + 22, py + 1)
                ctx.lineTo(px + pw - 22, py + 1)
                ctx.stroke()
                ctx.restore()

                // "GAME OVER" title — blanco con glow cian
                ctx.save()
                ctx.textAlign   = 'center'
                ctx.font        = 'bold 58px Lato, sans-serif'
                ctx.fillStyle   = '#ffffff'
                ctx.shadowColor = 'rgba(0,225,255,0.75)'
                ctx.shadowBlur  = 32
                ctx.fillText('GAME OVER', cx, py + 73)
                ctx.restore()

                // divider — cian tenue
                ctx.save()
                ctx.strokeStyle = 'rgba(0,225,255,0.12)'
                ctx.lineWidth   = 1
                ctx.beginPath(); ctx.moveTo(px + 28, py + 92); ctx.lineTo(px + pw - 28, py + 92); ctx.stroke()
                ctx.restore()

                // score label — mismo estilo que etiqueta HUD
                ctx.save()
                ctx.textAlign = 'center'
                ctx.font      = 'bold 8px Lato, sans-serif'
                ctx.fillStyle = 'rgba(0,225,255,0.55)'
                ctx.fillText('S C O R E', cx, py + 117)
                ctx.restore()

                // score value — igual al HUD
                ctx.save()
                ctx.textAlign   = 'center'
                ctx.font        = 'bold 46px Lato, sans-serif'
                ctx.fillStyle   = '#ffffff'
                ctx.shadowColor = 'rgba(0,225,255,0.45)'
                ctx.shadowBlur  = 10
                ctx.fillText(this.score.toLocaleString(), cx, py + 163)
                ctx.restore()

                // record — igual al panel MEJOR PUNTAJE
                ctx.save()
                ctx.textAlign = 'center'
                if (isNewRecord) {
                    ctx.font        = 'bold 20px Lato, sans-serif'
                    ctx.fillStyle   = '#FFD700'
                    ctx.shadowColor = '#FFD700'
                    ctx.shadowBlur  = 22
                    ctx.fillText('★   ¡NUEVO RÉCORD!   ★', cx, py + 199)
                } else {
                    ctx.font        = 'bold 12px Lato, sans-serif'
                    ctx.fillStyle   = 'rgba(255,215,0,0.55)'
                    ctx.fillText('RÉCORD  ' + this.highScore.toLocaleString(), cx, py + 199)
                }
                ctx.restore()

                // divider
                ctx.save()
                ctx.strokeStyle = 'rgba(0,225,255,0.12)'
                ctx.lineWidth   = 1
                ctx.beginPath(); ctx.moveTo(px + 28, py + 217); ctx.lineTo(px + pw - 28, py + 217); ctx.stroke()
                ctx.restore()

                // botón de reinicio — cian igual al HUD
                const bw = pw - 64
                const bh = 38
                const bx = cx - bw / 2
                const by = py + ph - 52
                this._roundRect(bx, by, bw, bh, 8)
                ctx.fillStyle   = 'rgba(0,225,255,0.07)'
                ctx.fill()
                ctx.strokeStyle = 'rgba(0,225,255,0.35)'
                ctx.lineWidth   = 1
                ctx.stroke()
                ctx.save()
                ctx.textAlign    = 'center'
                ctx.textBaseline = 'middle'
                ctx.font         = 'bold 12px Lato, sans-serif'
                ctx.fillStyle    = 'rgba(255,255,255,0.75)'
                ctx.fillText('CLIC O ENTER PARA VOLVER A JUGAR', cx, by + bh / 2)
                ctx.restore()
            },

            _roundRect: function (x, y, w, h, r) {
                r = Math.min(r, w / 2, h / 2)
                const ctx = this.ctx
                ctx.beginPath()
                ctx.moveTo(x + r, y)
                ctx.lineTo(x + w - r, y)
                ctx.quadraticCurveTo(x + w, y,     x + w, y + r)
                ctx.lineTo(x + w, y + h - r)
                ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
                ctx.lineTo(x + r, y + h)
                ctx.quadraticCurveTo(x, y + h,     x, y + h - r)
                ctx.lineTo(x, y + r)
                ctx.quadraticCurveTo(x, y,         x + r, y)
                ctx.closePath()
            },

            hudPanel: function (x, y, w, h, borderColor) {
                const ctx = this.ctx
                ctx.save()
                this._roundRect(x, y, w, h, 8)
                ctx.fillStyle   = 'rgba(0,0,0,0.62)'
                ctx.fill()
                ctx.strokeStyle = borderColor || 'rgba(255,255,255,0.15)'
                ctx.lineWidth   = 1
                ctx.stroke()
                ctx.restore()
            },

            hudRoundRect: function (x, y, w, h, r, fillStyle) {
                if (w <= 0) return
                const ctx = this.ctx
                ctx.save()
                this._roundRect(x, y, w, h, r)
                ctx.fillStyle = fillStyle
                ctx.fill()
                ctx.restore()
            },

            drawPulseChargeBar: function (x, y, width, height, chargeRatio) {
                const ctx = this.ctx
                const ratio = Math.max(0, Math.min(1, chargeRatio))
                const ready = ratio >= 1
                const radius = height / 2
                const pulse = ready ? 0.72 + Math.sin(this.elapsedTime * 5) * 0.18 : 0.45

                ctx.save()
                ctx.shadowColor = ready ? '#8AFFFF' : '#00BFD8'
                ctx.shadowBlur = ready ? 12 + pulse * 5 : 5
                this._roundRect(x, y, width, height, radius)
                const track = ctx.createLinearGradient(0, y, 0, y + height)
                track.addColorStop(0, 'rgba(8,31,43,0.96)')
                track.addColorStop(0.5, 'rgba(2,10,18,0.98)')
                track.addColorStop(1, 'rgba(0,33,44,0.9)')
                ctx.fillStyle = track
                ctx.fill()
                ctx.shadowBlur = 0
                ctx.strokeStyle = ready ? `rgba(174,255,255,${pulse})` : 'rgba(60,221,244,0.55)'
                ctx.lineWidth = 1.25
                ctx.stroke()

                const inset = 2.5
                const innerX = x + inset
                const innerY = y + inset
                const innerWidth = width - inset * 2
                const innerHeight = height - inset * 2
                const fillWidth = innerWidth * ratio
                if (fillWidth > 0) {
                    this._roundRect(innerX, innerY, fillWidth, innerHeight, innerHeight / 2)
                    const charge = ctx.createLinearGradient(innerX, 0, innerX + innerWidth, 0)
                    charge.addColorStop(0, '#007EAA')
                    charge.addColorStop(0.48, '#00DFF4')
                    charge.addColorStop(1, '#B9FFFF')
                    ctx.fillStyle = charge
                    ctx.shadowColor = '#00E5FF'
                    ctx.shadowBlur = ready ? 12 : 6
                    ctx.fill()
                    ctx.shadowBlur = 0

                    ctx.save()
                    this._roundRect(innerX, innerY, fillWidth, innerHeight, innerHeight / 2)
                    ctx.clip()
                    const shimmerWidth = 24
                    const cycle = (this.elapsedTime % 1.6) / 1.6
                    const shimmerX = innerX - shimmerWidth + cycle * (innerWidth + shimmerWidth * 2)
                    const shimmer = ctx.createLinearGradient(shimmerX, 0, shimmerX + shimmerWidth, 0)
                    shimmer.addColorStop(0, 'rgba(255,255,255,0)')
                    shimmer.addColorStop(0.5, 'rgba(255,255,255,0.72)')
                    shimmer.addColorStop(1, 'rgba(255,255,255,0)')
                    ctx.fillStyle = shimmer
                    ctx.fillRect(shimmerX, innerY, shimmerWidth, innerHeight)
                    ctx.fillStyle = 'rgba(255,255,255,0.28)'
                    ctx.fillRect(innerX, innerY + 1, fillWidth, 1)
                    ctx.restore()
                }

                ctx.restore()
            },

            drawPowerUpHUD: function (x, y, icon, label, time, maxTime, color) {
                const ctx = this.ctx
                const w   = 138
                const h   = 22
                this.hudPanel(x, y, w, h, 'rgba(255,255,255,0.1)')
                ctx.save()
                ctx.fillStyle = color
                ctx.fillRect(x, y + 4, 3, h - 8)
                ctx.font        = 'bold 11px Lato, sans-serif'
                ctx.fillStyle   = color
                ctx.shadowColor = color
                ctx.shadowBlur  = 6
                ctx.fillText(icon, x + 8, y + 15)
                ctx.shadowBlur  = 0
                ctx.font        = 'bold 7px Lato, sans-serif'
                ctx.fillStyle   = 'rgba(255,255,255,0.6)'
                ctx.fillText(label, x + 24, y + 11)
                const bx = x + 24, by = y + 14, bw = 78, bh = 3
                ctx.fillStyle = 'rgba(255,255,255,0.1)'
                ctx.fillRect(bx, by, bw, bh)
                ctx.fillStyle = color
                ctx.fillRect(bx, by, bw * Math.max(0, Math.min(1, time / maxTime)), bh)
                ctx.textAlign   = 'right'
                ctx.font        = 'bold 9px Lato, sans-serif'
                ctx.fillStyle   = color
                ctx.fillText(time.toFixed(1) + 's', x + w - 4, y + 15)
                ctx.restore()
                return y + h + 3
            },

            drawSafeCorridor: function () {
                const gap = this.safeCorridor
                if (!gap) return
                const ctx = this.ctx
                const x = gap.center - gap.width / 2
                const y = this.player.y - 12
                const height = this.player.height + 12
                ctx.save()
                ctx.fillStyle = 'rgba(0,225,255,0.035)'
                ctx.fillRect(x, y, gap.width, height)
                ctx.strokeStyle = 'rgba(0,225,255,0.5)'
                ctx.lineWidth = 1.5
                for (const side of [x, x + gap.width]) {
                    const direction = side === x ? 1 : -1
                    ctx.beginPath()
                    ctx.moveTo(side + direction * 12, y)
                    ctx.lineTo(side, y)
                    ctx.lineTo(side, y + height)
                    ctx.lineTo(side + direction * 12, y + height)
                    ctx.stroke()
                }
                ctx.restore()
            },

            drawEncounterDebug: function () {
                if (!this.encounter?.debug || !this.encounterTelemetry) return
                const data = this.encounterTelemetry()
                const ctx = this.ctx
                const width = Math.min(390, this.view.width - 24)
                const x = (this.view.width - width) / 2
                this.hudPanel(x, 10, width, 72, 'rgba(97,245,255,0.5)')
                ctx.save()
                ctx.font = 'bold 9px monospace'
                ctx.fillStyle = '#BFFFFF'
                ctx.textAlign = 'center'
                ctx.fillText(`L${data.level}  ${data.encounter || 'legacy'}  ${data.phase || '-'}  SEED ${data.seed}`,
                    this.view.width / 2, 25)
                ctx.font = '8px monospace'
                ctx.fillStyle = 'rgba(255,255,255,0.82)'
                ctx.fillText(`${data.wave || '-'}  ${data.variant || '-'}`.slice(0, 62),
                    this.view.width / 2, 39)
                ctx.fillText(`ACTIVE ${data.activeEnemies}  THREAT ${data.estimatedThreat.toFixed(1)}/${data.threatBudget.toFixed(1)}  PENDING ${data.pendingSpawns}  PEAK ${data.timeSinceLastPeak === null ? '-' : data.timeSinceLastPeak.toFixed(1) + 's'}`,
                    this.view.width / 2, 53)
                ctx.fillText(Object.entries(data.archetypes).map(([role, count]) => `${role}:${count}`).join('  ') || 'field clear',
                    this.view.width / 2, 66)
                ctx.fillStyle = 'rgba(191,255,255,0.58)'
                ctx.fillText(`RECENT ${data.recentEncounters.join(' | ') || '-'}`.slice(0, 70),
                    this.view.width / 2, 77)
                ctx.restore()
            },

            updateScore: function () {
                if (this.isGameOver) return
                this.drawSafeCorridor()
                this.drawDefensivePulse?.()
                const ctx = this.ctx
                const W   = this.view.width
                const H   = this.view.height

                // ── Panel PUNTAJE (left: 10,10 → 158,68) ─────────────────
                this.hudPanel(10, 10, 148, 58, 'rgba(0,225,255,0.35)')
                ctx.save()
                ctx.font      = 'bold 8px Lato, sans-serif'
                ctx.fillStyle = 'rgba(0,225,255,0.55)'
                ctx.fillText('SCORE', 18, 22)
                ctx.font        = 'bold 20px Lato, sans-serif'
                ctx.fillStyle   = '#ffffff'
                ctx.shadowColor = 'rgba(0,225,255,0.5)'
                ctx.shadowBlur  = 8
                ctx.fillText(this.score.toLocaleString(), 18, 42)
                ctx.restore()

                // lives as small ship icons below score
                const lives = this.maxLives - this.life
                for (let i = 0; i < this.maxLives; i++) {
                    ctx.save()
                    ctx.globalAlpha = i < lives ? 1 : 0.18
                    if (i < lives) { ctx.shadowColor = '#00E1FF'; ctx.shadowBlur = 8 }
                    Game.assets.draw(ctx, Game.assets.get(this.player.sprite), 18 + i * 22, 46, 16, 16)
                    ctx.restore()
                }

                // ── Panel MEJOR (right: W-158,10 → W-10,68) ──────────────
                this.hudPanel(W - 158, 10, 148, 58, 'rgba(255,215,0,0.25)')
                ctx.save()
                ctx.textAlign   = 'right'
                ctx.font        = 'bold 8px Lato, sans-serif'
                ctx.fillStyle   = 'rgba(255,215,0,0.55)'
                ctx.fillText('RÉCORD', W - 18, 24)
                ctx.font        = 'bold 18px Lato, sans-serif'
                ctx.fillStyle   = '#FFD700'
                ctx.shadowColor = 'rgba(255,215,0,0.45)'
                ctx.shadowBlur  = 8
                ctx.fillText(this.highScore.toLocaleString(), W - 18, 48)
                ctx.restore()

                // ── Power-ups (below left panel) ──────────────────────────
                let puY = 74
                const pl = this.player
                if (Game.config.energy && this.rules.clampEnergy) {
                    const energyConfig = Game.config.energy
                    const energy = this.rules.clampEnergy(this.energy, energyConfig.minimum, energyConfig.maximum)
                    const pulseCost = this.rewardEffects?.pulseCost ?? energyConfig.pulseCost
                    const pickupAmount = energyConfig.pickupAmount
                    const energyWidth = 132
                    const chargeRatio = Math.max(0, Math.min(1, energy / pulseCost))
                    const totalCapsules = Math.ceil(pulseCost / pickupAmount)
                    const collectedCapsules = Math.min(totalCapsules, Math.floor(energy / pickupAmount))
                    this.hudPanel(10, puY, 148, 50,
                        chargeRatio >= 1 ? 'rgba(97,245,255,0.72)' : 'rgba(97,245,255,0.24)')
                    ctx.save()
                    ctx.font = 'bold 8px Lato, sans-serif'
                    ctx.fillStyle = '#61F5FF'
                    ctx.fillText('PULSO DEFENSIVO', 18, puY + 13)
                    ctx.font = 'bold 7px Lato, sans-serif'
                    ctx.textAlign = 'right'
                    ctx.fillStyle = chargeRatio >= 1 ? '#FFFFFF' : 'rgba(255,255,255,0.65)'
                    ctx.fillText(Math.round(chargeRatio * 100) + '%', 150, puY + 13)

                    this.drawPulseChargeBar(18, puY + 18, energyWidth, 14, chargeRatio)
                    ctx.font = 'bold 7px Lato, sans-serif'
                    ctx.textAlign = 'left'
                    ctx.fillStyle = chargeRatio >= 1 ? '#BFFFFF' : 'rgba(255,255,255,0.55)'
                    const pulseStatus = chargeRatio >= 1
                        ? '[E] ACTIVAR' : 'RECOGE CAPSULAS  ' + collectedCapsules + '/' + totalCapsules
                    ctx.fillText(pulseStatus, 18, puY + 44)
                    ctx.restore()
                    puY += 53
                }
                if (pl.rapidFire  > 0) puY = this.drawPowerUpHUD(10, puY, '⚡', 'RAPIDFIRE', pl.rapidFire,  6,   '#FF8C00')
                if (pl.tripleShot > 0) puY = this.drawPowerUpHUD(10, puY, '⊕', 'TRIPLE',    pl.tripleShot, 6,   '#9B30FF')
                if (pl.shield     > 0) puY = this.drawPowerUpHUD(10, puY, '◈', 'ESCUDO',    pl.shield,     5,   '#00BFFF')
                if (pl.bombFlash  > 0) puY = this.drawPowerUpHUD(10, puY, '✸', 'BOMBA',     pl.bombFlash,  1,   '#FF2222')

                // ── Combo (right, below panel MEJOR, pop animation) ──────────
                if (this.combo >= 2 && this.comboTimer > 0) {
                    const baseSz  = Math.min(26, 14 + this.combo * 1.2)  // max 26px at combo 10+
                    const color   = this.combo >= 8 ? '#FF4500' : this.combo >= 5 ? '#FF8C00' : '#FFD700'
                    const anchorX = W - 14
                    const anchorY = 82 + baseSz
                    ctx.save()
                    ctx.globalAlpha = Math.min(1, this.comboTimer)
                    ctx.translate(anchorX, anchorY)
                    ctx.scale(this.comboScale, this.comboScale)
                    ctx.textAlign   = 'right'
                    ctx.font        = 'bold ' + baseSz + 'px Lato, sans-serif'
                    ctx.fillStyle   = color
                    ctx.shadowColor = color
                    ctx.shadowBlur  = 20
                    ctx.fillText('x' + this.combo + ' COMBO', 0, 0)
                    ctx.restore()
                }

                // ── Banner de nivel (centrado perfectamente) ──────────────
                if (this.levelUpTimer > 0) {
                    const elapsed = this.bannerDuration - this.levelUpTimer
                    const alpha   = Math.max(0, Math.min(elapsed * 4, 1, this.levelUpTimer * 4))
                    const isBoss  = this.bossActive
                    const recovering = this.waveStage === this.rules.WAVE_STAGES.RECOVERY
                    const accent = isBoss ? '#FF4D25' : recovering ? '#00E1FF' : '#FFD700'
                    const panelY = H / 2 - 44
                    ctx.save()
                    ctx.globalAlpha = alpha
                    const background = ctx.createLinearGradient(0, 0, W, 0)
                    background.addColorStop(0, 'rgba(0,15,26,0.02)')
                    background.addColorStop(0.5, 'rgba(0,15,26,0.14)')
                    background.addColorStop(1, 'rgba(0,15,26,0.02)')
                    ctx.fillStyle = background
                    ctx.fillRect(0, panelY, W, 88)
                    ctx.strokeStyle = isBoss ? 'rgba(255,77,37,0.35)' : 'rgba(0,225,255,0.28)'
                    ctx.lineWidth = 1
                    ctx.beginPath()
                    ctx.moveTo(0, panelY)
                    ctx.lineTo(W, panelY)
                    ctx.moveTo(0, panelY + 88)
                    ctx.lineTo(W, panelY + 88)
                    ctx.stroke()
                    ctx.textAlign    = 'center'
                    ctx.textBaseline = 'middle'
                    ctx.font         = 'bold ' + Math.min(48, (W - 60) / 10) + 'px Lato, sans-serif'
                    ctx.fillStyle    = accent
                    ctx.shadowColor  = accent
                    ctx.shadowBlur   = 26
                    ctx.fillText(this.bannerMessage || (isBoss ? '¡JEFE!' : recovering ? 'ZONA DESPEJADA' : 'NIVEL ' + this.difficulty), W / 2, H / 2)
                    ctx.restore()
                }
                this.drawEncounterDebug()
            },

        }
    }
}(globalThis.ShootingGame))

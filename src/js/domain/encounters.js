(function (app) {
    app.domain = app.domain || {}

    const freezeGroup = data => Object.freeze(Object.fromEntries(
        Object.entries(data).map(([key, value]) => [key, Array.isArray(value) ? Object.freeze([...value]) : value])))
    const encounter = data => Object.freeze({
        ...data,
        decisionTags: Object.freeze([...(data.decisionTags || [])]),
        groups: Object.freeze((data.groups || []).map(freezeGroup))
    })
    const stage = (at, phase, pool) => Object.freeze({
        at, phase, pool: Object.freeze(pool.map(encounter))
    })
    const blueprint = (identity, stages) => Object.freeze({ identity, stages: Object.freeze(stages) })

    const levelBlueprints = Object.freeze({
        1: blueprint('arcade-fundamentals', [
            stage(0, 'introduce', [
                { id: 'l1-opening-row', variant: 'wide-row', decisionTags: ['movement'], groups: [
                    { role: 'pressure', pattern: 'patrol', count: 3,
                        entry: 'top', formation: 'row', spacingRange: [0.24, 0.34], direction: 'seeded' }
                ] },
                { id: 'l1-opening-diagonal', variant: 'shallow-diagonal', decisionTags: ['movement'], groups: [
                    { role: 'pressure', pattern: 'patrol', count: 3,
                        entry: 'top', formation: 'diagonal', spacingRange: [0.27, 0.38], direction: 'seeded' }
                ] }
            ]),
            stage(3.6, 'practice', [
                { id: 'l1-shifted-row', variant: 'staggered-patrol', decisionTags: ['positioning'], groups: [
                    { role: 'pressure', pattern: 'patrol', count: 3,
                        entry: 'top', formation: 'staggered', spacingRange: [0.3, 0.42], direction: 'seeded' }
                ] },
                { id: 'l1-diagonal-entry', variant: 'diagonal-patrol', decisionTags: ['positioning'], groups: [
                    { role: 'pressure', pattern: 'patrol', count: 3,
                        entry: 'top', formation: 'diagonal', spacingRange: [0.29, 0.4], direction: 'seeded' }
                ] }
            ]),
            stage(7.2, 'surprise', [
                { id: 'l1-first-wave', variant: 'paired-wave', cue: true,
                    decisionTags: ['movement'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.34, 0.48], direction: 'seeded' }
                    ] },
                { id: 'l1-wave-with-anchor', variant: 'wave-and-anchor', cue: true,
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center' },
                        { role: 'pressure', pattern: 'sine', count: 1,
                            entry: 'top', formation: 'flank', delayRange: [0.5, 0.72], direction: 'seeded' }
                    ] }
            ]),
            stage(9.8, 'breath', [
                { id: 'l1-mid-breath', variant: 'short-breath', groups: [] }
            ]),
            stage(10.6, 'combine', [
                { id: 'l1-patrol-wave-combo', variant: 'row-then-wave',
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2,
                            entry: 'top', formation: 'row', spacingRange: [0.25, 0.36], direction: 'seeded' },
                        { role: 'pressure', pattern: 'sine', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.62, 0.84] }
                    ] },
                { id: 'l1-wave-patrol-combo', variant: 'wave-then-diagonal',
                    decisionTags: ['movement', 'positioning'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.3, 0.42], direction: 'seeded' },
                        { role: 'pressure', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'diagonal', delayRange: [0.58, 0.78] }
                    ] }
            ]),
            stage(15.4, 'climax', [
                { id: 'l1-color-burst', variant: 'staggered-burst', cue: true,
                    decisionTags: ['movement', 'positioning'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 3,
                            entry: 'top', formation: 'staggered', spacingRange: [0.2, 0.28], direction: 'seeded' },
                        { role: 'pressure', pattern: 'sine', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.5, 0.68] }
                    ] },
                { id: 'l1-crossing-finale', variant: 'double-wave-finale', cue: true,
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2,
                            entry: 'top', formation: 'diagonal', spacingRange: [0.22, 0.3], direction: 'seeded' },
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.28, 0.38], delayRange: [0.42, 0.58] }
                    ] }
            ]),
            stage('relief', 'relief', [
                { id: 'l1-relief', variant: 'final-relief', groups: [] }
            ])
        ]),
        2: blueprint('moving-formations', [
            stage(0, 'introduce', [
                { id: 'l2-opening-pincer', variant: 'lateral-pincer', decisionTags: ['positioning'], groups: [
                    { role: 'pressure', pattern: 'sine', count: 2, entry: 'alternating-sides',
                        firstSide: 'seeded', formation: 'pinch', spacingRange: [0.36, 0.54], direction: 'seeded' }
                ] },
                { id: 'l2-opening-cascade', variant: 'side-cascade', decisionTags: ['positioning'], groups: [
                    { role: 'pressure', pattern: 'patrol', count: 3, entry: 'alternating-sides',
                        firstSide: 'seeded', formation: 'staggered', spacingRange: [0.4, 0.54], direction: 'seeded' }
                ] },
                { id: 'l2-opening-diagonal', variant: 'moving-diagonal', decisionTags: ['movement'], groups: [
                    { role: 'pressure', pattern: 'sine', count: 3,
                        entry: 'top', formation: 'diagonal', spacingRange: [0.27, 0.38], direction: 'seeded' }
                ] }
            ]),
            stage(3.4, 'practice', [
                { id: 'l2-moving-diagonal', variant: 'diagonal-wave', decisionTags: ['movement'], groups: [
                    { role: 'pressure', pattern: 'sine', count: 3,
                        entry: 'top', formation: 'diagonal', spacingRange: [0.27, 0.38], direction: 'seeded' }
                ] },
                { id: 'l2-side-cascade', variant: 'alternating-cascade', decisionTags: ['positioning'], groups: [
                    { role: 'pressure', pattern: 'patrol', count: 3, entry: 'alternating-sides',
                        firstSide: 'seeded', formation: 'staggered', spacingRange: [0.4, 0.56], direction: 'seeded' }
                ] },
                { id: 'l2-crossing-pair', variant: 'asymmetric-pinch', decisionTags: ['movement', 'positioning'], groups: [
                    { role: 'pressure', pattern: 'sine', count: 2, entry: 'alternating-sides',
                        firstSide: 'seeded', formation: 'pinch', spacingRange: [0.5, 0.7], direction: 'seeded' }
                ] }
            ]),
            stage(6.8, 'surprise', [
                { id: 'l2-first-aggressor', variant: 'hunter-after-anchor', cue: true,
                    decisionTags: ['priority', 'positioning'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.68, 0.92] }
                    ] },
                { id: 'l2-wave-aggressor', variant: 'wave-before-hunter', cue: true,
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.28, 0.38], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.62, 0.82] }
                    ] }
            ]),
            stage(9.8, 'breath', [
                { id: 'l2-mid-breath', variant: 'short-breath', groups: [] }
            ]),
            stage(10.6, 'combine', [
                { id: 'l2-wave-flank', variant: 'wave-and-flank',
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.28, 0.4], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.52, 0.76] }
                    ] },
                { id: 'l2-pincer-flank', variant: 'pincer-and-hunter',
                    decisionTags: ['positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.36, 0.5], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.58, 0.82] }
                    ] }
            ]),
            stage(15.3, 'climax', [
                { id: 'l2-crossing-climax', variant: 'crossing-hunter', cue: true,
                    decisionTags: ['movement', 'positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 3, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.3, 0.42], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.6, 0.78] }
                    ] },
                { id: 'l2-diagonal-climax', variant: 'diagonal-hunter', cue: true,
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'diagonal', spacingRange: [0.24, 0.34], direction: 'seeded' },
                        { role: 'pressure', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.35, 0.5] },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.68, 0.86] }
                    ] }
            ]),
            stage('relief', 'relief', [
                { id: 'l2-relief', variant: 'final-relief', groups: [] }
            ])
        ]),
        3: blueprint('hunters', [
            stage(0, 'introduce', [
                { id: 'l3-hunter-flank', variant: 'hunter-and-anchors', cue: true,
                    decisionTags: ['priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2,
                            entry: 'top', formation: 'row', spacingRange: [0.28, 0.4], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.48, 0.7] }
                    ] },
                { id: 'l3-hunter-trail', variant: 'zigzag-and-hunter', cue: true,
                    decisionTags: ['movement', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'zigzag', count: 2,
                            entry: 'top', formation: 'diagonal', spacingRange: [0.28, 0.4], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.58, 0.78] }
                    ] }
            ]),
            stage(3.8, 'practice', [
                { id: 'l3-zigzag-stair', variant: 'zigzag-stair', decisionTags: ['movement'], groups: [
                    { role: 'pressure', pattern: 'zigzag', count: 3,
                        entry: 'top', formation: 'staggered', spacingRange: [0.24, 0.34], direction: 'seeded' }
                ] },
                { id: 'l3-crossed-zigzag', variant: 'crossed-zigzag', decisionTags: ['movement', 'positioning'], groups: [
                    { role: 'pressure', pattern: 'zigzag', count: 2, entry: 'alternating-sides',
                        firstSide: 'seeded', formation: 'pinch', spacingRange: [0.38, 0.52], direction: 'seeded' }
                ] }
            ]),
            stage(7, 'breath', [
                { id: 'l3-mid-breath', variant: 'short-breath', groups: [] }
            ]),
            stage(7.8, 'combine', [
                { id: 'l3-wave-hunter', variant: 'wave-and-hunter',
                    decisionTags: ['movement', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.27, 0.38], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.5, 0.72] }
                    ] },
                { id: 'l3-pressure-hunter', variant: 'anchors-and-hunter',
                    decisionTags: ['positioning', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2,
                            entry: 'top', formation: 'diagonal', spacingRange: [0.25, 0.36], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.34, 0.58] }
                    ] }
            ]),
            stage(11.6, 'pressure', [
                { id: 'l3-zigzag-hunt', variant: 'crossed-hunt',
                    decisionTags: ['movement', 'priority'], groups: [
                        { role: 'pressure', pattern: 'zigzag', count: 2, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.35, 0.5], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.5, 0.72] }
                    ] },
                { id: 'l3-zigzag-sweep', variant: 'diagonal-sweep',
                    decisionTags: ['movement', 'positioning'], groups: [
                        { role: 'pressure', pattern: 'zigzag', count: 3,
                            entry: 'top', formation: 'diagonal', spacingRange: [0.23, 0.33], direction: 'seeded' }
                    ] }
            ]),
            stage(15.3, 'climax', [
                { id: 'l3-hunter-climax', variant: 'zigzag-hunter-finale', cue: true,
                    decisionTags: ['movement', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'zigzag', count: 2,
                            entry: 'top', formation: 'diagonal', spacingRange: [0.23, 0.32], direction: 'seeded' },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.42, 0.58] },
                        { role: 'pressure', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.78, 0.96] }
                    ] },
                { id: 'l3-cross-hunt-climax', variant: 'wave-zigzag-hunter', cue: true,
                    decisionTags: ['movement', 'positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'zigzag', count: 2, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.3, 0.42], direction: 'seeded' },
                        { role: 'pressure', pattern: 'sine', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.35, 0.52] },
                        { role: 'aggressor', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.68, 0.86] }
                    ] }
            ]),
            stage('relief', 'relief', [
                { id: 'l3-relief', variant: 'final-relief', groups: [] }
            ])
        ]),
        4: blueprint('prediction-and-dives', [
            stage(0, 'introduce', [
                { id: 'l4-lateral-marksman', variant: 'anchors-and-lateral-marksman', cue: true,
                    decisionTags: ['priority', 'bait', 'positioning'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2,
                            entry: 'top', formation: 'row', spacingRange: [0.27, 0.38], direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.52, 0.76] }
                    ] },
                { id: 'l4-wave-marksman', variant: 'wave-and-center-marksman', cue: true,
                    decisionTags: ['movement', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.3, 0.42], direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.62, 0.84] }
                    ] }
            ]),
            stage(3.9, 'surprise', [
                { id: 'l4-first-dive', variant: 'solo-dive', cue: true,
                    decisionTags: ['positioning'], groups: [
                        { role: 'pressure', pattern: 'diver', count: 1,
                            entry: 'top', formation: 'center', direction: 'seeded' }
                    ] },
                { id: 'l4-delayed-dive', variant: 'anchor-then-dive', cue: true,
                    decisionTags: ['positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'flank' },
                        { role: 'pressure', pattern: 'diver', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.7, 0.9], direction: 'seeded' }
                    ] }
            ]),
            stage(6.9, 'breath', [
                { id: 'l4-mid-breath', variant: 'short-breath', groups: [] }
            ]),
            stage(7.7, 'practice', [
                { id: 'l4-prediction-lanes', variant: 'wave-and-lateral-marksman',
                    decisionTags: ['movement', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.28, 0.4], direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.55, 0.78] }
                    ] },
                { id: 'l4-pincer-marksman', variant: 'pincer-and-center-marksman',
                    decisionTags: ['positioning', 'priority', 'bait'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.34, 0.48], direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.58, 0.8] }
                    ] }
            ]),
            stage(11.6, 'combine', [
                { id: 'l4-dive-cover', variant: 'pincer-and-dive',
                    decisionTags: ['positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.36, 0.5], direction: 'seeded' },
                        { role: 'pressure', pattern: 'diver', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.5, 0.7], direction: 'seeded' }
                    ] },
                { id: 'l4-bait-lane', variant: 'wave-and-marksman-bait',
                    decisionTags: ['movement', 'bait', 'priority'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 1,
                            entry: 'top', formation: 'flank', direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.55, 0.76] }
                    ] }
            ]),
            stage(15.3, 'climax', [
                { id: 'l4-predicted-dive', variant: 'marksman-dive-finale', cue: true,
                    decisionTags: ['movement', 'bait', 'positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'sine', count: 2,
                            entry: 'top', formation: 'wave-row', spacingRange: [0.26, 0.36], direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'flank', delayRange: [0.42, 0.58] },
                        { role: 'pressure', pattern: 'diver', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.78, 0.96], direction: 'seeded' }
                    ] },
                { id: 'l4-crossed-prediction', variant: 'pincer-marksman-dive', cue: true,
                    decisionTags: ['bait', 'positioning', 'priority'], groups: [
                        { role: 'pressure', pattern: 'patrol', count: 2, entry: 'alternating-sides',
                            firstSide: 'seeded', formation: 'pinch', spacingRange: [0.3, 0.42], direction: 'seeded' },
                        { role: 'marksman', pattern: 'patrol', count: 1,
                            entry: 'top', formation: 'center', delayRange: [0.38, 0.54] },
                        { role: 'pressure', pattern: 'diver', count: 1,
                            entry: 'top', formation: 'flank', delayRange: [0.72, 0.9], direction: 'seeded' }
                    ] }
            ]),
            stage('relief', 'relief', [
                { id: 'l4-relief', variant: 'final-relief', groups: [] }
            ])
        ])
    })

    const seedUnit = seed => {
        let value = Math.floor(Number(seed) || 0) >>> 0
        value ^= value >>> 16
        value = Math.imul(value, 0x7FEB352D)
        value ^= value >>> 15
        value = Math.imul(value, 0x846CA68B)
        value ^= value >>> 16
        return (value >>> 0) / 4294967296
    }
    const ranged = (range, seed) => range[0] + (range[1] - range[0]) * seedUnit(seed)

    function materializeGroup(group, seed) {
        const { spacingRange, delayRange, direction, ...fixed } = group
        const firstSide = fixed.entry === 'alternating-sides'
            ? (fixed.firstSide === 'seeded' ? (seedUnit(seed + 3) < 0.5 ? 'left' : 'right') : fixed.firstSide || 'left')
            : undefined
        const formation = fixed.formation === 'diagonal'
            ? (seedUnit(seed + 7) < 0.5 ? 'diagonal-down' : 'diagonal-up')
            : fixed.formation
        return Object.freeze({
            ...fixed,
            formation,
            ...(firstSide ? { firstSide } : {}),
            ...(spacingRange ? { spacing: ranged(spacingRange, seed + 11) } : {}),
            ...(delayRange ? { delay: ranged(delayRange, seed + 13) } : {}),
            reverseDirection: direction === 'seeded' ? seedUnit(seed + 17) < 0.5 : Boolean(group.reverseDirection)
        })
    }

    function materializeEncounter(candidate, seed) {
        const groups = candidate.groups.map((group, index) => materializeGroup(group, seed + index * 29))
        const orientations = groups.flatMap(group => [
            group.firstSide,
            group.formation?.startsWith('diagonal-') ? group.formation.replace('diagonal-', '') : null,
            group.reverseDirection ? 'reverse' : null
        ]).filter(Boolean)
        return Object.freeze({
            ...candidate,
            variant: [candidate.variant || candidate.id, ...orientations].join('/'),
            groups: Object.freeze(groups)
        })
    }

    const encounterSignature = candidate => (candidate?.groups || []).map(group => [
        group.role, group.pattern, group.count, group.entry, group.formation, group.firstSide || '-'
    ].join(':')).join('|') || candidate?.id || 'relief'

    const attackTags = (candidate, level) => new Set((candidate?.groups || []).map(group => {
        if (group.role === 'controller') return 'fan'
        if (group.role === 'marksman') return 'aimed'
        if (group.role === 'aggressor') return level >= 3 ? 'tracking' : 'aggressive'
        return 'common'
    }))

    function encounterThreat(candidate, level, config) {
        const settings = config.encounters
        return (candidate?.groups || []).reduce((total, group) => {
            const role = settings.roleThreat[group.role] ?? settings.roleThreat.pressure
            const pattern = settings.patternThreat[group.pattern] ?? 0
            const tracking = group.role === 'aggressor' && level >= 3 ? settings.trackingThreat : 0
            return total + Math.max(0, group.count || 0) * (role + pattern + tracking)
        }, 0)
    }

    function hasEncounterIncompatibility(candidate, level, config) {
        const tags = attackTags(candidate, level)
        return config.encounters.incompatibleAttacks.some(pair => tags.has(pair[0]) && tags.has(pair[1]))
    }

    function selectEncounterVariant(pool, seed, recentSignatures, level, config) {
        const budget = config.encounters.threatBudgets[level]
        const candidates = pool.filter(candidate => encounterThreat(candidate, level, config) <= budget
            && !hasEncounterIncompatibility(candidate, level, config))
        if (!candidates.length) throw Error(`No valid encounter variant for level ${level}`)
        const recent = (Array.isArray(recentSignatures) ? recentSignatures : [recentSignatures])
            .filter(Boolean).slice(-config.encounters.recentSignatureWindow)
        const alternatives = candidates.filter(candidate => !recent.includes(encounterSignature(candidate)))
        const selectable = alternatives.length ? alternatives : candidates
        const totalWeight = selectable.reduce((total, candidate) => total + Math.max(0.01, candidate.weight || 1), 0)
        let cursor = seedUnit(seed) * totalWeight
        for (const candidate of selectable) {
            cursor -= Math.max(0.01, candidate.weight || 1)
            if (cursor <= 0) return candidate
        }
        return selectable.at(-1)
    }

    function encounterPlan(level, seed, recentSignatures, config) {
        const selectedBlueprint = levelBlueprints[level]
        if (!selectedBlueprint) return null
        const recent = (Array.isArray(recentSignatures) ? [...recentSignatures] : [recentSignatures]).filter(Boolean)
        const encounters = selectedBlueprint.stages.map((selectedStage, stageIndex) => {
            const stageSeed = seed + level * 131 + stageIndex * 977
            const materializedPool = selectedStage.pool.map((candidate, candidateIndex) =>
                materializeEncounter(candidate, stageSeed + candidateIndex * 53))
            const selected = selectEncounterVariant(materializedPool, stageSeed + 31,
                recent, level, config)
            const signature = encounterSignature(selected)
            recent.push(signature)
            if (recent.length > config.encounters.recentSignatureWindow) recent.shift()
            const at = selectedStage.at === 'relief'
                ? config.difficultyInterval - config.encounters.finalReliefDuration
                : selectedStage.at
            return Object.freeze({ ...selected, at, phase: selectedStage.phase,
                signature, threat: encounterThreat(selected, level, config) })
        })
        return Object.freeze({
            level,
            seed,
            identity: selectedBlueprint.identity,
            variant: encounters.map(item => item.variant).join(' > '),
            threatBudget: config.encounters.threatBudgets[level],
            encounters: Object.freeze(encounters)
        })
    }

    function encounterSpawnTickets(plan, config) {
        if (!plan) return []
        const tickets = []
        for (const selectedEncounter of plan.encounters) {
            selectedEncounter.groups.forEach((group, groupIndex) => {
                const count = Math.max(0, Math.floor(group.count || 0))
                const spacing = group.spacing ?? config.encounters.defaultGroupSpacing
                for (let slot = 0; slot < count; slot++) {
                    const alternating = group.entry === 'alternating-sides'
                    const startsRight = group.firstSide === 'right'
                    const rightSlot = alternating && (slot % 2 === 0 ? startsRight : !startsRight)
                    const entry = alternating ? (rightSlot ? 'right' : 'left') : group.entry
                    const defaultMovingLeft = entry === 'right' ? true : entry === 'left' ? false : slot % 2 === 1
                    tickets.push(Object.freeze({
                        encounterId: selectedEncounter.id,
                        variant: selectedEncounter.variant,
                        phase: selectedEncounter.phase,
                        signature: selectedEncounter.signature,
                        readyAt: selectedEncounter.at + (group.delay || 0) + slot * spacing,
                        role: group.role,
                        pattern: group.pattern,
                        entry: entry || 'top',
                        formation: group.formation || 'row',
                        slot,
                        count,
                        groupIndex,
                        movingLeft: group.reverseDirection ? !defaultMovingLeft : defaultMovingLeft,
                        threat: encounterThreat({ groups: [{ ...group, count: 1 }] }, plan.level, config)
                    }))
                }
            })
        }
        return tickets.sort((left, right) => left.readyAt - right.readyAt)
    }

    Object.assign(app.domain, {
        ENCOUNTER_LEVEL_BLUEPRINTS: levelBlueprints,
        encounterSeedUnit: seedUnit,
        materializeEncounter,
        encounterSignature,
        encounterThreat,
        hasEncounterIncompatibility,
        selectEncounterVariant,
        encounterPlan,
        encounterSpawnTickets
    })
}(globalThis.ShootingGame))

(function (app) {
    app.domain = app.domain || {}
    const overlaps = (a, b, gap = 0) => a.x < b.x + b.width + gap
        && a.x + a.width + gap > b.x && a.y < b.y + b.height + gap
        && a.y + a.height + gap > b.y

    const overlapArea = (a, b, gap = 0) => {
        const width = Math.max(0, Math.min(a.x + a.width + gap, b.x + b.width + gap)
            - Math.max(a.x, b.x))
        const height = Math.max(0, Math.min(a.y + a.height + gap, b.y + b.height + gap)
            - Math.max(a.y, b.y))
        return width * height
    }

    const positionCandidates = (size, bounds, occupied, preferred, gap) => {
        const clampX = x => Math.max(bounds.left, Math.min(bounds.right - size.width, x))
        const clampY = y => Math.max(bounds.top, Math.min(bounds.bottom - size.height, y))
        if (bounds.right - bounds.left < size.width || bounds.bottom - bounds.top < size.height) return []
        const xs = [clampX(preferred.x), bounds.left, bounds.right - size.width]
        const ys = [clampY(preferred.y), bounds.top, bounds.bottom - size.height]
        for (const other of occupied) {
            xs.push(clampX(other.x - size.width - gap), clampX(other.x + other.width + gap))
            ys.push(clampY(other.y - size.height - gap), clampY(other.y + other.height + gap))
        }
        const stepX = Math.max(1, size.width + gap)
        const stepY = Math.max(1, size.height + gap)
        for (let x = bounds.left; x <= bounds.right - size.width; x += stepX) xs.push(clampX(x))
        for (let y = bounds.top; y <= bounds.bottom - size.height; y += stepY) ys.push(clampY(y))
        return Array.from(new Set(xs)).flatMap(x => Array.from(new Set(ys)).map(y => ({
            x, y, width: size.width, height: size.height
        })))
    }

    // Pure placement policy: no canvas, audio, session mutation or random source.
    const findPosition = (size, bounds, occupied, preferred, gap, accepts = () => true) => {
        const candidates = positionCandidates(size, bounds, occupied, preferred, gap)
            .filter(candidate => !occupied.some(other => overlaps(candidate, other, gap)) && accepts(candidate))
        candidates.sort((a, b) => (a.x - preferred.x) ** 2 + (a.y - preferred.y) ** 2
            - (b.x - preferred.x) ** 2 - (b.y - preferred.y) ** 2)
        return candidates[0] || null
    }

    const findFallbackPosition = (size, bounds, occupied, preferred, gap) => {
        const candidates = positionCandidates(size, bounds, occupied, preferred, gap)
        candidates.sort((a, b) => {
            const aConflicts = occupied.filter(other => overlaps(a, other, gap)).length
            const bConflicts = occupied.filter(other => overlaps(b, other, gap)).length
            if (aConflicts !== bConflicts) return aConflicts - bConflicts
            const aArea = occupied.reduce((total, other) => total + overlapArea(a, other, gap), 0)
            const bArea = occupied.reduce((total, other) => total + overlapArea(b, other, gap), 0)
            if (aArea !== bArea) return aArea - bArea
            return (a.x - preferred.x) ** 2 + (a.y - preferred.y) ** 2
                - (b.x - preferred.x) ** 2 - (b.y - preferred.y) ** 2
        })
        return candidates[0] || null
    }

    const findEntryRoute = (routes, occupied, gap, lateralEntryActive) => routes.find(route =>
        !(lateralEntryActive && route.kind === 'side')
        && !occupied.some(other => overlaps(route.path, other.entryPathBounds || other, gap))) || null

    const findFallbackEntryRoute = (routes, occupied, gap, lateralEntryActive) => {
        const ranked = routes.map((route, order) => {
            const conflictArea = occupied.reduce((total, other) => total
                + overlapArea(route.path, other.entryPathBounds || other, gap), 0)
            const lateralPenalty = lateralEntryActive && route.kind === 'side' ? 1 : 0
            return { route, order, conflictArea, lateralPenalty }
        })
        ranked.sort((a, b) => a.lateralPenalty - b.lateralPenalty
            || a.conflictArea - b.conflictArea || a.order - b.order)
        return ranked[0]?.route || null
    }

    app.domain.formation = Object.freeze({
        overlaps, findPosition, findFallbackPosition, findEntryRoute, findFallbackEntryRoute
    })
}(globalThis.ShootingGame))

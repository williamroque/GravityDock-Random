export type RngFn = () => number;

export function hashSeed(seed: number | string): number {
    if (typeof seed === 'number' && Number.isFinite(seed) && Number.isInteger(seed)) {
        return seed >>> 0;
    }
    const str = String(seed);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
}

export function mulberry32(seed: number): RngFn {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let z = s;
        z = Math.imul(z ^ (z >>> 15), z | 1);
        z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
        return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
}

export function cryptoRandom(): number {
    const cryptoObj = globalThis.crypto;
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
        const buf = new Uint32Array(1);
        cryptoObj.getRandomValues(buf);
        return buf[0] / 4294967296;
    }
    return Math.random();
}

export function cryptoRandomUint32(): number {
    const cryptoObj = globalThis.crypto;
    if (cryptoObj && typeof cryptoObj.getRandomValues === 'function') {
        const buf = new Uint32Array(1);
        cryptoObj.getRandomValues(buf);
        return buf[0] >>> 0;
    }
    return (Math.random() * 4294967296) >>> 0;
}

export function createRng(
    seedInput: unknown,
    props: Record<string, any>
): { rng: RngFn; isSeeded: boolean; seedInt?: number } {
    if (seedInput !== undefined && seedInput !== null && seedInput !== '') {
        if (typeof seedInput === 'number' || typeof seedInput === 'string') {
            const seedInt = hashSeed(seedInput);
            return { rng: mulberry32(seedInt), isSeeded: true, seedInt };
        }
    }
    if (Boolean(props.useSeed)) {
        const rawProp = props.seed !== undefined && props.seed !== null && props.seed !== '' ? props.seed : '42';
        const seedInt = hashSeed(typeof rawProp === 'number' ? rawProp : String(rawProp));
        return { rng: mulberry32(seedInt), isSeeded: true, seedInt };
    }
    return { rng: cryptoRandom, isSeeded: false };
}

export function randInt(rng: RngFn, min: number, max: number): number {
    const lo = Math.ceil(min);
    const hi = Math.floor(max);
    if (lo > hi) {
        throw new Error(`Invalid integer range: [${min}, ${max}]`);
    }
    if (lo === hi) return lo;

    const span = hi - lo + 1;
    if (span <= 0x100000000) {
        const limit = Math.floor(0x100000000 / span) * span;
        let r: number;
        do {
            r = Math.floor(rng() * 0x100000000);
        } while (r >= limit);
        return lo + (r % span);
    }
    return lo + Math.floor(rng() * span);
}

export function fisherYatesShuffle<T>(items: readonly T[], rng: RngFn): T[] {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = randInt(rng, 0, i);
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
    }
    return copy;
}

export function sampleArray<T>(items: readonly T[], count: number, replace: boolean, rng: RngFn): T[] {
    if (count === 0) return [];
    if (replace) {
        const out: T[] = new Array(count);
        for (let i = 0; i < count; i++) {
            out[i] = items[randInt(rng, 0, items.length - 1)];
        }
        return out;
    }

    const copy = [...items];
    const k = Math.min(count, copy.length);
    for (let i = 0; i < k; i++) {
        const j = randInt(rng, i, copy.length - 1);
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
    }
    return copy.slice(0, k);
}

export function buildCumulativeWeights(weights: readonly unknown[]): { cumulative: number[]; total: number } {
    const cumulative: number[] = new Array(weights.length);
    let total = 0;
    for (let i = 0; i < weights.length; i++) {
        const w = Number(weights[i]);
        if (!Number.isFinite(w) || w < 0) {
            throw new Error(`Weight at index ${i} must be a non-negative finite number`);
        }
        total += w;
        cumulative[i] = total;
    }
    if (total <= 0) {
        throw new Error('Total weight must be greater than 0');
    }
    return { cumulative, total };
}

export function pickFromCumulative(cumulative: readonly number[], total: number, rng: RngFn): number {
    const target = rng() * total;
    let lo = 0;
    let hi = cumulative.length - 1;
    while (lo < hi) {
        const mid = (lo + hi) >>> 1;
        if (target < cumulative[mid]) {
            hi = mid;
        } else {
            lo = mid + 1;
        }
    }
    return lo;
}

export function generateSeededUuidV4(rng: RngFn): string {
    const bytes = new Uint8Array(16);
    for (let i = 0; i < 16; i += 4) {
        const r = Math.floor(rng() * 0x100000000);
        bytes[i] = r & 0xff;
        bytes[i + 1] = (r >>> 8) & 0xff;
        bytes[i + 2] = (r >>> 16) & 0xff;
        bytes[i + 3] = (r >>> 24) & 0xff;
    }
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;

    let hex = '';
    for (let i = 0; i < 16; i++) {
        hex += bytes[i].toString(16).padStart(2, '0');
    }
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

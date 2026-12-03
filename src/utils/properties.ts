import type { InputDefinition, PropertyDefinition } from '@gravitydock/types';

export const MAX_ARRAY_COUNT = 100_000;

export const SEED_INPUT: InputDefinition = {
    name: 'Seed',
    acceptsType: ['core:number', 'core:string']
};

export const SEED_PROPERTIES: PropertyDefinition[] = [
    { name: 'useSeed', label: 'Use Seed', type: 'boolean', defaultValue: false },
    { name: 'seed', label: 'Seed', type: 'string', defaultValue: '42' }
];

export function unwrapProperties(properties: Record<string, any> = {}): Record<string, any> {
    const out: Record<string, any> = {};
    for (const key of Object.keys(properties)) {
        const val = properties[key];
        out[key] = (typeof val === 'object' && val !== null && 'value' in val) ? val.value : val;
    }
    return out;
}

export function resolveNumber(inputVal: any, propVal: any, fallback: number, name: string): number {
    const raw = inputVal !== undefined && inputVal !== null && inputVal !== '' ? inputVal : propVal;
    const num = raw !== undefined && raw !== null && raw !== '' ? Number(raw) : fallback;
    if (!Number.isFinite(num)) {
        throw new Error(`${name} must be a finite number`);
    }
    return num;
}

export function resolveBoolean(inputVal: any, propVal: any, fallback: boolean): boolean {
    if (inputVal !== undefined && inputVal !== null) return Boolean(inputVal);
    if (propVal !== undefined && propVal !== null) return Boolean(propVal);
    return fallback;
}

export function createProgressReporter(total: number): (current: number) => void {
    const progressFn = total > 2000 ? (globalThis as any).gravityDock?.progress : undefined;
    if (typeof progressFn !== 'function') {
        return () => {};
    }
    const stride = Math.max(1, Math.floor(total / 50));
    return (current: number) => {
        if (current % stride === 0 || current === total - 1) {
            progressFn(current + 1, total);
        }
    };
}

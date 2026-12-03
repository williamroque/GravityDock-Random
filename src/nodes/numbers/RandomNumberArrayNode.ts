import { BaseNode } from '@gravitydock/types';
import { RandomNumbersCategory } from '../../categories';
import { createRng, randInt, sampleArray } from '../../utils/prng';
import {
    MAX_ARRAY_COUNT,
    SEED_INPUT,
    SEED_PROPERTIES,
    createProgressReporter,
    resolveBoolean,
    resolveNumber,
    unwrapProperties
} from '../../utils/properties';

export class RandomNumberArrayNode extends BaseNode {
    readonly category = RandomNumbersCategory;
    readonly typeId = 'random:number_array';
    readonly displayName = 'Random Number Array';
    readonly visible = true;

    readonly inputs = [
        { name: 'Count', acceptsType: 'core:number' },
        { name: 'Min', acceptsType: 'core:number' },
        { name: 'Max', acceptsType: 'core:number' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Values', outputType: 'core:number-array' }
    ];

    readonly properties = [
        {
            name: 'mode',
            label: 'Mode',
            type: 'select' as const,
            options: [
                { label: 'Float [min, max)', value: 'float' },
                { label: 'Integer [min, max]', value: 'integer' }
            ],
            defaultValue: 'float'
        },
        { name: 'count', label: 'Count', type: 'number' as const, defaultValue: 10, min: 0, step: 1 },
        { name: 'min', label: 'Min', type: 'number' as const, defaultValue: 0 },
        { name: 'max', label: 'Max', type: 'number' as const, defaultValue: 1 },
        { name: 'unique', label: 'Unique (Integer Only)', type: 'boolean' as const, defaultValue: false },
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const props = unwrapProperties(properties);
        const rawCount = resolveNumber(inputs['Count'], props.count, 10, 'Count');
        const count = Math.floor(rawCount);
        if (count < 0 || count > MAX_ARRAY_COUNT) {
            throw new Error(`Count must be between 0 and ${MAX_ARRAY_COUNT}`);
        }

        const min = resolveNumber(inputs['Min'], props.min, 0, 'Min');
        const max = resolveNumber(inputs['Max'], props.max, 1, 'Max');
        if (min > max) {
            throw new Error(`Min (${min}) cannot be greater than Max (${max})`);
        }

        const isInteger = props.mode === 'integer';
        const unique = resolveBoolean(undefined, props.unique, false);
        const { rng } = createRng(inputs['Seed'], props);

        if (count === 0) {
            return { Values: [] };
        }

        if (isInteger && unique) {
            const lo = Math.ceil(min);
            const hi = Math.floor(max);
            const span = hi - lo + 1;
            if (lo > hi) {
                throw new Error(`Invalid integer range: [${min}, ${max}]`);
            }
            if (count > span) {
                throw new Error(`Cannot sample ${count} unique integers from range [${lo}, ${hi}] (size ${span})`);
            }
            // Floyd's algorithm for O(count) unique integer sampling when span is large
            if (span > count * 4 && span > 10_000) {
                const chosen = new Set<number>();
                const result: number[] = new Array(count);
                const tick = createProgressReporter(count);
                let idx = 0;
                for (let j = span - count; j < span; j++) {
                    const t = randInt(rng, 0, j);
                    const val = lo + (chosen.has(t) ? j : t);
                    chosen.add(val - lo);
                    result[idx] = val;
                    tick(idx);
                    idx++;
                }
                return { Values: result };
            }
            const pool = Array.from({ length: span }, (_, i) => lo + i);
            return { Values: sampleArray(pool, count, false, rng) };
        }

        const values: number[] = new Array(count);
        const tick = createProgressReporter(count);
        const range = max - min;
        for (let i = 0; i < count; i++) {
            values[i] = isInteger ? randInt(rng, min, max) : min + rng() * range;
            tick(i);
        }
        return { Values: values };
    }
}

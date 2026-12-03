import { BaseNode } from '@gravitydock/types';
import { RandomArraysCategory } from '../../categories';
import {
    buildCumulativeWeights,
    createRng,
    pickFromCumulative,
    sampleArray
} from '../../utils/prng';
import {
    MAX_ARRAY_COUNT,
    SEED_INPUT,
    SEED_PROPERTIES,
    resolveBoolean,
    resolveNumber,
    unwrapProperties
} from '../../utils/properties';

export class RandomSampleNode extends BaseNode {
    readonly category = RandomArraysCategory;
    readonly typeId = 'random:sample';
    readonly displayName = 'Random Sample';
    readonly visible = true;

    readonly inputs = [
        { name: 'Array', acceptsType: 'core:array' },
        { name: 'Count', acceptsType: 'core:number' },
        { name: 'Weights', acceptsType: 'core:number-array' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Sample', outputType: 'core:array', inferFromInput: 'Array' }
    ];

    readonly properties = [
        { name: 'count', label: 'Count', type: 'number' as const, defaultValue: 1, min: 0, step: 1 },
        { name: 'replace', label: 'With Replacement', type: 'boolean' as const, defaultValue: false },
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const arr = inputs['Array'];
        if (!Array.isArray(arr)) {
            throw new Error('Random Sample requires an array input');
        }

        const props = unwrapProperties(properties);
        const count = Math.floor(resolveNumber(inputs['Count'], props.count, 1, 'Count'));
        if (count < 0 || count > MAX_ARRAY_COUNT) {
            throw new Error(`Count must be between 0 and ${MAX_ARRAY_COUNT}`);
        }
        const replace = resolveBoolean(undefined, props.replace, false);

        if (count === 0) {
            return { Sample: [] };
        }
        if (arr.length === 0) {
            throw new Error('Cannot sample from an empty array');
        }
        if (!replace && count > arr.length) {
            throw new Error(`Cannot sample ${count} items without replacement from an array of length ${arr.length}`);
        }

        const { rng } = createRng(inputs['Seed'], props);
        const weights = inputs['Weights'];

        if (weights !== undefined && weights !== null) {
            if (!Array.isArray(weights) || weights.length !== arr.length) {
                throw new Error('Weights must be an array with the same length as Array');
            }

            if (replace) {
                const { cumulative, total } = buildCumulativeWeights(weights);
                const result = new Array(count);
                for (let i = 0; i < count; i++) {
                    result[i] = arr[pickFromCumulative(cumulative, total, rng)];
                }
                return { Sample: result };
            }

            // Efraimidis-Spirakis weighted sampling without replacement
            const scored: { item: any; key: number }[] = [];
            for (let i = 0; i < arr.length; i++) {
                const w = Number(weights[i]);
                if (!Number.isFinite(w) || w < 0) {
                    throw new Error(`Weight at index ${i} must be a non-negative finite number`);
                }
                if (w > 0) {
                    const u = rng() || 1e-12;
                    scored.push({ item: arr[i], key: Math.log(u) / w });
                }
            }
            if (scored.length < count) {
                throw new Error(`Only ${scored.length} items have positive weight; cannot sample ${count} without replacement`);
            }
            scored.sort((a, b) => b.key - a.key);
            return { Sample: scored.slice(0, count).map(s => s.item) };
        }

        return { Sample: sampleArray(arr, count, replace, rng) };
    }
}

import { BaseNode } from '@gravitydock/types';
import { RandomArraysCategory } from '../../categories';
import { createRng, fisherYatesShuffle } from '../../utils/prng';
import {
    SEED_INPUT,
    SEED_PROPERTIES,
    resolveBoolean,
    resolveNumber,
    unwrapProperties
} from '../../utils/properties';

export class RandomSplitNode extends BaseNode {
    readonly category = RandomArraysCategory;
    readonly typeId = 'random:split';
    readonly displayName = 'Random Split';
    readonly visible = true;

    readonly inputs = [
        { name: 'Array', acceptsType: 'core:array' },
        { name: 'Ratio', acceptsType: 'core:number' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'First', outputType: 'core:array', inferFromInput: 'Array' },
        { name: 'Second', outputType: 'core:array', inferFromInput: 'Array' }
    ];

    readonly properties = [
        { name: 'ratio', label: 'Ratio (First)', type: 'number' as const, defaultValue: 0.8, min: 0, step: 0.05 },
        { name: 'shuffle', label: 'Shuffle Before Split', type: 'boolean' as const, defaultValue: true },
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const arr = inputs['Array'];
        if (!Array.isArray(arr)) {
            throw new Error('Random Split requires an array input');
        }

        const props = unwrapProperties(properties);
        const rawRatio = resolveNumber(inputs['Ratio'], props.ratio, 0.8, 'Ratio');
        const ratio = Math.max(0, Math.min(1, rawRatio));
        const shouldShuffle = resolveBoolean(undefined, props.shuffle, true);

        const items = shouldShuffle
            ? fisherYatesShuffle(arr, createRng(inputs['Seed'], props).rng)
            : [...arr];

        const splitIdx = Math.round(items.length * ratio);
        return {
            First: items.slice(0, splitIdx),
            Second: items.slice(splitIdx)
        };
    }
}

import { BaseNode } from '@gravitydock/types';
import { RandomArraysCategory } from '../../categories';
import { createRng, fisherYatesShuffle } from '../../utils/prng';
import { SEED_INPUT, SEED_PROPERTIES, unwrapProperties } from '../../utils/properties';

export class ArrayShuffleNode extends BaseNode {
    readonly category = RandomArraysCategory;
    readonly typeId = 'random:shuffle';
    readonly displayName = 'Array Shuffle';
    readonly visible = true;

    readonly inputs = [
        { name: 'Array', acceptsType: 'core:array' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Shuffled', outputType: 'core:array', inferFromInput: 'Array' }
    ];

    readonly properties = [
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const arr = inputs['Array'];
        if (!Array.isArray(arr)) {
            throw new Error('Array Shuffle requires an array input');
        }
        const props = unwrapProperties(properties);
        const { rng } = createRng(inputs['Seed'], props);
        return { Shuffled: fisherYatesShuffle(arr, rng) };
    }
}

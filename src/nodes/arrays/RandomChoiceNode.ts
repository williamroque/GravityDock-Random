import { BaseNode } from '@gravitydock/types';
import { RandomArraysCategory } from '../../categories';
import { createRng, randInt } from '../../utils/prng';
import { SEED_INPUT, SEED_PROPERTIES, unwrapProperties } from '../../utils/properties';

export class RandomChoiceNode extends BaseNode {
    readonly category = RandomArraysCategory;
    readonly typeId = 'random:choice';
    readonly displayName = 'Random Choice';
    readonly visible = true;

    readonly inputs = [
        { name: 'Array', acceptsType: 'core:array' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Item', outputType: 'core:data', inferElementFromInput: 'Array' },
        { name: 'Index', outputType: 'core:number' }
    ];

    readonly properties = [
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const arr = inputs['Array'];
        if (!Array.isArray(arr)) {
            throw new Error('Random Choice requires an array input');
        }
        if (arr.length === 0) {
            throw new Error('Cannot choose from an empty array');
        }

        const props = unwrapProperties(properties);
        const { rng } = createRng(inputs['Seed'], props);
        const index = randInt(rng, 0, arr.length - 1);
        return { Item: arr[index], Index: index };
    }
}

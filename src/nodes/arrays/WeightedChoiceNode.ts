import { BaseNode } from '@gravitydock/types';
import { RandomArraysCategory } from '../../categories';
import { buildCumulativeWeights, createRng, pickFromCumulative } from '../../utils/prng';
import { SEED_INPUT, SEED_PROPERTIES, unwrapProperties } from '../../utils/properties';

export class WeightedChoiceNode extends BaseNode {
    readonly category = RandomArraysCategory;
    readonly typeId = 'random:weighted_choice';
    readonly displayName = 'Weighted Choice';
    readonly visible = true;

    readonly inputs = [
        { name: 'Items', acceptsType: 'core:array' },
        { name: 'Weights', acceptsType: 'core:number-array' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Item', outputType: 'core:data', inferElementFromInput: 'Items' },
        { name: 'Index', outputType: 'core:number' }
    ];

    readonly properties = [
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const items = inputs['Items'];
        const weights = inputs['Weights'];
        if (!Array.isArray(items) || !Array.isArray(weights)) {
            throw new Error('Weighted Choice requires Items and Weights arrays');
        }
        if (items.length === 0) {
            throw new Error('Cannot choose from an empty Items array');
        }
        if (items.length !== weights.length) {
            throw new Error(`Items (${items.length}) and Weights (${weights.length}) must have the same length`);
        }

        const { cumulative, total } = buildCumulativeWeights(weights);
        const props = unwrapProperties(properties);
        const { rng } = createRng(inputs['Seed'], props);
        const index = pickFromCumulative(cumulative, total, rng);

        return { Item: items[index], Index: index };
    }
}

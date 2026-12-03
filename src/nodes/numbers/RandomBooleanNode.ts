import { BaseNode } from '@gravitydock/types';
import { RandomNumbersCategory } from '../../categories';
import { createRng } from '../../utils/prng';
import { SEED_INPUT, SEED_PROPERTIES, resolveNumber, unwrapProperties } from '../../utils/properties';

export class RandomBooleanNode extends BaseNode {
    readonly category = RandomNumbersCategory;
    readonly typeId = 'random:boolean';
    readonly displayName = 'Random Boolean';
    readonly visible = true;

    readonly inputs = [
        { name: 'Probability', acceptsType: 'core:number' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Result', outputType: 'core:boolean' }
    ];

    readonly properties = [
        { name: 'probability', label: 'Probability', type: 'number' as const, defaultValue: 0.5, min: 0, step: 0.05 },
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const props = unwrapProperties(properties);
        const rawProb = resolveNumber(inputs['Probability'], props.probability, 0.5, 'Probability');
        const prob = Math.max(0, Math.min(1, rawProb));

        const { rng } = createRng(inputs['Seed'], props);
        return { Result: rng() < prob };
    }
}

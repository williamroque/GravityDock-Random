import { BaseNode } from '@gravitydock/types';
import { RandomNumbersCategory } from '../../categories';
import { createRng, randInt } from '../../utils/prng';
import { SEED_INPUT, SEED_PROPERTIES, resolveNumber, unwrapProperties } from '../../utils/properties';

export class RandomNumberNode extends BaseNode {
    readonly category = RandomNumbersCategory;
    readonly typeId = 'random:number';
    readonly displayName = 'Random Number';
    readonly visible = true;

    readonly inputs = [
        { name: 'Min', acceptsType: 'core:number' },
        { name: 'Max', acceptsType: 'core:number' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Value', outputType: 'core:number' }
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
        { name: 'min', label: 'Min', type: 'number' as const, defaultValue: 0 },
        { name: 'max', label: 'Max', type: 'number' as const, defaultValue: 1 },
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const props = unwrapProperties(properties);
        const min = resolveNumber(inputs['Min'], props.min, 0, 'Min');
        const max = resolveNumber(inputs['Max'], props.max, 1, 'Max');
        if (min > max) {
            throw new Error(`Min (${min}) cannot be greater than Max (${max})`);
        }

        const { rng } = createRng(inputs['Seed'], props);
        const value = props.mode === 'integer'
            ? randInt(rng, min, max)
            : min + rng() * (max - min);

        return { Value: value };
    }
}

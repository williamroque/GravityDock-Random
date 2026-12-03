import { ExecuteNode } from '@gravitydock/types';
import { RandomSeedCategory } from '../../categories';
import { cryptoRandomUint32, hashSeed } from '../../utils/prng';
import { unwrapProperties } from '../../utils/properties';

export class SeedNode extends ExecuteNode {
    readonly category = RandomSeedCategory;
    readonly typeId = 'random:seed';
    readonly displayName = 'Seed';
    readonly visible = true;

    readonly inputs = [
        { name: 'Base Seed', acceptsType: ['core:number', 'core:string'] },
        { name: 'Salt', acceptsType: ['core:string', 'core:number'] }
    ];

    readonly outputs = [
        { name: 'Seed', outputType: 'core:number' }
    ];

    readonly properties = [
        { name: 'useSeed', label: 'Use Base Seed', type: 'boolean' as const, defaultValue: false },
        { name: 'seed', label: 'Base Seed', type: 'string' as const, defaultValue: '42' },
        { name: 'salt', label: 'Salt', type: 'string' as const, defaultValue: '' }
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const props = unwrapProperties(properties);
        const baseInput = inputs['Base Seed'];
        const saltInput = inputs['Salt'];

        const hasBaseInput = baseInput !== undefined && baseInput !== null && baseInput !== '';
        const salt = (saltInput !== undefined && saltInput !== null && saltInput !== '')
            ? String(saltInput)
            : String(props.salt ?? '');

        let baseSeed: number;
        if (hasBaseInput) {
            baseSeed = hashSeed(typeof baseInput === 'number' ? baseInput : String(baseInput));
        } else if (Boolean(props.useSeed)) {
            const raw = props.seed !== undefined && props.seed !== null && props.seed !== '' ? props.seed : '42';
            baseSeed = hashSeed(typeof raw === 'number' ? raw : String(raw));
        } else {
            baseSeed = cryptoRandomUint32();
        }

        const derived = salt.length > 0 ? hashSeed(`${baseSeed}:${salt}`) : baseSeed;
        return { Seed: derived };
    }
}

import { BaseNode } from '@gravitydock/types';
import { RandomIdentifiersCategory } from '../../categories';
import { createRng, generateSeededUuidV4 } from '../../utils/prng';
import { SEED_INPUT, SEED_PROPERTIES, unwrapProperties } from '../../utils/properties';

export class UuidNode extends BaseNode {
    readonly category = RandomIdentifiersCategory;
    readonly typeId = 'random:uuid';
    readonly displayName = 'UUID';
    readonly visible = true;

    readonly inputs = [
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'UUID', outputType: 'core:string' }
    ];

    readonly properties = [
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const props = unwrapProperties(properties);
        const { rng, isSeeded } = createRng(inputs['Seed'], props);

        if (!isSeeded && globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
            return { UUID: globalThis.crypto.randomUUID() };
        }
        return { UUID: generateSeededUuidV4(rng) };
    }
}

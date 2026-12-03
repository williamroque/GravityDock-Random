import { BaseNode } from '@gravitydock/types';
import { RandomIdentifiersCategory } from '../../categories';
import { createRng, randInt } from '../../utils/prng';
import {
    MAX_ARRAY_COUNT,
    SEED_INPUT,
    SEED_PROPERTIES,
    createProgressReporter,
    resolveNumber,
    unwrapProperties
} from '../../utils/properties';

const CHARSETS: Record<string, string> = {
    alphanumeric: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789',
    hex: '0123456789abcdef',
    alpha: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    numeric: '0123456789'
};

export class RandomStringNode extends BaseNode {
    readonly category = RandomIdentifiersCategory;
    readonly typeId = 'random:string';
    readonly displayName = 'Random String';
    readonly visible = true;

    readonly inputs = [
        { name: 'Length', acceptsType: 'core:number' },
        SEED_INPUT
    ];

    readonly outputs = [
        { name: 'Text', outputType: 'core:string' }
    ];

    readonly properties = [
        { name: 'length', label: 'Length', type: 'number' as const, defaultValue: 16, min: 0, step: 1 },
        {
            name: 'charset',
            label: 'Charset',
            type: 'select' as const,
            options: [
                { label: 'Alphanumeric', value: 'alphanumeric' },
                { label: 'Hex (lowercase)', value: 'hex' },
                { label: 'Letters Only', value: 'alpha' },
                { label: 'Digits Only', value: 'numeric' },
                { label: 'Custom', value: 'custom' }
            ],
            defaultValue: 'alphanumeric'
        },
        { name: 'customChars', label: 'Custom Characters', type: 'string' as const, defaultValue: 'ABC123' },
        ...SEED_PROPERTIES
    ];

    async evaluate(inputs: Record<string, any>, properties: Record<string, any>) {
        const props = unwrapProperties(properties);
        const length = Math.floor(resolveNumber(inputs['Length'], props.length, 16, 'Length'));
        if (length < 0 || length > MAX_ARRAY_COUNT) {
            throw new Error(`Length must be between 0 and ${MAX_ARRAY_COUNT}`);
        }
        if (length === 0) {
            return { Text: '' };
        }

        const rawCharset = props.charset === 'custom'
            ? String(props.customChars ?? '')
            : (CHARSETS[String(props.charset)] ?? CHARSETS.alphanumeric);

        const chars = Array.from(rawCharset);
        if (chars.length === 0) {
            throw new Error('Charset must contain at least one character');
        }

        const { rng } = createRng(inputs['Seed'], props);
        const tick = createProgressReporter(length);
        const out: string[] = new Array(length);
        for (let i = 0; i < length; i++) {
            out[i] = chars[randInt(rng, 0, chars.length - 1)];
            tick(i);
        }
        return { Text: out.join('') };
    }
}

import type { GravityDockAPI } from '@gravitydock/types';

import { SeedNode } from './nodes/seed/SeedNode';
import { RandomNumberNode } from './nodes/numbers/RandomNumberNode';
import { RandomNumberArrayNode } from './nodes/numbers/RandomNumberArrayNode';
import { RandomBooleanNode } from './nodes/numbers/RandomBooleanNode';
import { ArrayShuffleNode } from './nodes/arrays/ArrayShuffleNode';
import { RandomChoiceNode } from './nodes/arrays/RandomChoiceNode';
import { RandomSampleNode } from './nodes/arrays/RandomSampleNode';
import { WeightedChoiceNode } from './nodes/arrays/WeightedChoiceNode';
import { RandomSplitNode } from './nodes/arrays/RandomSplitNode';
import { UuidNode } from './nodes/identifiers/UuidNode';
import { RandomStringNode } from './nodes/identifiers/RandomStringNode';

declare const gravityDock: GravityDockAPI;

const nodes = [
    new SeedNode(),
    new RandomNumberNode(),
    new RandomNumberArrayNode(),
    new RandomBooleanNode(),
    new ArrayShuffleNode(),
    new RandomChoiceNode(),
    new RandomSampleNode(),
    new WeightedChoiceNode(),
    new RandomSplitNode(),
    new UuidNode(),
    new RandomStringNode()
];

const nodeMap = new Map(nodes.map(n => [n.typeId, n]));

const serializableNodes = nodes.map(n => ({
    typeId: n.typeId,
    displayName: n.displayName,
    category: n.category,
    nodeInterface: n.nodeInterface,
    visible: n.visible,
    inputs: n.inputs,
    outputs: n.outputs,
    properties: n.properties,
    dynamicInputs: n.dynamicInputs,
    dynamicOutputs: n.dynamicOutputs
}));

gravityDock.registerNodes(serializableNodes);

gravityDock.onEvaluateNode(async ({ typeId, inputs, properties }: any) => {
    const node = nodeMap.get(typeId);
    if (!node) {
        throw new Error(`Unknown node type: ${typeId}`);
    }
    return await node.evaluate(inputs, properties);
});

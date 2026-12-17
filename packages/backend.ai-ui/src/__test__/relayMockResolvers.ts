// Default Relay mock values for the v2 scalars and the Node `id`, installed by
// `setupTests.ts` here and in `react/src`. ADR 0036.
import type {
  MockPayloadGenerator,
  MockResolver,
  MockResolvers,
} from 'relay-test-utils';

type MockResolverContext = Parameters<MockResolver>[0];

// relay-test-utils names an object of unknown type `__MockObject`.
const UNKNOWN_TYPE = '__MockObject';

// A UUID derived from `key`, so the same path gets the same value in every run.
const mockUUID = (key: string) => {
  let hex = '';
  for (let seed = 0; seed < 4; seed++) {
    let hash = 0x811c9dc5 ^ seed;
    for (let i = 0; i < key.length; i++) {
      hash = Math.imul(hash ^ key.charCodeAt(i), 0x01000193);
    }
    hex += (hash >>> 0).toString(16).padStart(8, '0');
  }
  const variant = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-${variant}${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};

// The v2 server's Relay id: base64 of `<type name>:<uuid>`.
export const mockNodeId = (type: string, uuid: string) =>
  btoa(`${type}:${uuid}`);

// `id` and `entityId` of one object share the UUID of the object's path.
const objectUUID = ({ path }: MockResolverContext) =>
  mockUUID((path ?? []).slice(0, -1).join('.'));

export const v2MockResolvers: MockResolvers = {
  // An object of unknown type keeps relay-test-utils' default id.
  ID: (context) =>
    context.parentType && context.parentType !== UNKNOWN_TYPE
      ? mockNodeId(context.parentType, objectUUID(context))
      : undefined,
  UUID: (context) =>
    context.name === 'entityId'
      ? objectUUID(context)
      : mockUUID((context.path ?? []).join('.')),
  // Without `@relay_test_operation` every scalar is mocked as `String`.
  String: (context) =>
    context.name === 'entityId' ? objectUUID(context) : undefined,
  DateTime: () => '2026-01-31T00:00:00Z',
  Date: () => '2026-01-31',
  Decimal: () => '1.5',
  BigInt: () => 1024,
  JSON: () => ({}),
};

// Takes the caller's `MockPayloadGenerator` so the patched object is the one
// its tests import.
export const installV2MockResolvers = (
  generator: typeof MockPayloadGenerator,
) => {
  const generate = generator.generate;
  Object.assign(generator, {
    generate: (
      ...[operation, mockResolvers, options]: Parameters<typeof generate>
    ) => generate(operation, { ...v2MockResolvers, ...mockResolvers }, options),
  });
};

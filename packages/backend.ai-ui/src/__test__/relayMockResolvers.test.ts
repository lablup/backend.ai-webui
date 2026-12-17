import { mockNodeId } from './relayMockResolvers';
import { type ConcreteRequest, createOperationDescriptor } from 'relay-runtime';
import { MockPayloadGenerator } from 'relay-test-utils';
import { describe, expect, it } from 'vitest';

// Hand-written so the test does not depend on the schema in `data/`.
const scalarFields: Record<string, string> = {
  id: 'ID',
  entityId: 'UUID',
  ownerId: 'UUID',
  createdAt: 'DateTime',
  startDate: 'Date',
  amount: 'Decimal',
  sizeBytes: 'BigInt',
  config: 'JSON',
};

const buildRequest = (
  withTypeInfo: boolean,
  concreteType: string | null,
): ConcreteRequest => {
  const selections = [
    {
      alias: null,
      args: null,
      concreteType,
      kind: 'LinkedField',
      name: 'domains',
      plural: true,
      selections: Object.keys(scalarFields).map((name) => ({
        alias: null,
        args: null,
        kind: 'ScalarField',
        name,
        storageKey: null,
      })),
      storageKey: null,
    },
  ] as ConcreteRequest['operation']['selections'];
  const typeInfo = Object.fromEntries([
    [
      'domains',
      { enumValues: null, nullable: false, plural: true, type: 'Domain' },
    ],
    ...Object.entries(scalarFields).map(([name, type]) => [
      `domains.${name}`,
      { enumValues: null, nullable: false, plural: false, type },
    ]),
  ]);
  const name = `RelayMockResolvers${withTypeInfo ? 'Typed' : ''}${concreteType ?? 'Abstract'}Query`;
  return {
    kind: 'Request',
    fragment: {
      argumentDefinitions: [],
      kind: 'Fragment',
      metadata: null,
      name,
      selections: [],
      type: 'Query',
      abstractKey: null,
    },
    operation: {
      argumentDefinitions: [],
      kind: 'Operation',
      name,
      selections,
    },
    params: {
      cacheID: name,
      id: null,
      metadata: withTypeInfo ? { relayTestingSelectionTypeInfo: typeInfo } : {},
      name,
      operationKind: 'query',
      text: null,
    },
  } as ConcreteRequest;
};

const generateDomains = (
  withTypeInfo: boolean,
  mockResolvers?: Parameters<typeof MockPayloadGenerator.generate>[1],
  concreteType: string | null = 'Domain',
) => {
  const operation = createOperationDescriptor(
    buildRequest(withTypeInfo, concreteType),
    {},
  );
  const payload = MockPayloadGenerator.generate(operation, mockResolvers);
  return (payload.data as { domains: Array<Record<string, unknown>> }).domains;
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('shared Relay mock resolvers', () => {
  it('gives entityId a UUID and id the Node id of the same UUID', () => {
    const [domain] = generateDomains(true);

    expect(domain.entityId).toMatch(UUID_PATTERN);
    expect(domain.id).toBe(mockNodeId('Domain', domain.entityId as string));
  });

  it('gives entityId a UUID for a query without @relay_test_operation', () => {
    const [domain] = generateDomains(false);

    expect(domain.entityId).toMatch(UUID_PATTERN);
    expect(domain.id).toBe(mockNodeId('Domain', domain.entityId as string));
  });

  it("keeps relay-test-utils' default id for an object of unknown type", () => {
    const [domain] = generateDomains(false, undefined, null);

    expect(domain.id).toMatch(/^<mock-id-\d+>$/);
  });

  it('mocks the v2 scalars in their wire format', () => {
    const [domain] = generateDomains(true);

    expect(domain.ownerId).toMatch(UUID_PATTERN);
    expect(domain.ownerId).not.toBe(domain.entityId);
    expect(domain.createdAt).toBe('2026-01-31T00:00:00Z');
    expect(domain.startDate).toBe('2026-01-31');
    expect(domain.amount).toBe('1.5');
    expect(domain.sizeBytes).toBe(1024);
    expect(domain.config).toEqual({});
  });

  it('returns the same values for the same query in every run', () => {
    expect(generateDomains(true)).toEqual(generateDomains(true));
  });

  it("lets a test's own resolver for a scalar win", () => {
    const [domain] = generateDomains(true, {
      DateTime: () => '2020-01-01T00:00:00+00:00',
    });

    expect(domain.createdAt).toBe('2020-01-01T00:00:00+00:00');
    expect(domain.entityId).toMatch(UUID_PATTERN);
  });
});

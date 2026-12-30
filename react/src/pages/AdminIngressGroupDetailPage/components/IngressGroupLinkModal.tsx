/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { IngressGroupLinkModalDomainMutation } from '../../../__generated__/IngressGroupLinkModalDomainMutation.graphql';
import type { IngressGroupLinkModalNameQuery } from '../../../__generated__/IngressGroupLinkModalNameQuery.graphql';
import type { IngressGroupLinkModalProjectMutation } from '../../../__generated__/IngressGroupLinkModalProjectMutation.graphql';
import { App } from '../../../app-shim';
import { Form, type FormInstance } from '../../../form-engine';
import {
  BAIAdminProjectSelect,
  BAIBulkErrorModal,
  BAIDomainSelectV2,
  BAIModal,
  type BAIModalProps,
  BAISelect,
  useErrorMessageResolver,
  useMutationWithPromise,
  usePartialBulkFailures,
  type PartialBulkFailureRow,
} from 'backend.ai-ui';
import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

interface LinkFailure {
  id: string;
  name: string;
  message: string;
}

interface IngressGroupLinkModalProps extends Omit<
  BAIModalProps,
  'title' | 'onOk' | 'onCancel' | 'confirmLoading'
> {
  target: 'domain' | 'project';
  ingressGatewayGroupId: string;
  /** At least one link was added. */
  onLinked: () => void;
  onRequestClose: () => void;
}

const IngressGroupLinkModal: React.FC<IngressGroupLinkModalProps> = ({
  target,
  ingressGatewayGroupId,
  onLinked,
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const relayEnvironment = useRelayEnvironment();
  const formRef = useRef<FormInstance<{ ids: string[] }>>(null);
  const [isLinking, setIsLinking] = useState(false);
  const failures = usePartialBulkFailures<LinkFailure>((failure) => failure.id);
  const isDomain = target === 'domain';
  const label = isDomain ? t('credential.Domain') : t('general.Project');
  const rules = [{ required: true, message: t('data.explorer.ValueRequired') }];

  const linkDomain =
    useMutationWithPromise<IngressGroupLinkModalDomainMutation>(graphql`
      mutation IngressGroupLinkModalDomainMutation(
        $input: DomainIngressGatewayGroupPairInput!
      ) {
        linkDomainIngressGatewayGroup(input: $input) {
          domainId
          ingressGatewayGroupId
        }
      }
    `);

  const linkProject =
    useMutationWithPromise<IngressGroupLinkModalProjectMutation>(graphql`
      mutation IngressGroupLinkModalProjectMutation(
        $input: ProjectIngressGatewayGroupPairInput!
      ) {
        linkProjectIngressGatewayGroup(input: $input) {
          projectId
          ingressGatewayGroupId
        }
      }
    `);

  // The selects answer ids, and a failure has to name its item.
  const readNames = async (ids: string[]) => {
    const found = await fetchQuery<IngressGroupLinkModalNameQuery>(
      relayEnvironment,
      graphql`
        query IngressGroupLinkModalNameQuery(
          $ids: [UUID!]!
          $limit: Int!
          $isDomain: Boolean!
        ) {
          adminDomains(
            filter: {
              entityId: { in: $ids }
              state: { in: [READY, DELETED, PURGING] }
            }
            limit: $limit
          ) @include(if: $isDomain) {
            items {
              entityId
              name
            }
          }
          adminProjects(
            filter: {
              entityId: { in: $ids }
              state: { in: [READY, DELETED, PURGING] }
            }
            limit: $limit
          ) @skip(if: $isDomain) {
            items {
              entityId
              name
            }
          }
        }
      `,
      // The server refuses a larger page.
      { ids, limit: Math.min(ids.length, 100), isDomain },
    )
      .toPromise()
      // The reasons still have to be shown when the lookup fails.
      .catch(() => undefined);
    return (found?.adminDomains ?? found?.adminProjects)?.items ?? [];
  };

  const link = async (ids: string[]) => {
    const results = await Promise.allSettled(
      ids.map((id) =>
        isDomain
          ? linkDomain({ input: { domainId: id, ingressGatewayGroupId } })
          : linkProject({ input: { projectId: id, ingressGatewayGroupId } }),
      ),
    );
    const refused = results.flatMap((result, index) =>
      result.status === 'rejected'
        ? [{ id: ids[index], message: getErrorMessage(result.reason) }]
        : [],
    );
    if (refused.length < ids.length) onLinked();
    if (refused.length === 0) {
      message.success(t('ingressGroup.Linked'));
      onRequestClose();
      return;
    }
    const names = await readNames(refused.map((failure) => failure.id));
    // Only the refused stay chosen, for the next try.
    formRef.current?.setFieldsValue({ ids: refused.map((item) => item.id) });
    failures.report(
      refused.map((failure) => ({
        ...failure,
        name:
          names.find((item) => item.entityId === failure.id)?.name ??
          failure.id,
      })),
    );
  };

  return (
    <BAIModal
      {...modalProps}
      title={
        isDomain ? t('ingressGroup.AddDomain') : t('ingressGroup.AddProject')
      }
      okText={t('button.Add')}
      confirmLoading={isLinking}
      onOk={async () => {
        const values = await formRef.current
          ?.validateFields()
          .catch(() => null);
        if (!values) return;
        setIsLinking(true);
        await link(values.ids);
        setIsLinking(false);
      }}
      onCancel={onRequestClose}
    >
      <Form ref={formRef} layout="vertical" preserve={false}>
        <Suspense
          // The same field, so OK during the load says a value is needed.
          fallback={
            <Form.Item name="ids" label={label} rules={rules}>
              <BAISelect mode="multiple" disabled loading />
            </Form.Item>
          }
        >
          <Form.Item name="ids" label={label} rules={rules}>
            {isDomain ? (
              <BAIDomainSelectV2 mode="multiple" />
            ) : (
              <BAIAdminProjectSelect multiple label={label} isLabelHidden />
            )}
          </Form.Item>
        </Suspense>
      </Form>
      <BAIBulkErrorModal<PartialBulkFailureRow<LinkFailure>>
        alertDescription={t('ingressGroup.LinkFailed')}
        columns={[
          { key: 'name', title: t('ingressGroup.Name'), dataIndex: 'name' },
          {
            key: 'message',
            title: t('ingressGroup.Reason'),
            dataIndex: 'message',
          },
        ]}
        {...failures.bulkErrorModalProps}
      />
    </BAIModal>
  );
};

export default IngressGroupLinkModal;

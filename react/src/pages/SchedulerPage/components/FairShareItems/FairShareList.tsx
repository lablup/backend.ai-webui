/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { FairShareListNamesQuery } from '../../../../__generated__/FairShareListNamesQuery.graphql';
import DomainFairShareStep from './DomainFairShareStep';
import ProjectFairShareStep from './ProjectFairShareStep';
import ResourceGroupFairShareStep from './ResourceGroupFairShareStep';
import UserFairShareStep from './UserFairShareStep';
import {
  InvalidFairShareUrlError,
  assertFairShareUrlTarget,
  isUUID,
} from './invalidUrl';
import { Banner } from '@lablup/ui-common/Banner';
import { Heading } from '@lablup/ui-common/Heading';
import { Step, Stepper } from '@lablup/ui-common/Stepper';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIBackButton,
  BAIFlex,
  BAIQuestionIconWithTooltip,
  BAISkeleton,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import {
  parseAsInteger,
  parseAsJson,
  parseAsString,
  useQueryStates,
} from 'nuqs';
import { Suspense, useDeferredValue, useEffect, useEffectEvent } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { graphql, useLazyLoadQuery } from 'react-relay';

type FairShareStepKey = 'resource-group' | 'domain' | 'project' | 'user';

/**
 * `Step.label` and `Step.description` are required STRINGS, so each step's
 * section name and selected value go in those two slots; the selected names
 * come from this component's own `@skip`ped query.
 */
type StepItem = {
  key: FairShareStepKey;
  label: string;
  description?: string;
  onClick?: () => void;
};

const FairShareList: React.FC = () => {
  'use memo';

  const { t } = useTranslation();

  const [stepQueryParams, setStepQueryParams] = useQueryStates(
    {
      resourceGroup: parseAsString.withDefault(''),
      domain: parseAsString.withDefault(''),
      project: parseAsString.withDefault(''),
    },
    { history: 'push' },
  );
  const deferredStepQueryParams = useDeferredValue(stepQueryParams);
  const currentStep = !deferredStepQueryParams.resourceGroup
    ? 'resource-group'
    : !deferredStepQueryParams.domain
      ? 'domain'
      : !deferredStepQueryParams.project
        ? 'project'
        : 'user';

  // order/filter/current/pageSize are owned by the step components but share
  // the same URL keys across steps, so they must be cleared on every step
  // transition.
  const [, setPerStepQueryParams] = useQueryStates({
    order: parseAsString,
    filter: parseAsJson<any>((value) => value),
    current: parseAsInteger,
    pageSize: parseAsInteger,
  });
  const resetPerStepQueryParams = () => {
    setPerStepQueryParams({
      order: null,
      filter: null,
      current: null,
      pageSize: null,
    });
  };

  const isStepTransitionPending = stepQueryParams !== deferredStepQueryParams;

  // A step reads by UUID, so an address that names no UUID has nothing to read.
  if (
    _.some(
      _.values(deferredStepQueryParams),
      (value) => !!value && !isUUID(value),
    )
  ) {
    throw new InvalidFairShareUrlError();
  }

  const {
    resourceGroup: resourceGroupResult,
    domain: domainResult,
    project: projectResult,
  } = useLazyLoadQuery<FairShareListNamesQuery>(
    graphql`
      query FairShareListNamesQuery(
        $resourceGroupId: UUID!
        $domainId: UUID!
        $projectId: UUID!
        $skipResourceGroup: Boolean!
        $skipDomain: Boolean!
        $skipProject: Boolean!
      ) {
        resourceGroup(id: $resourceGroupId)
          @skip(if: $skipResourceGroup)
          @catch(to: RESULT) {
          name
        }
        domain(id: $domainId) @skip(if: $skipDomain) @catch(to: RESULT) {
          name
        }
        project(id: $projectId) @skip(if: $skipProject) @catch(to: RESULT) {
          name
        }
      }
    `,
    {
      resourceGroupId: deferredStepQueryParams.resourceGroup,
      domainId: deferredStepQueryParams.domain,
      projectId: deferredStepQueryParams.project,
      skipResourceGroup: !deferredStepQueryParams.resourceGroup,
      skipDomain: !deferredStepQueryParams.domain,
      skipProject: !deferredStepQueryParams.project,
    },
  );

  // A UUID that names no resource is an invalid address; other errors stay errors.
  assertFairShareUrlTarget(
    deferredStepQueryParams.resourceGroup,
    resourceGroupResult,
  );
  assertFairShareUrlTarget(deferredStepQueryParams.domain, domainResult);
  assertFairShareUrlTarget(deferredStepQueryParams.project, projectResult);
  const resourceGroup = resourceGroupResult?.ok
    ? resourceGroupResult.value
    : null;
  const domain = domainResult?.ok ? domainResult.value : null;
  const project = projectResult?.ok ? projectResult.value : null;

  const stepItems: Array<StepItem> = [
    {
      key: 'resource-group',
      label: t('fairShare.ResourceGroup'),
      description: deferredStepQueryParams.resourceGroup
        ? `(${resourceGroup?.name ?? ''})`
        : undefined,
      onClick: () => {
        setStepQueryParams({
          resourceGroup: null,
          domain: null,
          project: null,
        });
      },
    },
    {
      key: 'domain',
      label: t('fairShare.Domain'),
      description: deferredStepQueryParams.domain
        ? `(${domain?.name ?? ''})`
        : undefined,
      onClick: () => {
        setStepQueryParams({
          domain: null,
          project: null,
        });
      },
    },
    {
      key: 'project',
      label: t('fairShare.Project'),
      description: deferredStepQueryParams.project
        ? `(${project?.name ?? ''})`
        : undefined,
      onClick: () => {
        setStepQueryParams({
          project: null,
        });
      },
    },
    { key: 'user', label: t('fairShare.User') },
  ];

  const getNavigateTo = () => {
    switch (currentStep) {
      default:
        return '?tab=fair-share';
      case 'project':
        return `?${new URLSearchParams({
          tab: 'fair-share',
          resourceGroup: deferredStepQueryParams.resourceGroup || '',
        })}`;
      case 'user':
        return `?${new URLSearchParams({
          tab: 'fair-share',
          resourceGroup: deferredStepQueryParams.resourceGroup || '',
          domain: deferredStepQueryParams.domain || '',
        })}`;
    }
  };

  const urlInitialLoadEffect = useEffectEvent(() => {
    if (stepQueryParams.resourceGroup === '') {
      setStepQueryParams({
        resourceGroup: null,
        domain: null,
        project: null,
      });
    } else if (stepQueryParams.domain === '') {
      setStepQueryParams({
        domain: null,
        project: null,
      });
    } else if (stepQueryParams.project === '') {
      setStepQueryParams({
        project: null,
      });
    }
  });
  useEffect(() => {
    urlInitialLoadEffect();
  }, []);

  return (
    <BAIFlex direction="column" gap="md" align="stretch">
      <Banner
        role="status"
        status="info"
        title={t('fairShare.step.Description')}
      />
      <Stepper
        label={t('fairShare.step.Description')}
        activeStep={stepItems.findIndex((item) => item.key === currentStep)}
        onStepClick={(index) => {
          // antd fired `onChange` (reset the shared per-step URL state) AND
          // the per-item `onClick` (clear that level's query params);
          // `Stepper` has one callback, so both run here.
          resetPerStepQueryParams();
          stepItems[index]?.onClick?.();
        }}
      >
        {_.map(stepItems, (item, idx) => (
          <Step
            key={item.key}
            step={idx}
            indicator="number"
            label={item.label}
            description={item.description}
            isDisabled={
              idx > stepItems.findIndex((step) => step.key === currentStep)
            }
          />
        ))}
      </Stepper>

      <BAIFlex direction="column" align="stretch" gap="xs">
        <FairShareListTitle
          currentStep={currentStep}
          navigateTo={getNavigateTo()}
        />
        <Suspense fallback={<BAISkeleton />}>
          {currentStep === 'resource-group' && (
            <ResourceGroupFairShareStep
              loading={isStepTransitionPending}
              onClickResourceGroup={(resourceGroupId) => {
                setStepQueryParams({ resourceGroup: resourceGroupId });
                resetPerStepQueryParams();
              }}
            />
          )}
          {currentStep === 'domain' && (
            <DomainFairShareStep
              resourceGroupId={deferredStepQueryParams.resourceGroup}
              loading={isStepTransitionPending}
              onClickDomain={(domainId) => {
                setStepQueryParams({ domain: domainId });
                resetPerStepQueryParams();
              }}
            />
          )}
          {currentStep === 'project' && (
            <ProjectFairShareStep
              resourceGroupId={deferredStepQueryParams.resourceGroup}
              domainId={deferredStepQueryParams.domain}
              loading={isStepTransitionPending}
              onClickProject={(projectId) => {
                setStepQueryParams({ project: projectId });
                resetPerStepQueryParams();
              }}
            />
          )}
          {currentStep === 'user' && (
            <UserFairShareStep
              resourceGroupId={deferredStepQueryParams.resourceGroup}
              domainId={deferredStepQueryParams.domain}
              projectId={deferredStepQueryParams.project}
              loading={isStepTransitionPending}
            />
          )}
        </Suspense>
      </BAIFlex>
    </BAIFlex>
  );
};

export default FairShareList;

const FairShareListTitle: React.FC<{
  currentStep: FairShareStepKey;
  navigateTo: string;
}> = ({ currentStep, navigateTo }) => {
  const { t } = useTranslation();
  const { token } = useTheme();

  return (
    <BAIFlex gap={'xs'}>
      {currentStep !== 'resource-group' && <BAIBackButton to={navigateTo} />}
      {/* antd `Typography.Title level={4}` (20px) -> Astryx `Heading`
          (MAPPING §4: every `level` is a visual decision, not a rename).
          `level={2}` was the 20px rung of Astryx's own ramp; on the restored
          antd ramp (`ANTD_ALIGN_TOKENS`, 38/30/24/20/16) 20px is heading-4,
          and heading-2 is 30px. */}
      <Heading level={4} style={{ margin: 0 }}>
        {currentStep === 'resource-group'
          ? t('fairShare.ResourceGroup')
          : currentStep === 'domain'
            ? t('fairShare.Domain')
            : currentStep === 'project'
              ? t('fairShare.Project')
              : t('fairShare.User')}
      </Heading>
      <BAIQuestionIconWithTooltip
        style={{
          fontSize: token('--font-size-xl'),
        }}
        title={
          <Trans
            i18nKey={
              currentStep === 'resource-group'
                ? 'fairShare.ResourceGroupDescription'
                : currentStep === 'domain'
                  ? 'fairShare.DomainDescription'
                  : currentStep === 'project'
                    ? 'fairShare.ProjectDescription'
                    : 'fairShare.UserDescription'
            }
          />
        }
      />
    </BAIFlex>
  );
};

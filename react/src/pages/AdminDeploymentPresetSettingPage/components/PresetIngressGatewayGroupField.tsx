/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import PresetIngressGatewayGroupSelect, {
  type PresetIngressGatewayGroupSelectProps,
} from './PresetIngressGatewayGroupSelect';
import { BAIFlex, BAISkeleton, BAIText } from 'backend.ai-ui';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

// The control of the group field: the field stays mounted while the groups are read.
const PresetIngressGatewayGroupField: React.FC<
  PresetIngressGatewayGroupSelectProps
> = (props) => {
  'use memo';
  const { t } = useTranslation();

  return (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      <Suspense fallback={<BAISkeleton variant="input" />}>
        <PresetIngressGatewayGroupSelect {...props} />
      </Suspense>
      {props.storedFrontends?.length === 0 && !props.value?.length ? (
        <BAIText type="secondary">
          {t('adminDeploymentPreset.IngressFrontendsNone')}
        </BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default PresetIngressGatewayGroupField;

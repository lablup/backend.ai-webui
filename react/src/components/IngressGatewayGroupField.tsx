/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import IngressGatewayGroupSelect, {
  type IngressGatewayGroupSelectProps,
} from './IngressGatewayGroupSelect';
import { BAIFlex, BAISkeleton, BAIText } from 'backend.ai-ui';
import { Suspense } from 'react';
import { useTranslation } from 'react-i18next';

// The control of the group field. `Form.Item` needs it to stay mounted while the
// list is read, so that the field is validated then too.
const IngressGatewayGroupField: React.FC<IngressGatewayGroupSelectProps> = (
  props,
) => {
  'use memo';
  const { t } = useTranslation();

  return (
    <BAIFlex direction="column" align="stretch" gap="xxs">
      <Suspense fallback={<BAISkeleton />}>
        <IngressGatewayGroupSelect {...props} />
      </Suspense>
      {props.value?.purpose === 'PUBLIC' ? (
        <BAIText type="secondary">{t('appAddress.PublicNotice')}</BAIText>
      ) : null}
    </BAIFlex>
  );
};

export default IngressGatewayGroupField;

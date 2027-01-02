/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { exitActAs } from '../helper/actAs';
import { Button } from '@lablup/ui-common/Button';
import { Text } from '@lablup/ui-common/Text';
import { BAIFlex, BAIModal } from 'backend.ai-ui';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';

/** Shows the server's reason once the client reports an act-as refusal. */
const ActAsRefusedNotifier = () => {
  'use memo';
  const { t } = useTranslation();
  const [reason, setReason] = useState<string | null>(null);

  const handleRefused = useEffectEvent((event: Event) => {
    const { detail } = event as CustomEvent<{ reason: string }>;
    setReason((shown) => shown ?? detail.reason);
  });

  useEffect(() => {
    document.addEventListener('backend-ai-act-as-refused', handleRefused);
    return () => {
      document.removeEventListener('backend-ai-act-as-refused', handleRefused);
    };
  }, []);

  return (
    <BAIModal
      open={reason !== null}
      title={t('actAs.CannotUseAsThisUser')}
      footer={
        <BAIFlex justify="end">
          <Button
            variant="primary"
            onClick={exitActAs}
            label={t('actAs.Exit')}
          />
        </BAIFlex>
      }
      closable={false}
      mask={{ closable: false }}
    >
      <Text as="p" display="block" style={{ margin: 0 }}>
        {reason}
      </Text>
    </BAIModal>
  );
};

export default ActAsRefusedNotifier;

/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { App } from '../app-shim';
import { Form, FormInstance } from '../form-engine';
import {
  readDomainAnnouncement,
  DomainAnnouncement,
  withAnnouncement,
} from '../helper/announcement';
import { useCurrentDomain } from '../hooks';
import { useScopedAppConfig } from '../hooks/useAppConfig';
import BAICodeEditor from './BAICodeEditor';
import BAIFormItem from './BAIFormItem';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { Markdown } from '@lablup/ui-common/Markdown';
import { Text } from '@lablup/ui-common/Text';
import { Token } from '@lablup/ui-common/Token';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIAlert,
  BAIFlex,
  BAIModal,
  BAIModalProps,
  useBAILogger,
  useErrorMessageResolver,
  BAITextInput,
} from 'backend.ai-ui';
import { Ellipsis } from 'lucide-react';
import { Suspense, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Height of the markdown editor. Sized relative to the viewport so the whole
// editor + label + validation message fits inside the modal body's max-height
// without producing a scrollbar. The `- 360px` budget covers the modal chrome
// (header, footer, body padding) plus the title field, the body label, and the
// validation message row. The preview box has the same height.
const EDITOR_HEIGHT = 'calc(100vh - 360px)';

interface AnnouncementEditModalProps extends BAIModalProps {
  onRequestClose: (success?: boolean) => void;
}

type AnnouncementFormValues = { title: string };

/**
 * Edits the domain's system announcement in the domain app config
 * (`domainConfig.settings.announcement`, #10713). The content reads the saved
 * announcement through Relay and suspends; the fallback keeps the modal
 * chrome on screen with a skeleton body while it loads.
 */
const AnnouncementEditModal: React.FC<AnnouncementEditModalProps> = ({
  onRequestClose,
  ...modalProps
}) => {
  'use memo';
  const { t } = useTranslation();
  return (
    // eslint-disable-next-line no-restricted-syntax -- grandfathered; new code places the boundary at the caller (ADR 0051)
    <Suspense
      fallback={
        <BAIModal
          width="90%"
          style={{ maxWidth: 1900 }}
          title={t('summary.EditAnnouncement')}
          onCancel={() => onRequestClose()}
          footer={null}
          loading
          {...modalProps}
        />
      }
    >
      <AnnouncementEditModalContent
        onRequestClose={onRequestClose}
        {...modalProps}
      />
    </Suspense>
  );
};

const AnnouncementEditModalContent: React.FC<AnnouncementEditModalProps> = ({
  onRequestClose,
  ...modalProps
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();
  const { message: appMessage, modal } = App.useApp();
  const { logger } = useBAILogger();
  const { getErrorMessage } = useErrorMessageResolver();

  const { id: domainId } = useCurrentDomain();
  const domainScope = { type: 'domain', id: domainId } as const;
  const { scopedAppConfig, upsertScopedAppConfig } = useScopedAppConfig(
    domainScope,
    ['domainConfig'],
  );
  const announcement = readDomainAnnouncement(
    scopedAppConfig?.domainConfig?.settings,
  );
  // Keeps the System Settings keys beside the announcement; the write reloads
  // this user's banner (ADR 0033), other users see it after a reload.
  const writeAnnouncement = (next: DomainAnnouncement | undefined) =>
    upsertScopedAppConfig({
      configName: 'domainConfig',
      subKey: 'settings',
      value: (current: unknown) => withAnnouncement(current, next),
    });

  const formRef = useRef<FormInstance<AnnouncementFormValues>>(null);
  const [bodyDraft, setBodyDraft] = useState<string>();
  const body = bodyDraft ?? announcement?.body ?? '';

  // Publish and Save as Draft write the same document; only `enabled` differs.
  const [saving, setSaving] = useState<'publish' | 'draft'>();
  const [isDeleting, setIsDeleting] = useState(false);

  const save = async (enabled: boolean) => {
    let values: AnnouncementFormValues | undefined;
    try {
      values = await formRef.current?.validateFields();
    } catch {
      return; // the form item shows the field error
    }
    if (!values) return;
    setSaving(enabled ? 'publish' : 'draft');
    try {
      const next: DomainAnnouncement = {
        enabled,
        title: values.title.trim(),
        body: body.trim() || undefined,
        updatedAt: new Date().toISOString(),
      };
      await writeAnnouncement(next);
      appMessage.success(t('summary.AnnouncementUpdated'));
      onRequestClose(true);
    } catch (error) {
      appMessage.error(getErrorMessage(error));
      logger.error(error);
    } finally {
      setSaving(undefined);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await writeAnnouncement(undefined);
      appMessage.success(t('summary.AnnouncementDeleted'));
      onRequestClose(true);
    } catch (error) {
      appMessage.error(getErrorMessage(error));
      logger.error(error);
    } finally {
      setIsDeleting(false);
    }
  };

  // Delete removes the announcement from the domain config, so it goes
  // through a confirm modal instead of firing on the footer click. `onOk`
  // returns the delete promise so the modal's OK button shows a spinner until
  // the request settles.
  const confirmDelete = () => {
    modal.confirm({
      title: t('dialog.ask.DoYouWantToDelete'),
      content: t('dialog.warning.CannotBeUndone'),
      okText: t('button.Delete'),
      okButtonProps: { danger: true },
      onOk: handleDelete,
    });
  };

  return (
    <BAIModal
      width="90%"
      style={{ maxWidth: 1900 }}
      title={
        announcement?.enabled === false ? (
          <BAIFlex gap="xs" align="center">
            {t('summary.EditAnnouncement')}
            <Token
              label={t('summary.AnnouncementDraft')}
              size="sm"
              color="gray"
            />
          </BAIFlex>
        ) : (
          t('summary.EditAnnouncement')
        )
      }
      onCancel={() => onRequestClose()}
      footer={
        <BAIFlex
          justify="between"
          align="center"
          gap="sm"
          style={{ width: '100%' }}
        >
          <Button
            variant="destructive"
            label={t('button.Delete')}
            isDisabled={announcement === undefined}
            isLoading={isDeleting}
            onClick={confirmDelete}
          />
          <BAIFlex gap="xs" align="center">
            <Button
              variant="secondary"
              label={t('button.Cancel')}
              onClick={() => onRequestClose()}
            />
            {/* Split button as the session launcher's Launch: the dropdown
                owns its own trigger. */}
            <ButtonGroup label={t('button.Publish')}>
              <Button
                variant="primary"
                label={t('button.Publish')}
                isDisabled={saving === 'draft'}
                isLoading={saving === 'publish'}
                onClick={() => save(true)}
              />
              <DropdownMenu
                hasChevron={false}
                button={{
                  variant: 'primary',
                  icon: <Ellipsis size="1em" />,
                  isIconOnly: true,
                  isDisabled: saving !== undefined,
                  label: t('button.SaveAsDraft'),
                }}
                items={[
                  {
                    label: t('button.SaveAsDraft'),
                    onClick: () => save(false),
                  },
                ]}
              />
            </ButtonGroup>
          </BAIFlex>
        </BAIFlex>
      }
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap="sm">
        <BAIAlert
          data-testid="announcement-reload-notice"
          type="info"
          showIcon
          title={t('summary.AnnouncementReloadNotice')}
        />
        <Form
          ref={formRef}
          layout="vertical"
          validateTrigger={['onChange', 'onBlur']}
          initialValues={{ title: announcement?.title ?? '' }}
        >
          <BAIFormItem
            name="title"
            label={t('summary.AnnouncementTitle')}
            rules={[{ required: true, whitespace: true }]}
          >
            <BAITextInput aria-label={t('summary.AnnouncementTitle')} />
          </BAIFormItem>
        </Form>
        <BAIFlex direction="row" align="stretch" gap="sm" wrap="wrap">
          <BAIFlex
            direction="column"
            align="stretch"
            gap="xxs"
            style={{ flex: 1, minWidth: 0 }}
          >
            <Text weight="semibold">{t('summary.AnnouncementMessage')}</Text>
            <BAICodeEditor
              label={t('summary.AnnouncementMessage')}
              language="markdown"
              editable
              lineWrapping
              height={EDITOR_HEIGHT}
              value={body}
              onChange={setBodyDraft}
            />
          </BAIFlex>
          <BAIFlex
            direction="column"
            align="stretch"
            gap="xxs"
            style={{ flex: 1, minWidth: 0 }}
          >
            <Text weight="semibold">{t('summary.AnnouncementPreview')}</Text>
            <div
              style={{
                border: `1px solid ${token('--color-border-emphasized')}`,
                borderRadius: token('--radius-inner'),
                padding: token('--spacing-6'),
                height: EDITOR_HEIGHT,
                boxSizing: 'border-box',
                overflow: 'auto',
              }}
            >
              {/* Must stay byte-identical to AnnouncementBanner's expanded
                  markdown props — a preview that renders differently from the
                  published banner is the whole of FR-3402. */}
              <Markdown
                className="webui-announcement-body"
                density="compact"
                headingLevelStart={3}
                autolink="gfm"
              >
                {body}
              </Markdown>
            </div>
          </BAIFlex>
        </BAIFlex>
      </BAIFlex>
    </BAIModal>
  );
};

export default AnnouncementEditModal;

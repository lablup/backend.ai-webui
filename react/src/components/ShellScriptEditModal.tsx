/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import type { ShellScriptEditModalBootstrapCreateMutation } from '../__generated__/ShellScriptEditModalBootstrapCreateMutation.graphql';
import type { ShellScriptEditModalBootstrapPurgeMutation } from '../__generated__/ShellScriptEditModalBootstrapPurgeMutation.graphql';
import type { ShellScriptEditModalBootstrapQuery } from '../__generated__/ShellScriptEditModalBootstrapQuery.graphql';
import type { ShellScriptEditModalBootstrapReviseMutation } from '../__generated__/ShellScriptEditModalBootstrapReviseMutation.graphql';
import type { ShellScriptEditModalBootstrapSwitchDefaultMutation } from '../__generated__/ShellScriptEditModalBootstrapSwitchDefaultMutation.graphql';
import type { ShellScriptEditModalBootstrapUnsetDefaultMutation } from '../__generated__/ShellScriptEditModalBootstrapUnsetDefaultMutation.graphql';
import type { ShellScriptEditModalDotfileCreateMutation } from '../__generated__/ShellScriptEditModalDotfileCreateMutation.graphql';
import type { ShellScriptEditModalDotfileReviseMutation } from '../__generated__/ShellScriptEditModalDotfileReviseMutation.graphql';
import type { ShellScriptEditModalDotfileSwitchDefaultMutation } from '../__generated__/ShellScriptEditModalDotfileSwitchDefaultMutation.graphql';
import type { ShellScriptEditModalDotfilesQuery } from '../__generated__/ShellScriptEditModalDotfilesQuery.graphql';
import { App } from '../app-shim';
import { useCurrentUserInfo } from '../hooks/backendai';
import BAIFormItem from './BAIFormItem';
import { Button } from '@lablup/ui-common/Button';
import { ButtonGroup } from '@lablup/ui-common/ButtonGroup';
import { DropdownMenu } from '@lablup/ui-common/DropdownMenu';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Text } from '@lablup/ui-common/Text';
import {
  BAIPopconfirm,
  BAIModal,
  BAIModalProps,
  BAIFlex,
  BAIDeleteConfirmModal,
  useErrorMessageResolver,
  useBAILogger,
  useMutationWithPromise,
  BAISelect,
  BAICodeEditor,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import { Trash2, ChevronDown } from 'lucide-react';
import { useEffect, useEffectEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchQuery, graphql, useRelayEnvironment } from 'react-relay';

type UserConfigScript = {
  /** `entityId` of the default auto generated file of the path. */
  id: string;
  path: string;
  permission: string;
  data: string;
};

// The permission of a new rc file.
const DEFAULT_RC_FILE_PERMISSION = '0644';

export type ShellScriptType = 'bootstrap' | 'userconfig' | undefined;

interface BootstrapScriptEditModalProps extends BAIModalProps {
  onRequestClose: (success?: boolean) => void;
  shellInfo: ShellScriptType;
}

const ShellScriptEditModal: React.FC<BootstrapScriptEditModalProps> = ({
  onRequestClose,
  shellInfo,
  ...modalProps
}) => {
  const { t } = useTranslation();
  const { logger } = useBAILogger();
  const { message } = App.useApp();
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { getErrorMessage } = useErrorMessageResolver();
  const [rcfileNames, setRcfileNames] = useState<string>('.bashrc');
  const [script, setScript] = useState<string>('');
  const [userConfigScript, setUserConfigScript] = useState<
    Array<UserConfigScript>
  >([]);
  const relayEnvironment = useRelayEnvironment();
  const [{ uuid: currentUserId }] = useCurrentUserInfo();
  // The default bootstrap script of the user; null while none exists.
  const [bootstrapScriptId, setBootstrapScriptId] = useState<string | null>(
    null,
  );

  const commitBootstrapCreate =
    useMutationWithPromise<ShellScriptEditModalBootstrapCreateMutation>(graphql`
      mutation ShellScriptEditModalBootstrapCreateMutation(
        $input: CreateBootstrapScriptInput!
      ) {
        createBootstrapScript(input: $input) {
          fieldId
          isDefault
        }
      }
    `);
  const commitBootstrapSwitchDefault =
    useMutationWithPromise<ShellScriptEditModalBootstrapSwitchDefaultMutation>(
      graphql`
        mutation ShellScriptEditModalBootstrapSwitchDefaultMutation(
          $id: UUID!
        ) {
          switchDefaultBootstrapScript(id: $id) {
            fieldId
            isDefault
          }
        }
      `,
    );
  const commitBootstrapUnsetDefault =
    useMutationWithPromise<ShellScriptEditModalBootstrapUnsetDefaultMutation>(
      graphql`
        mutation ShellScriptEditModalBootstrapUnsetDefaultMutation($id: UUID!) {
          unsetDefaultBootstrapScript(id: $id) {
            fieldId
          }
        }
      `,
    );
  const commitBootstrapPurge =
    useMutationWithPromise<ShellScriptEditModalBootstrapPurgeMutation>(graphql`
      mutation ShellScriptEditModalBootstrapPurgeMutation($id: UUID!) {
        purgeBootstrapScript(id: $id) {
          fieldId
        }
      }
    `);
  const commitBootstrapRevise =
    useMutationWithPromise<ShellScriptEditModalBootstrapReviseMutation>(graphql`
      mutation ShellScriptEditModalBootstrapReviseMutation(
        $id: UUID!
        $input: AddBootstrapScriptRevisionInput!
      ) {
        addBootstrapScriptRevision(id: $id, input: $input) {
          revisionNumber
        }
      }
    `);
  const commitDotfileCreate =
    useMutationWithPromise<ShellScriptEditModalDotfileCreateMutation>(graphql`
      mutation ShellScriptEditModalDotfileCreateMutation(
        $input: CreateAutoGeneratedFileInput!
      ) {
        createAutoGeneratedFile(input: $input) {
          entityId
        }
      }
    `);
  const commitDotfileRevise =
    useMutationWithPromise<ShellScriptEditModalDotfileReviseMutation>(graphql`
      mutation ShellScriptEditModalDotfileReviseMutation(
        $id: UUID!
        $input: AddAutoGeneratedFileRevisionInput!
      ) {
        addAutoGeneratedFileRevision(id: $id, input: $input) {
          revisionNumber
        }
      }
    `);
  const commitDotfileSwitchDefault =
    useMutationWithPromise<ShellScriptEditModalDotfileSwitchDefaultMutation>(
      graphql`
        mutation ShellScriptEditModalDotfileSwitchDefaultMutation($id: UUID!) {
          switchDefaultAutoGeneratedFile(id: $id) {
            entityId
            isDefault
          }
        }
      `,
    );
  const [isSaving, setIsSaving] = useState(false);

  const fetchScript = () => {
    if (shellInfo === 'bootstrap') {
      fetchQuery<ShellScriptEditModalBootstrapQuery>(
        relayEnvironment,
        graphql`
          query ShellScriptEditModalBootstrapQuery {
            myBootstrapScripts(filter: { isDefault: true }, limit: 1) {
              items {
                fieldId
                latestRevision {
                  script
                }
              }
            }
          }
        `,
        {},
        { fetchPolicy: 'network-only' },
      )
        .toPromise()
        .then((response) => {
          const current = response?.myBootstrapScripts.items[0];
          setBootstrapScriptId(current?.fieldId ?? null);
          setScript(current?.latestRevision.script ?? '');
        })
        .catch((error) => {
          logger.error(error);
        });
    }
    if (shellInfo === 'userconfig') {
      fetchQuery<ShellScriptEditModalDotfilesQuery>(
        relayEnvironment,
        graphql`
          query ShellScriptEditModalDotfilesQuery {
            myAutoGeneratedFiles(
              filter: { scopeType: { equals: USER }, isDefault: true }
              limit: 100
            ) {
              items {
                entityId
                path
                latestRevision {
                  data
                  permission
                }
              }
            }
          }
        `,
        {},
        { fetchPolicy: 'network-only' },
      )
        .toPromise()
        .then((response) => {
          const files: Array<UserConfigScript> = (
            response?.myAutoGeneratedFiles.items ?? []
          ).map((file) => ({
            id: file.entityId,
            path: file.path,
            permission: file.latestRevision.permission,
            data: file.latestRevision.data,
          }));
          const defaultScript = _.find(files, { path: rcfileNames });
          setScript(defaultScript?.data || '');
          setUserConfigScript(files);
        })
        .catch((error) => {
          logger.error(error);
        });
    }
  };

  const fetchScriptEffectEvent = useEffectEvent(fetchScript);
  useEffect(() => {
    fetchScriptEffectEvent();
  }, [shellInfo]);

  const saveBootstrapScript = async (nextScript: string) => {
    if (bootstrapScriptId) {
      await commitBootstrapRevise({
        id: bootstrapScriptId,
        input: { script: nextScript },
      });
    } else {
      // A new script is not the default one; make it the one that is used.
      const created = await commitBootstrapCreate({
        input: { userId: currentUserId, script: nextScript },
      });
      await commitBootstrapSwitchDefault({
        id: created.createBootstrapScript.fieldId,
      });
    }
  };

  const run = async (task: () => Promise<void>, onSuccess: () => void) => {
    setIsSaving(true);
    try {
      await task();
      onSuccess();
    } catch (error) {
      message.error(getErrorMessage(error));
      logger.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const saveScript = ({ closeAfter = true } = {}) => {
    if (shellInfo === 'bootstrap') {
      if (!script) {
        message.error(t('userSettings.BootstrapScriptEmpty'));
        return;
      }
      run(
        () => saveBootstrapScript(script),
        () => {
          message.success(t('userSettings.BootstrapScriptUpdated'));
          if (closeAfter) {
            onRequestClose();
          } else {
            fetchScript();
          }
        },
      );
    }

    if (shellInfo === 'userconfig') {
      const existing = _.find(userConfigScript, { path: rcfileNames });
      const isNew = !existing;
      run(
        async () => {
          if (existing) {
            await commitDotfileRevise({
              id: existing.id,
              input: { data: script, permission: existing.permission },
            });
          } else {
            const created = await commitDotfileCreate({
              input: {
                scope: { type: 'USER', id: currentUserId },
                path: rcfileNames,
                permission: DEFAULT_RC_FILE_PERMISSION,
                data: script,
              },
            });
            // A new file is not the default one; make it the one that is used.
            await commitDotfileSwitchDefault({
              id: created.createAutoGeneratedFile.entityId,
            });
          }
        },
        () => {
          message.success(
            t(
              isNew
                ? 'userSettings.DescScriptCreated'
                : 'userSettings.DescScriptUpdated',
            ),
          );
          if (closeAfter) {
            onRequestClose();
          } else {
            fetchScript();
          }
        },
      );
    }
  };

  const deleteScript = () => {
    if (shellInfo === 'bootstrap') {
      // The default script cannot be purged; unset it first.
      run(
        async () => {
          if (bootstrapScriptId) {
            await commitBootstrapUnsetDefault({ id: bootstrapScriptId });
            await commitBootstrapPurge({ id: bootstrapScriptId });
          }
        },
        () => {
          message.success(t('userSettings.BootstrapScriptDeleted'));
          onRequestClose();
        },
      );
    }
  };

  return (
    <BAIModal
      width={800}
      title={
        shellInfo === 'bootstrap'
          ? t('userSettings.EditBootstrapScript')
          : t('userSettings.EditUserConfigScript')
      }
      onCancel={() => onRequestClose()}
      okText={t('button.Save')}
      confirmLoading={isSaving}
      footer={
        <BAIFlex justify="between" style={{ width: '100%' }}>
          <BAIFlex>
            <ButtonGroup label={t('button.Reset')}>
              {/* TODO(needs-backend): the server refuses to purge the default rc
                  file and v2 has no way to unset the default. */}
              <IconButton
                icon={<Trash2 size="1em" />}
                label={t('button.Delete')}
                tooltip={
                  shellInfo === 'userconfig'
                    ? t('userSettings.RcFileCannotBeDeleted')
                    : t('button.Delete')
                }
                isDisabled={shellInfo === 'userconfig'}
                variant="destructive"
                onClick={() => {
                  setIsDeleteConfirmOpen(true);
                }}
              />
              {/* PILOT-DECISION: antd's `Popconfirm` wrapping a single-item
                  `Dropdown` (menu -> confirm, both anchored to one chevron
                  trigger) collapses into one confirm popover directly on the
                  chevron — a one-item menu behind a confirm dialog is pure
                  indirection (simplicity policy, same precedent as
                  SettingItem.tsx's Reset control). */}
              <BAIPopconfirm
                title={t('dialog.title.LetsDouble-Check')}
                description={t('dialog.ask.DoYouWantToResetChanges')}
                isDanger
                onConfirm={() => {
                  setScript('');
                }}
              >
                <IconButton
                  icon={<ChevronDown size="1em" />}
                  label={t('button.Reset')}
                  tooltip={t('button.Reset')}
                  variant="destructive"
                />
              </BAIPopconfirm>
            </ButtonGroup>
          </BAIFlex>
          <BAIFlex gap={'sm'}>
            <Button
              key="cancel"
              variant="secondary"
              label={t('button.Cancel')}
              onClick={() => onRequestClose()}
              width="fit-content"
            />
            <ButtonGroup label={t('button.SaveAndClose')}>
              <Button
                key="submit"
                variant="primary"
                label={t('button.SaveAndClose')}
                onClick={() => {
                  saveScript();
                }}
              />
              <DropdownMenu
                button={{
                  icon: <ChevronDown size="1em" />,
                  isIconOnly: true,
                  label: t('button.MoreSaveOptions', 'More save options'),
                  variant: 'primary',
                }}
                hasChevron={false}
                items={[
                  {
                    label: t('button.SaveWithoutClose'),
                    onClick: () => saveScript({ closeAfter: false }),
                  },
                ]}
              />
            </ButtonGroup>
          </BAIFlex>
        </BAIFlex>
      }
      {...modalProps}
    >
      <BAIFlex direction="column" align="stretch" gap={'sm'}>
        {shellInfo === 'bootstrap' && (
          <Text>{t('userSettings.BootstrapScriptDescription')}</Text>
        )}
        {shellInfo === 'userconfig' && (
          // Not a bound Form field (no `name` — the antd original didn't
          // give it one either, driving `rcfileNames`/`script` state by
          // hand); `BAIFormItem` here is purely the label layout.
          <BAIFormItem
            style={{
              marginBottom: 0,
            }}
            label={t('userSettings.UserConfigScript')}
          >
            <BAISelect
              showSearch={false}
              aria-label={t('userSettings.UserConfigScript')}
              value={rcfileNames}
              options={[
                '.bashrc',
                '.zshrc',
                '.tmux.conf.local',
                '.vimrc',
                '.Renviron',
              ].map((value) => ({ value, label: value }))}
              onChange={(value) => {
                const selectedScript = _.find(userConfigScript, {
                  path: value,
                });
                setScript(selectedScript?.data || '');
                setRcfileNames(value);
              }}
              style={{ width: 200 }}
            />
          </BAIFormItem>
        )}
        <BAICodeEditor
          label={t('general.ShellScript')}
          onChange={(value) => setScript(value)}
          language="sh"
          editable
          value={script}
        />
      </BAIFlex>
      <BAIDeleteConfirmModal
        open={isDeleteConfirmOpen}
        title={t('dialog.title.LetsDouble-Check')}
        target={t('general.ShellScript')}
        items={[
          {
            key: shellInfo ?? '',
            label: shellInfo === 'bootstrap' ? t('button.Delete') : rcfileNames,
          },
        ]}
        confirmText={
          shellInfo === 'bootstrap' ? t('button.Delete') : rcfileNames
        }
        requireConfirmInput
        inputProps={{
          placeholder:
            shellInfo === 'bootstrap' ? t('button.Delete') : rcfileNames,
        }}
        onOk={() => {
          setIsDeleteConfirmOpen(false);
          deleteScript();
        }}
        onCancel={() => setIsDeleteConfirmOpen(false)}
      />
    </BAIModal>
  );
};

export default ShellScriptEditModal;

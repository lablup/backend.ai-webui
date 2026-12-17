/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.

 Ticket 16 — rebuilt on Astryx. antd `Typography.Text/Title editable` is
 verdict NONE in MAPPING.md §3.4 (`editable` ×2 → self-build), so the edit
 affordance is hand-rolled: display text (Astryx `Text`/`Heading`) plus a
 pencil `IconButton`, switching to the form engine (self-hosted since
 ticket 34) with an Astryx `TextInput` while editing.

 PILOT-DECISIONs:
 - The antd `editable` config object (`triggerType`, custom icons) collapses
   to a boolean `editable` prop + a pencil trigger; the only live consumer
   (`FolderExplorerHeaderV2`) used `triggerType: ['icon', 'text']`, which the
   pencil button covers (clicking the text itself no longer starts editing —
   the affordance is the button).
 - antd `Input suffix` (the corner-down-left glyph) and `count={{max, show}}`
   have no Astryx `TextInput` equivalent (§3.6) and are dropped; max-length
   enforcement stays in the validation rules.
 - `component`/`GetProps` polymorphism is replaced by `variant: 'text'|'title'`.
*/
import { EditableVFolderNameV2Fragment$key } from '../__generated__/EditableVFolderNameV2Fragment.graphql';
import { EditableVFolderNameV2RenameMutation } from '../__generated__/EditableVFolderNameV2RenameMutation.graphql';
import { App } from '../app-shim';
// Ticket 34: `Form` is the self-hosted engine; `Form.Item` IS BAIFormItem.
import { Form } from '../form-engine';
import { isDeletedCategory } from '../helper/vfolderStatus';
import { useWebUINavigate } from '../hooks';
import { useCurrentUserInfo } from '../hooks/backendai';
import { useCurrentUserProjectRoles } from '../hooks/useCurrentUserProjectRoles';
import { ProjectContextOrNull } from '../types/projectContext';
import BAIFormItem from './BAIFormItem';
import { useFolderExplorerOpener } from './FolderExplorerOpener';
import { IconButton } from '@lablup/ui-common/IconButton';
import { Link } from '@lablup/ui-common/Link';
import { HStack } from '@lablup/ui-common/Stack';
import { Heading, Text } from '@lablup/ui-common/Text';
import { BAITextInput, useErrorMessageResolver } from 'backend.ai-ui';
import { PencilIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { graphql, useFragment, useMutation } from 'react-relay';

interface EditableVFolderNameV2Props {
  vfolderNodeFrgmt: EditableVFolderNameV2Fragment$key;
  /**
   * Explicit project prop contract (ADR-0001, FR-3413): the project context
   * the page decided on, compared against the folder's ownership project for
   * the rename gate. With `null` (super-admin pages) the project-membership
   * branch simply doesn't match — the folder owner and super admins keep
   * their rename power. Never reads the ambient current project.
   */
  project: ProjectContextOrNull;
  enableLink?: boolean;
  /** `'title'` renders an Astryx `Heading level={3}`; `'text'` a body `Text`. */
  variant?: 'text' | 'title';
  editable?: boolean;
  onEditEnd?: () => void;
  onEditStart?: () => void;
  style?: React.CSSProperties;
}

const EditableVFolderNameV2: React.FC<EditableVFolderNameV2Props> = ({
  vfolderNodeFrgmt,
  project,
  enableLink = true,
  variant = 'text',
  editable = false,
  onEditEnd,
  onEditStart,
  style,
}) => {
  'use memo';
  const vfolderNode = useFragment(
    graphql`
      fragment EditableVFolderNameV2Fragment on VFolder {
        id
        entityId
        state
        name
        projectId
        project {
          type
          creatorId
        }
      }
    `,
    vfolderNodeFrgmt,
  );
  const [optimisticName, setOptimisticName] = useState(vfolderNode.name);
  const [userInfo] = useCurrentUserInfo();
  // Not `useEffectiveAdminRole` — it resolves its target from the ambient
  // project, which this contract must not depend on.
  const { isSuperAdmin } = useCurrentUserProjectRoles();
  // The answer is the folder itself, so the store patches the name.
  const [commitRename, isRenaming] =
    useMutation<EditableVFolderNameV2RenameMutation>(graphql`
      mutation EditableVFolderNameV2RenameMutation(
        $id: UUID!
        $input: UpdateVFolderInput!
      ) {
        updateVFolder(id: $id, input: $input) {
          id
          name
        }
      }
    `);

  const { t } = useTranslation();
  const { message } = App.useApp();
  const { getErrorMessage } = useErrorMessageResolver();
  const { generateFolderPath } = useFolderExplorerOpener();
  const navigate = useWebUINavigate();
  const [isEditing, setIsEditing] = useState(false);

  // Rename is allowed for the folder owner, super admins (any project —
  // their power must not flicker with header state), or members of the
  // page-decided project when the folder belongs to that project. With
  // `project === null` the membership branch never matches.
  const isEditingAllowed =
    editable &&
    ((vfolderNode.project?.type === 'PERSONAL' &&
      userInfo.uuid === vfolderNode.project.creatorId) ||
      isSuperAdmin ||
      (project !== null && project.id === vfolderNode.projectId)) &&
    !isDeletedCategory(vfolderNode.state);

  const isPendingRenameMutation =
    isRenaming || optimisticName !== vfolderNode.name;

  const displayedName = isPendingRenameMutation
    ? optimisticName
    : vfolderNode.name;
  const folderPath = generateFolderPath(vfolderNode.entityId);

  const nameNode =
    variant === 'title' ? (
      <Heading level={3} maxLines={1}>
        {displayedName}
      </Heading>
    ) : (
      <Text
        maxLines={1}
        hasTruncateTooltip
        color={isPendingRenameMutation ? 'secondary' : undefined}
      >
        {displayedName}
      </Text>
    );

  const stopEditing = () => {
    setIsEditing(false);
    onEditEnd?.();
  };

  return (
    <>
      {(!isEditing || isPendingRenameMutation) && (
        <HStack gap={1} align="center" style={{ minWidth: 0, ...style }}>
          {enableLink ? (
            <Link
              href={`${folderPath.pathname}?${folderPath.search}`}
              onClick={(e: React.MouseEvent) => {
                e.preventDefault();
                navigate(folderPath);
              }}
              style={{ minWidth: 0 }}
            >
              {nameNode}
            </Link>
          ) : (
            nameNode
          )}
          {isEditingAllowed && !isPendingRenameMutation ? (
            <IconButton
              label={t('button.Edit')}
              tooltip={t('button.Edit')}
              icon={<PencilIcon />}
              size="sm"
              variant="ghost"
              onClick={() => {
                setIsEditing(true);
                onEditStart?.();
              }}
            />
          ) : null}
        </HStack>
      )}
      {isEditing && !isPendingRenameMutation && (
        <Form
          onFinish={(values) => {
            stopEditing();
            if (values.vfolderName === vfolderNode.name) {
              return;
            }
            setOptimisticName(values.vfolderName);
            const handleError = (error: Error) => {
              message.error(getErrorMessage(error));
              setOptimisticName(vfolderNode.name);
            };
            commitRename({
              variables: {
                id: vfolderNode.entityId,
                input: { name: values.vfolderName },
              },
              onCompleted: (_data, errors) => {
                if (errors && errors.length > 0) {
                  handleError(new Error(errors[0]?.message ?? ''));
                  return;
                }
                message.success(t('data.folders.FileRenamed'));
              },
              onError: handleError,
            });
          }}
          initialValues={{
            vfolderName: vfolderNode.name,
          }}
          style={{
            flex: 1,
          }}
        >
          {/* Escape cancels editing; keydown bubbles from the TextInput. */}
          <span
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                stopEditing();
              }
            }}
          >
            <BAIFormItem
              name="vfolderName"
              rules={[
                {
                  max: 64,
                  message: t('data.FolderNameTooLong'),
                  type: 'string',
                },
                {
                  required: true,
                  message: t('data.FolderNameRequired'),
                },
                {
                  pattern: /^[a-zA-Z0-9-_.]+$/,
                  message: t('data.AllowsLettersNumbersAnd-_Dot'),
                },
              ]}
              style={{
                margin: 0,
              }}
            >
              <BAITextInput aria-label={t('data.Foldername')} hasAutoFocus />
            </BAIFormItem>
          </span>
        </Form>
      )}
    </>
  );
};

export default EditableVFolderNameV2;

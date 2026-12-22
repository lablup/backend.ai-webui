/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import './SettingItem.css';
import { Banner } from '@lablup/ui-common/Banner';
import { IconButton } from '@lablup/ui-common/IconButton';
import type { SelectorOptionData } from '@lablup/ui-common/Selector';
import { StatusDot } from '@lablup/ui-common/StatusDot';
import { Text } from '@lablup/ui-common/Text';
import {
  BAICheckboxInput,
  BAIFlex,
  BAIModal,
  BAISelect,
  useToggle,
} from 'backend.ai-ui';
import { t } from 'i18next';
import { Settings } from 'lucide-react';
import React, {
  ReactElement,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react';

type BaseSettingItemProps = {
  'data-testid'?: string;
  title: string;
  description?: string | ReactElement;
  children?: ReactNode;
  showResetButton?: boolean;
  onReset?: () => void;
  /** Set by `SettingList` for the item a `?setting=` deep link addresses. */
  isArrivalTarget?: boolean;
};

type CheckboxSettingItemProps = BaseSettingItemProps & {
  type: 'checkbox';
  defaultValue?: boolean;
  value?: boolean;
  onChange?: (value?: boolean) => void;
  checkboxProps?: { disabled?: boolean };
  selectProps?: never;
};

/** Re-exported so callers can build option lists without importing Astryx directly. */
export type SettingSelectOption = SelectorOptionData;

type SelectSettingItemProps = BaseSettingItemProps & {
  type: 'select';
  defaultValue?: string;
  value?: string;
  onChange?: (value?: string) => void;
  // The `BAISelectProps` fields this area's call sites pass.
  selectProps?: {
    options: SettingSelectOption[];
    showSearch?: boolean;
    disabled?: boolean;
    loading?: boolean;
  };
  checkboxProps?: never;
};

type CustomSettingItemProps = BaseSettingItemProps & {
  type: 'custom';
  defaultValue?: any;
  value?: any;
  onChange?: (value?: any) => void;
  selectProps?: never;
  checkboxProps?: never;
};

export type SettingItemProps =
  CheckboxSettingItemProps | SelectSettingItemProps | CustomSettingItemProps;

const SettingItem: React.FC<SettingItemProps> = ({
  'data-testid': dataTestId,
  type,
  title,
  description,
  children,
  defaultValue,
  value,
  onChange,
  onReset,
  selectProps,
  checkboxProps,
  showResetButton = true,
  isArrivalTarget = false,
}) => {
  'use memo';

  const rootRef = useRef<HTMLDivElement>(null);
  const [isRowHovered, setIsRowHovered] = useState(false);

  useEffect(() => {
    if (isArrivalTarget) rootRef.current?.scrollIntoView({ block: 'center' });
  }, [isArrivalTarget]);
  const [isOpenResetChangesModal, { toggle: setIsOpenResetChangesModal }] =
    useToggle(false);

  const resetItem = () => {
    if (onReset) {
      onReset();
    } else if (isEnabled && onChange) {
      onChange(defaultValue);
    }
  };

  const isEnabled =
    (type === 'select' && !selectProps?.disabled) ||
    (type === 'checkbox' && !checkboxProps?.disabled) ||
    type === 'custom';

  return (
    <BAIFlex
      ref={rootRef}
      data-testid={dataTestId}
      className="bai-setting-item"
      data-arrival={isArrivalTarget || undefined}
      direction="column"
      align="stretch"
      gap={'xxs'}
      onMouseEnter={() => setIsRowHovered(true)}
      onMouseLeave={() => setIsRowHovered(false)}
    >
      <BAIFlex direction="row" gap={'xxs'}>
        <BAIFlex gap="xxs" align="center">
          <Text weight="semibold">{title}</Text>
          {isEnabled &&
            value !== undefined &&
            value !== null &&
            defaultValue !== value && (
              <StatusDot
                variant="warning"
                label={t('settings.ChangedFromDefault', 'Changed from default')}
              />
            )}
          {isEnabled && showResetButton && (
            <IconButton
              icon={<Settings size="1em" />}
              label={t('button.Reset')}
              tooltip={t('button.Reset')}
              variant="ghost"
              size="sm"
              style={{
                opacity: isRowHovered ? 1 : 0,
                transition: 'opacity 0.2s ease-in-out',
              }}
              onClick={() => setIsOpenResetChangesModal()}
            />
          )}
        </BAIFlex>
      </BAIFlex>
      {type === 'custom' && (
        <BAIFlex
          direction="column"
          gap="xs"
          align="start"
          style={{ width: '100%' }}
        >
          {description && <Text display="block">{description}</Text>}
          {children}
        </BAIFlex>
      )}
      {type === 'checkbox' && (
        <BAIFlex direction="row" gap="sm" align="start">
          <BAICheckboxInput
            aria-label={title}
            value={!!value}
            disabled={checkboxProps?.disabled}
            onChange={(checked) => onChange?.(checked)}
          />
          {description && (
            <Text
              color={checkboxProps?.disabled ? 'disabled' : 'primary'}
              display="block"
            >
              {description}
            </Text>
          )}
        </BAIFlex>
      )}
      {type === 'select' && (
        <BAIFlex direction="column" gap="xs" align="start">
          {description && (
            <Text
              color={selectProps?.disabled ? 'disabled' : 'primary'}
              display="block"
            >
              {description}
            </Text>
          )}
          <BAISelect
            aria-label={title}
            options={selectProps?.options ?? []}
            showSearch={!!selectProps?.showSearch}
            disabled={selectProps?.disabled}
            loading={selectProps?.loading}
            value={value}
            style={{ width: 'fit-content' }}
            onChange={(nextValue) => onChange?.(nextValue)}
          />
        </BAIFlex>
      )}
      <BAIModal
        open={isOpenResetChangesModal}
        title={t('dialog.ask.DoYouWantToResetChanges')}
        okText={t('button.Reset')}
        okButtonProps={{ danger: true }}
        onOk={() => {
          resetItem();
          setIsOpenResetChangesModal();
        }}
        cancelText={t('button.Cancel')}
        onCancel={() => setIsOpenResetChangesModal()}
      >
        <Banner
          role="alert"
          status="warning"
          title={t('dialog.warning.CannotBeUndone')}
        />
      </BAIModal>
    </BAIFlex>
  );
};

export default SettingItem;

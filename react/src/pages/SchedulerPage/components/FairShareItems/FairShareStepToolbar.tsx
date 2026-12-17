/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import AutoUpdateFetchKeyButton, {
  LONG_AUTO_UPDATE_DELAY_OPTIONS,
} from '../../../../components/AutoUpdateFetchKeyButton';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { useTheme } from '@lablup/ui-common/theme';
import {
  BAIButton,
  BAIFlex,
  BAIGraphQLPropertyFilter,
  BAIGraphQLPropertyFilterProps,
  BAISelectionLabel,
} from 'backend.ai-ui';
import { ChartNoAxesCombined, SquarePenIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FairShareStepToolbarProps {
  // The v2 fair share searches have no condition on a name or a status, so
  // only the resource group step passes a filter.
  filterProperties?: BAIGraphQLPropertyFilterProps['filterProperties'];
  filterValue?: BAIGraphQLPropertyFilterProps['value'];
  onChangeFilter?: BAIGraphQLPropertyFilterProps['onChange'];
  fetchKeyLoading: boolean;
  onRefresh: () => void;
  // Selection actions are only rendered when `selection` is provided; the
  // resource-group step reuses this toolbar without any selection support.
  selection?: {
    selectedCount: number;
    onClearSelection: () => void;
    onShowUsage: () => void;
    onBulkEdit: () => void;
  };
}

const FairShareStepToolbar: React.FC<FairShareStepToolbarProps> = ({
  filterProperties,
  filterValue,
  onChangeFilter,
  fetchKeyLoading,
  onRefresh,
  selection,
}) => {
  'use memo';

  const { t } = useTranslation();
  const { token } = useTheme();

  return (
    <BAIFlex justify="between" align="center" wrap="wrap" gap="sm">
      {filterProperties ? (
        <BAIGraphQLPropertyFilter
          filterProperties={filterProperties}
          value={filterValue}
          onChange={onChangeFilter}
        />
      ) : (
        <span />
      )}
      <BAIFlex gap="xs">
        {selection && selection.selectedCount > 0 && (
          <>
            <BAISelectionLabel
              count={selection.selectedCount}
              onClearSelection={selection.onClearSelection}
            />
            <Tooltip
              content={t('general.ShowUsageGraph')}
              placement="above"
              alignment="start"
            >
              <BAIButton
                icon={
                  <ChartNoAxesCombined
                    style={{ color: token('--color-info') }}
                  />
                }
                onClick={selection.onShowUsage}
              />
            </Tooltip>
            <Tooltip
              content={t('general.BulkEdit')}
              placement="above"
              alignment="start"
            >
              <BAIButton
                icon={
                  <SquarePenIcon style={{ color: token('--color-info') }} />
                }
                onClick={selection.onBulkEdit}
              />
            </Tooltip>
          </>
        )}
        <AutoUpdateFetchKeyButton
          settingId="fair-share-list"
          autoUpdateDelayOptions={LONG_AUTO_UPDATE_DELAY_OPTIONS}
          loading={fetchKeyLoading}
          value=""
          onChange={onRefresh}
        />
      </BAIFlex>
    </BAIFlex>
  );
};

export default FairShareStepToolbar;

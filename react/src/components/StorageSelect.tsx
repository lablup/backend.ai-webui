/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { useSuspendedBackendaiClient } from '../hooks';
import { useSuspenseTanQuery } from '../hooks/reactQueryAlias';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import {
  BAIFlex,
  BAISelect,
  BAISelectProps,
  StorageUsageBadge,
  BAITextHighlighter,
  useControllableValue,
} from 'backend.ai-ui';
import * as _ from 'lodash-es';
import React, { useEffect, useEffectEvent } from 'react';
import { useTranslation } from 'react-i18next';

export type VolumeInfo = {
  id: string;
  backend: string;
  capabilities: string[];
  // `usage` is optional because `vfolder.list_hosts()` only attaches it for
  // hosts that can report capacity; `usage.percentage` is optional because
  // even a reporting host may omit the percentage.
  usage?: {
    percentage?: number;
  };
  sftp_scaling_groups: string[];
};

interface VHostInfo {
  default: string;
  allowed: Array<string>;
  volume_info?: {
    [key: string]: VolumeInfo;
  };
}

interface Props extends Omit<BAISelectProps, 'value' | 'onChange'> {
  autoSelectType?: 'usage' | 'default';
  showUsageStatus?: boolean;
  value?: string;
  onChange?: (v?: string, vInfo?: VolumeInfo) => void;
}
// TODO: forward a ref to the inner Select (React 19 accepts `ref` as a prop; no forwardRef needed)
const StorageSelect: React.FC<Props> = ({
  autoSelectType,
  showUsageStatus,
  value,
  onChange,
  defaultValue,
  showSearch,
  ...partialSelectProps
}) => {
  const { t } = useTranslation();

  const baiClient = useSuspendedBackendaiClient();

  const { data: vhostInfo, isLoading: isLoadingVhostInfo } =
    useSuspenseTanQuery<VHostInfo | null>({
      queryKey: ['vhostInfo'],
      queryFn: () => {
        return baiClient.vfolder.list_hosts();
      },
    });

  // An undefined `value` (or search value) leaves that state uncontrolled.
  const [controllableState, setControllableState] = useControllableValue(
    value === undefined
      ? { onChange, defaultValue }
      : { value, onChange, defaultValue },
  );
  const searchValue =
    typeof showSearch === 'boolean' ? undefined : showSearch?.searchValue;
  const onSearch =
    typeof showSearch === 'boolean' ? undefined : showSearch?.onSearch;
  const [controllableSearchValue, setControllableSearchValue] =
    useControllableValue(
      searchValue === undefined
        ? { onChange: onSearch }
        : { value: searchValue, onChange: onSearch },
    );
  const autoSelectStorageHost = useEffectEvent(() => {
    if (!autoSelectType || !vhostInfo) return; // Return early if vhostInfo is null
    let nextHost = vhostInfo?.default ?? vhostInfo?.allowed[0] ?? '';
    if (autoSelectType === 'usage') {
      const lowestUsageHost = _.minBy(
        _.map(vhostInfo?.allowed, (host) => ({
          host,
          volume_info: vhostInfo?.volume_info?.[host],
        })),
        'volume_info.usage.percentage',
      )?.host;
      nextHost = lowestUsageHost || nextHost;
    }
    setControllableState(nextHost, {
      id: nextHost,
      ...(vhostInfo?.volume_info?.[nextHost] || {}),
    });
  });

  useEffect(() => {
    autoSelectStorageHost();
  }, [vhostInfo]);
  return (
    <BAISelect
      placeholder={t('data.SelectStorageHost')}
      loading={isLoadingVhostInfo}
      popupMatchSelectWidth={false}
      value={controllableState}
      onChange={(host) => {
        setControllableState(host, {
          id: host,
          ...(vhostInfo?.volume_info?.[host] || {}),
        });
      }}
      showSearch={
        showSearch === false
          ? false
          : {
              ...(typeof showSearch === 'object' ? showSearch : {}),
              searchValue: controllableSearchValue,
              onSearch: setControllableSearchValue,
              filterOption: true,
            }
      }
      // BAISelect renders the rich option node on the trigger only for 'children'.
      optionLabelProp={showUsageStatus ? 'children' : 'value'}
      options={_.map(vhostInfo?.allowed, (host) => {
        const usagePercent = vhostInfo?.volume_info?.[host]?.usage?.percentage;
        const usageLabel =
          usagePercent === undefined
            ? t('data.usage.Unknown')
            : usagePercent < 70
              ? t('data.usage.Adequate')
              : usagePercent < 90
                ? t('data.usage.Caution')
                : t('data.usage.Insufficient');
        return {
          label: showUsageStatus ? (
            <BAIFlex align="center">
              {vhostInfo?.volume_info?.[host]?.usage && (
                <Tooltip
                  content={t('data.usage.HostStatusTooltip', {
                    status: usageLabel,
                  })}
                >
                  <StorageUsageBadge percent={usagePercent} />
                  {/* Use &nbsp; instead of Flex gap to fix Tooltip  */}
                  &nbsp;&nbsp;
                </Tooltip>
              )}
              <BAITextHighlighter keyword={controllableSearchValue}>
                {host}
              </BAITextHighlighter>
              {/* TODO: uncomment after implementing click action */}
              {/* <Button type="link" size="small" icon={<InfoCircleOutlined />} /> */}
            </BAIFlex>
          ) : (
            host
          ),
          value: host,
        };
      })}
      {...partialSelectProps}
    />
  );
};

export default StorageSelect;

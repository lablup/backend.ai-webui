/*
 to-astryx W2-D: antd `Typography.Text` -> Astryx `Text`;
 `type="secondary"` -> `color="secondary"` (MAPPING §3.4).
*/
import {
  convertToBinaryUnit,
  convertToDecimalUnit,
  formatNumber,
  SizeUnit,
} from '../helper';
import BAIFlex from './BAIFlex';
import { Text } from '@lablup/ui-common/Text';

interface BAINumberWithUnitProps {
  numberUnit: string;
  targetUnit: SizeUnit;
  unitType: 'binary' | 'decimal';
  postfix?: string;
  /**
   * Optional reference value rendered after the number as `number / compared`,
   * sharing the single trailing unit. The `/ compared` part is rendered in the
   * muted (secondary) text color — same as the unit — so it reads as a
   * reference next to the primary number.
   */
  comparedValue?: string;
}

const BAINumberWithUnit = ({
  numberUnit,
  targetUnit,
  unitType,
  postfix,
  comparedValue,
}: BAINumberWithUnitProps) => {
  'use memo';
  const convertedByTargetUnit =
    unitType === 'binary'
      ? convertToBinaryUnit(numberUnit, targetUnit, 2, true)
      : convertToDecimalUnit(numberUnit, targetUnit, 2, true);
  const convertedByAuto =
    unitType === 'binary'
      ? convertToBinaryUnit(numberUnit, 'auto', 2, true)
      : convertToDecimalUnit(numberUnit, 'auto', 2, true);
  const convertedComparedByTargetUnit =
    comparedValue === undefined
      ? undefined
      : unitType === 'binary'
        ? convertToBinaryUnit(comparedValue, targetUnit, 2, true)
        : convertToDecimalUnit(comparedValue, targetUnit, 2, true);
  const format = (converted: typeof convertedByTargetUnit) =>
    formatNumber(converted?.number ?? NaN);
  const primary = format(convertedByTargetUnit);
  // `0` or below the smallest shown step: name the amount in its own unit too.
  const isUnreadable = primary === '0' || primary.startsWith('<');
  return (
    <BAIFlex gap="xxs">
      <Text>
        {primary}
        {postfix && postfix}
      </Text>
      {convertedComparedByTargetUnit ? (
        <Text color="secondary">
          {`/ ${format(convertedComparedByTargetUnit)}`}
        </Text>
      ) : null}
      <Text color="secondary">
        {convertedByTargetUnit?.displayUnit}
        {isUnreadable &&
          format(convertedByAuto) !== '0' &&
          `(${format(convertedByAuto)} ${convertedByAuto?.displayUnit})`}
      </Text>
    </BAIFlex>
  );
};

export default BAINumberWithUnit;

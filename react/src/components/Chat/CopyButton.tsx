/**
 @license
 Copyright (c) 2015-2026 Lablup Inc. All rights reserved.
 */
import { Button, type ButtonProps } from '@lablup/ui-common/Button';
import { Tooltip } from '@lablup/ui-common/Tooltip';
import { CheckIcon, CopyIcon } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CopyToClipboard } from 'react-copy-to-clipboard';
import { useTranslation } from 'react-i18next';

interface CopyButtonProps extends Omit<
  ButtonProps,
  'icon' | 'label' | 'children' | 'isIconOnly'
> {
  copyable?: { text: string };
  defaultIcon?: React.ReactNode;
  /** Visible button text. Omit for an icon-only button. */
  children?: string;
}
const CopyButton: React.FC<CopyButtonProps> = ({
  copyable,
  defaultIcon,
  children,
  isDisabled,
  variant,
  ...props
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const { t } = useTranslation();

  const handleCopy = async () => {
    setIsCopied(true);
  };

  useEffect(() => {
    if (isCopied) {
      const timeout = setTimeout(() => {
        setIsCopied(false);
      }, 2000);
      return () => clearTimeout(timeout);
    }
  }, [isCopied]);

  const statusLabel = isCopied
    ? t('sourceCodeViewer.Copied')
    : t('sourceCodeViewer.Copy');
  const hasVisibleText = !!children;

  return (
    <Tooltip
      content={statusLabel}
      isEnabled={!isDisabled}
      isOpen={isCopied ? true : undefined}
    >
      <CopyToClipboard text={copyable?.text || ''} onCopy={handleCopy}>
        <Button
          label={hasVisibleText ? children : statusLabel}
          isIconOnly={!hasVisibleText}
          isDisabled={isDisabled}
          icon={isCopied ? <CheckIcon /> : (defaultIcon ?? <CopyIcon />)}
          variant={variant ?? (hasVisibleText ? 'secondary' : 'ghost')}
          {...props}
        />
      </CopyToClipboard>
    </Tooltip>
  );
};

export default CopyButton;

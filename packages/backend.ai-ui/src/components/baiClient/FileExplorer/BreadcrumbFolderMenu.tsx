import { localeCompare } from '../../../helper';
import { useBAIi18n } from '../../../hooks/useBAIi18n';
import BAITextInput from '../../BAITextInput';
import {
  DropdownMenu,
  type DropdownMenuOption,
} from '@lablup/ui-common/DropdownMenu';
import { Link } from '@lablup/ui-common/Link';
import * as _ from 'lodash-es';
import { ChevronDown, Folder } from 'lucide-react';
import { useState } from 'react';

export interface BreadcrumbFolderMenuProps {
  label: React.ReactNode;
  // Names of the sibling folders the menu lists.
  folderNames: Array<string>;
  onSelectFolder: (name: string) => void;
}

// A breadcrumb segment whose dropdown lists its sibling folders, sorted by
// name and filtered by a search field above the rows.
const BreadcrumbFolderMenu: React.FC<BreadcrumbFolderMenuProps> = ({
  label,
  folderNames,
  onSelectFolder,
}) => {
  'use memo';
  const { t } = useBAIi18n();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const keyword = search.trim().toLowerCase();
  const matchedNames = _.filter(folderNames, (name) =>
    name.toLowerCase().includes(keyword),
  ).sort(localeCompare);

  const selectFolder = (name: string) => {
    setIsOpen(false);
    setSearch('');
    onSelectFolder(name);
  };

  const items: Array<DropdownMenuOption> =
    matchedNames.length > 0
      ? matchedNames.map((name) => ({
          id: name,
          label: name,
          icon: <Folder size="1em" />,
          onClick: () => selectFolder(name),
        }))
      : [
          {
            id: 'no-match',
            label: t('comp:FileExplorer.NoMatchingFolders'),
            isDisabled: true,
          },
        ];

  return (
    <DropdownMenu
      isMenuOpen={isOpen}
      onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) setSearch('');
      }}
      menuMaxHeight={300}
      header={
        <BAITextInput
          type="search"
          size="sm"
          startIcon="search"
          aria-label={t('comp:FileExplorer.SearchFolders')}
          placeholder={t('comp:FileExplorer.SearchFolders')}
          value={search}
          onChange={setSearch}
          onEnter={() => {
            if (matchedNames[0] !== undefined) selectFolder(matchedNames[0]);
          }}
          hasAutoFocus
          autoComplete="off"
        />
      }
      items={items}
      renderTrigger={(triggerProps) => (
        <Link color="secondary" {...triggerProps}>
          {label}
          <ChevronDown size="0.75em" style={{ marginLeft: 4 }} />
        </Link>
      )}
    />
  );
};

export default BreadcrumbFolderMenu;

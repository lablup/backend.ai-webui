import { BAIProjectBulkEditModalFragment$key } from '../../__generated__/BAIProjectBulkEditModalFragment.graphql';
import { BAIModalProps } from '../BAIModal';
export interface BAIProjectBulkEditModalProps extends BAIModalProps {
    selectedProjectFragments: BAIProjectBulkEditModalFragment$key;
    /** Called after `onCancel` when some projects were saved, with their `id`s. */
    onCancelAfterPartialSave?: (savedProjectIds: Array<string>) => void;
}
declare const BAIProjectBulkEditModal: ({ selectedProjectFragments, onCancelAfterPartialSave, ...tableProps }: BAIProjectBulkEditModalProps) => import("react").JSX.Element;
export default BAIProjectBulkEditModal;

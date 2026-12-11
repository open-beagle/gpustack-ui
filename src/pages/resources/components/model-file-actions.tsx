import DropdownButtons from '@/components/drop-down-buttons';
import { modelFileActions } from '@/pages/llmodels/config/button-actions';
import { useRef, useState } from 'react';
import { pauseDownloadModelFile, resumeDownloadModelFile } from '../apis';
import { getModelFileActionKeys } from '../config/model-file-actions';
import { ModelFile } from '../config/types';

const ModelFileActions = ({
  record,
  onSelect,
  onSuccess,
  onError
}: {
  record: ModelFile;
  onSelect: (action: string) => void;
  onSuccess: () => Promise<void>;
  onError: () => void;
}) => {
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const keys = getModelFileActionKeys(record.state);
  const actions = modelFileActions
    .filter((item) => keys.includes(item.key))
    .map((item) => ({
      ...item,
      disabled:
        (item.key === 'deploy' && record.worker_available === false) ||
        (pending && (item.key === 'pause' || item.key === 'resume'))
    }));

  const select = async (action: string) => {
    if (action !== 'pause' && action !== 'resume') {
      onSelect(action);
      return;
    }
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    try {
      await (action === 'pause'
        ? pauseDownloadModelFile(record.id)
        : resumeDownloadModelFile(record.id));
      await onSuccess();
    } catch {
      onError();
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  };

  return (
    <DropdownButtons
      items={actions}
      onSelect={(action) => void select(action)}
    />
  );
};

export default ModelFileActions;

import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getModelFileActionKeys } from '../config/model-file-actions';
import ModelFileActions from './model-file-actions';

const api = vi.hoisted(() => ({
  pauseDownloadModelFile: vi.fn(),
  resumeDownloadModelFile: vi.fn()
}));

vi.mock('../apis', () => api);
vi.mock('@/pages/llmodels/config/button-actions', () => ({
  modelFileActions: [
    { key: 'pause', label: 'pause' },
    { key: 'resume', label: 'resume' },
    { key: 'deploy', label: 'deploy' },
    { key: 'delete', label: 'delete' }
  ]
}));
vi.mock('@/components/drop-down-buttons', () => ({
  default: ({ items, onSelect }: any) => (
    <div>
      {items.map((item: any) => (
        <button
          key={item.key}
          disabled={item.disabled}
          onClick={() => onSelect(item.key)}
        >
          {item.key}
        </button>
      ))}
    </div>
  )
}));

describe('模型文件下载操作', () => {
  beforeEach(() => vi.clearAllMocks());

  it('下载中只提供暂停和删除', () => {
    expect(getModelFileActionKeys('downloading')).toEqual(['pause', 'delete']);
  });

  it('已暂停和失败都提供继续下载和删除', () => {
    expect(getModelFileActionKeys('paused')).toEqual(['resume', 'delete']);
    expect(getModelFileActionKeys('error')).toEqual(['resume', 'delete']);
  });

  it('已完成保留部署和删除', () => {
    expect(getModelFileActionKeys('ready')).toEqual(['deploy', 'delete']);
  });

  it('暂停请求完成前忽略重复点击', async () => {
    let resolvePause!: () => void;
    api.pauseDownloadModelFile.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolvePause = resolve;
        })
    );
    const onSuccess = vi.fn(async () => undefined);
    render(
      <ModelFileActions
        record={{ id: 7, state: 'downloading' } as any}
        onSelect={vi.fn()}
        onSuccess={onSuccess}
        onError={vi.fn()}
      />
    );

    const pause = screen.getByRole('button', { name: 'pause' });
    fireEvent.click(pause);
    fireEvent.click(pause);
    expect(api.pauseDownloadModelFile).toHaveBeenCalledTimes(1);

    resolvePause();
    await vi.waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });
});

import { ModelfileStateMap } from '.';

export const getModelFileActionKeys = (state: string) => {
  if (state === ModelfileStateMap.Ready) return ['deploy', 'delete'];
  if (state === ModelfileStateMap.Downloading) return ['pause', 'delete'];
  if ([ModelfileStateMap.Paused, ModelfileStateMap.Error].includes(state)) {
    return ['resume', 'delete'];
  }
  return ['delete'];
};

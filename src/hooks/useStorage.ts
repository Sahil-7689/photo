import { saveData, getData, removeData, KeyType } from '../utils/storage';

export function useStorage() {
  return {
    save: saveData,
    get: getData,
    remove: removeData,
  };
}
export type { KeyType };

import { loadMyLinkCodes, saveMyLinkCode } from './my-links-storage';

const STORAGE_KEY = 'linkly.my-links';

describe('my links storage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.removeItem(STORAGE_KEY);
  });

  it('returns no codes when nothing was stored', () => {
    expect(loadMyLinkCodes()).toEqual([]);
  });

  it('returns no codes when the stored value is not valid JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{roto');

    expect(loadMyLinkCodes()).toEqual([]);
  });

  it('stores the newest code first', () => {
    saveMyLinkCode('first');
    saveMyLinkCode('second');

    expect(loadMyLinkCodes()).toEqual(['second', 'first']);
  });

  it('does not store the same code twice', () => {
    saveMyLinkCode('aB3xQ');
    saveMyLinkCode('aB3xQ');

    expect(loadMyLinkCodes()).toEqual(['aB3xQ']);
  });

  it('ignores storage failures because the link exists anyway', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => saveMyLinkCode('aB3xQ')).not.toThrow();
  });
});

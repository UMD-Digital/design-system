import { assets } from 'atomic';
import '../test-helpers/setup';

jest.mock('atomic', () => {
  const createModel = () => ({
    element: document.createElement('div'),
    styles: '',
  });

  return {
    assets: {
      image: { background: jest.fn(createModel) },
      video: { observedAutoPlay: jest.fn(createModel) },
    },
    textLockup: { large: jest.fn(createModel) },
  };
});

jest.mock('@universityofmaryland/web-utilities-library/accessibility', () => ({
  isPreferredReducedMotion: jest.fn(() => false),
}));

jest.mock('@universityofmaryland/web-utilities-library/styles', () => ({
  withViewTimelineAnimation: jest.fn((styles) => styles),
}));

Object.defineProperty(window, 'CSS', {
  value: { supports: jest.fn(() => true) },
  configurable: true,
});

const {
  createCompositeHeroGrid,
} = require('../../../source/composite/hero/custom/grid');

const observedAutoPlay = jest.mocked(assets.video.observedAutoPlay);

const createImages = (count: number) =>
  Array.from({ length: count }, () => document.createElement('img'));

describe('Hero Grid — center video', () => {
  beforeEach(() => {
    observedAutoPlay.mockClear();
  });

  it('fills its grid row instead of forcing a square video', () => {
    createCompositeHeroGrid({
      corners: [
        { images: createImages(3), isCornerLeft: true },
        { images: createImages(3), isCornerLeft: false },
      ],
      center: {
        images: createImages(2),
        video: document.createElement('video'),
      },
    });

    const { customStyles } = observedAutoPlay.mock.calls[0][0];

    if (customStyles === undefined) {
      throw new Error('Video wrapper styles were not provided');
    }

    expect(customStyles).toMatchObject({ width: '100%', height: '100%' });
    expect(customStyles).not.toHaveProperty('aspectRatio');
  });
});

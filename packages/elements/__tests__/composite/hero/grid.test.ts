import { ElementBuilder } from '@universityofmaryland/web-builder-library';
import { assets } from 'atomic';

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

const createHeroGrid = (props = {}) =>
  createCompositeHeroGrid({
    ...props,
    corners: [
      { images: createImages(3), isCornerLeft: true },
      { images: createImages(3), isCornerLeft: false },
    ],
    center: {
      images: createImages(2),
      video: document.createElement('video'),
    },
  });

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

describe('Hero Grid — columns', () => {
  it('sizes columns with fr so the gaps do not overflow the page', () => {
    const withStyles = jest.spyOn(ElementBuilder.prototype, 'withStyles');

    const heroGrid = createHeroGrid();

    const layoutIndex = withStyles.mock.contexts.findIndex((builder: any) =>
      builder.classNames.has('hero-grid-layout'),
    );

    if (layoutIndex === -1) {
      throw new Error('Grid layout styles were not provided');
    }

    const [layoutStyles] = withStyles.mock.calls[layoutIndex];

    expect(layoutStyles.element.gridTemplateColumns).toBe('1fr 2fr 1fr');
    expect(heroGrid.styles).toContain('grid-template-columns: 1fr 3fr 1fr');
    expect(heroGrid.styles).toContain('grid-template-columns: 0fr 1fr 0fr');

    withStyles.mockRestore();
  });
});

describe('Hero Grid — text container', () => {
  it('lets clicks pass through the empty wrappers but keeps the text interactive', () => {
    const withStyles = jest.spyOn(ElementBuilder.prototype, 'withStyles');

    createHeroGrid({ headline: document.createElement('h1') });

    const textContainerIndex = withStyles.mock.contexts.findIndex(
      (builder: any) => builder.classNames.has('hero-expand-text-container'),
    );
    const lockCall = withStyles.mock.calls.find(
      ([styles]) => styles.element && styles.element['& > *'],
    );

    if (textContainerIndex === -1 || lockCall === undefined) {
      throw new Error('Text container styles were not provided');
    }

    const [textContainerStyles] = withStyles.mock.calls[textContainerIndex];
    const [lockStyles] = lockCall;

    expect(textContainerStyles.element.pointerEvents).toBe('none');
    expect(lockStyles.element['& > *']).toEqual({ pointerEvents: 'auto' });

    withStyles.mockRestore();
  });
});

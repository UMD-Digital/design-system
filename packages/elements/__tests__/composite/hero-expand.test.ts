import { ElementBuilder } from '@universityofmaryland/web-builder-library';

jest.mock('atomic', () => ({
  assets: {
    image: {
      background: jest.fn(() => ({
        element: document.createElement('div'),
        styles: '',
      })),
    },
  },
}));

jest.mock('@universityofmaryland/web-utilities-library/styles', () => ({
  withViewTimelineAnimation: (styles: object) => ({ animated: styles }),
}));

const {
  createCompositeHeroExpand,
} = require('../../source/composite/hero/custom/expand');

describe('Hero Expand — text taller than the screen', () => {
  let withStyles: jest.SpyInstance;
  let styles: string;

  const getStyles = (className: string) => {
    const index = withStyles.mock.contexts.findIndex((builder: any) =>
      builder.classNames.has(className),
    );
    return withStyles.mock.calls[index][0].element;
  };

  beforeEach(() => {
    withStyles = jest.spyOn(ElementBuilder.prototype, 'withStyles');
    styles = createCompositeHeroExpand({
      image: document.createElement('img'),
      headline: document.createElement('h1'),
    }).styles;
  });

  afterEach(() => {
    withStyles.mockRestore();
  });

  it('does not lock the hero to the height of the screen', () => {
    expect(JSON.stringify(getStyles('hero-expand-sticky'))).not.toContain(
      '"height"',
    );
    expect(JSON.stringify(getStyles('hero-expand-text-container'))).toContain(
      '"minHeight":"100vh"',
    );
  });

  it('grows the image to cover the text', () => {
    expect(styles).toContain('to { height: max(100vh, 100%); }');
  });

  it('times the image growth from its container instead of itself', () => {
    const { viewTimelineName } = getStyles(
      'hero-expand-image-container',
    ).animated;
    const { animationTimeline } = getStyles('hero-expand-image-size').animated;

    expect(viewTimelineName).toMatch(/^--/);
    expect(animationTimeline).toBe(viewTimelineName);
  });
});

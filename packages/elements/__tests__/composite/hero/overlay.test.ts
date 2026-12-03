import { ElementBuilder } from '@universityofmaryland/web-builder-library';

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

jest.mock('@universityofmaryland/web-styles-library/element', () => ({
  asset: { gif: { toggle: { className: 'gif-toggle' } } },
  text: { rich: { simpleLargeDark: { className: 'rich-text' } } },
}));

const {
  createCompositeHeroOverlay,
} = require('../../../source/composite/hero/overlay');

describe('Hero Overlay — text layer', () => {
  it('spans the full width without blocking clicks on the pause button', () => {
    const withStyles = jest.spyOn(ElementBuilder.prototype, 'withStyles');

    createCompositeHeroOverlay({ video: document.createElement('video') });

    const getStyles = (className: string) => {
      const index = withStyles.mock.contexts.findIndex((builder: any) =>
        builder.classNames.has(className),
      );
      const [styles] = withStyles.mock.calls[index];
      return (styles as any).element;
    };

    expect(getStyles('umd-hero-overlay__text')).toMatchObject({
      width: '100%',
      pointerEvents: 'none',
    });
    expect(getStyles('umd-hero-overlay__text-content')).toMatchObject({
      pointerEvents: 'auto',
    });

    withStyles.mockRestore();
  });
});

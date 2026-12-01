import { ElementBuilder } from '@universityofmaryland/web-builder-library';

jest.mock('@universityofmaryland/web-styles-library/layout', () => ({
  space: { horizontal: { larger: {} } },
}));

jest.mock('@universityofmaryland/web-utilities-library/accessibility', () => ({
  isScreenZoomed: jest.fn(() => true),
  isPreferredReducedMotion: jest.fn(() => false),
}));

Object.defineProperty(window, 'CSS', {
  value: { supports: jest.fn(() => true) },
  configurable: true,
});

const resizeObservers: { callback: () => void; target: Element }[] = [];

Object.defineProperty(window, 'ResizeObserver', {
  value: jest.fn((callback: () => void) => ({
    observe: (target: Element) => resizeObservers.push({ callback, target }),
    disconnect: jest.fn(),
  })),
  configurable: true,
});

const {
  createCompositeLayoutImageExpand,
} = require('../../../source/composite/layout/image/expand');

const createLayoutImageExpand = ({ includesAnimation = true } = {}) =>
  createCompositeLayoutImageExpand({
    content: document.createElement('slot'),
    image: document.createElement('img'),
    includesAnimation,
  });

const setClientHeight = (element: Element, height: number) => {
  Object.defineProperty(element, 'clientHeight', {
    value: height,
    configurable: true,
  });
};

const getTextLock = (declaration: HTMLElement) => {
  const textLock = declaration.querySelector<HTMLElement>(
    '.layout-image-expand-text-lock',
  );

  if (textLock === null) {
    throw new Error('Text lock element was not created');
  }

  return textLock;
};

const setLayout = ({
  declaration,
  declarationTop,
  declarationHeight,
  textTop,
  textHeight,
}: {
  declaration: HTMLElement;
  declarationTop: number;
  declarationHeight: number;
  textTop: number;
  textHeight: number;
}) => {
  const textLock = getTextLock(declaration);

  declaration.getBoundingClientRect = () =>
    ({ top: declarationTop } as DOMRect);
  textLock.getBoundingClientRect = () => ({ top: textTop } as DOMRect);
  Object.defineProperty(declaration, 'clientHeight', {
    value: declarationHeight,
    configurable: true,
  });
  Object.defineProperty(textLock, 'scrollHeight', {
    value: textHeight,
    configurable: true,
  });
};

const resizeDeclaration = (declaration: HTMLElement) => {
  const declarationObserver = resizeObservers.find(
    (observer) => observer.target === declaration,
  );

  if (declarationObserver === undefined) {
    throw new Error('Declaration size is not being observed');
  }

  declarationObserver.callback();
};

describe('Layout Image Expand — zoomed screen', () => {
  it('does not override the text position with inline styles', () => {
    const layoutImageExpand = createLayoutImageExpand();

    const textAnimation = layoutImageExpand.element.querySelector(
      '.layout-image-expand-text-animation',
    );

    if (textAnimation === null) {
      throw new Error('Text animation element was not created');
    }

    expect(textAnimation.getAttribute('style')).toBeNull();
  });
});

describe('Layout Image Expand — tall text', () => {
  it('keeps the stylesheet height when the text fits', () => {
    const layoutImageExpand = createLayoutImageExpand();

    setLayout({
      declaration: layoutImageExpand.element,
      declarationTop: 0,
      declarationHeight: 2000,
      textTop: 1000,
      textHeight: 600,
    });
    resizeDeclaration(layoutImageExpand.element);

    expect(layoutImageExpand.element.style.height).toBe('');
  });

  it('keeps the stylesheet height when resized after scrolling past the top', () => {
    const layoutImageExpand = createLayoutImageExpand();

    setLayout({
      declaration: layoutImageExpand.element,
      declarationTop: -6000,
      declarationHeight: 2000,
      textTop: -5000,
      textHeight: 600,
    });
    resizeDeclaration(layoutImageExpand.element);

    expect(layoutImageExpand.element.style.height).toBe('');
  });

  it('grows to fit the text and its bottom padding when the text overflows', () => {
    const layoutImageExpand = createLayoutImageExpand();

    setLayout({
      declaration: layoutImageExpand.element,
      declarationTop: 0,
      declarationHeight: 2000,
      textTop: 1000,
      textHeight: 1500,
    });
    resizeDeclaration(layoutImageExpand.element);

    expect(layoutImageExpand.element.style.height).toBe('2620px');
  });

  it('returns to the stylesheet height when the text fits again', () => {
    const layoutImageExpand = createLayoutImageExpand();

    setLayout({
      declaration: layoutImageExpand.element,
      declarationTop: 0,
      declarationHeight: 2000,
      textTop: 1000,
      textHeight: 1500,
    });
    resizeDeclaration(layoutImageExpand.element);

    expect(layoutImageExpand.element.style.height).toBe('2620px');

    setLayout({
      declaration: layoutImageExpand.element,
      declarationTop: 0,
      declarationHeight: 2000,
      textTop: 1000,
      textHeight: 600,
    });
    resizeDeclaration(layoutImageExpand.element);

    expect(layoutImageExpand.element.style.height).toBe('');
  });
});

describe('Layout Image Expand — no animation', () => {
  it('grows the background when the text gets taller after the first measurement', () => {
    const layoutImageExpand = createLayoutImageExpand({
      includesAnimation: false,
    });
    const container = layoutImageExpand.element.querySelector<HTMLElement>(
      '.layout-image-expand-container',
    );
    const textAnimation = layoutImageExpand.element.querySelector(
      '.layout-image-expand-text-animation',
    );
    const textObserver = resizeObservers.find(
      (observer) => observer.target === textAnimation,
    );

    if (
      container === null ||
      textAnimation === null ||
      textObserver === undefined
    ) {
      throw new Error('Text size is not being observed');
    }

    setClientHeight(container, 600);
    setClientHeight(textAnimation, 500);
    textObserver.callback();

    expect(container.style.minHeight).toBe('');

    setClientHeight(textAnimation, 900);
    textObserver.callback();

    expect(container.style.minHeight).toBe('996px');
  });
});

describe('Layout Image Expand — no animation image', () => {
  it('keeps the image absolutely positioned so it fills the text height', () => {
    const withStyles = jest.spyOn(ElementBuilder.prototype, 'withStyles');

    createLayoutImageExpand({ includesAnimation: false });

    const imageContainerIndex = withStyles.mock.contexts.findIndex(
      (builder: any) =>
        builder.classNames.has('layout-image-expand-image-container'),
    );

    if (imageContainerIndex === -1) {
      throw new Error('Image container styles were not provided');
    }

    const [imageContainerStyles] = withStyles.mock.calls[imageContainerIndex];

    expect(imageContainerStyles.element.position).toBe('absolute');
    expect(imageContainerStyles.element).not.toHaveProperty(
      '@media (prefers-reduced-motion: no-preference)',
    );

    withStyles.mockRestore();
  });
});

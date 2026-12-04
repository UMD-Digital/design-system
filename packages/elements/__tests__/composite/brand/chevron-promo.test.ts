import { isPreferredReducedMotion } from '@universityofmaryland/web-utilities-library/accessibility';

jest.mock('atomic', () => ({
  animations: {
    brand: {
      chevronDrift: jest.requireActual(
        '../../../source/atomic/animations/brand/chevron-drift',
      ).createAnimationChevronDrift,
    },
  },
  textLockup: {
    medium: () => ({ element: document.createElement('div'), styles: '' }),
  },
}));

jest.mock('@universityofmaryland/web-utilities-library/accessibility', () => ({
  isPreferredReducedMotion: jest.fn(),
}));

jest.mock('@universityofmaryland/web-utilities-library/theme', () => ({
  theme: { fontColor: jest.fn() },
}));

jest.mock('@universityofmaryland/web-styles-library/typography', () => ({
  campaign: { compose: jest.fn() },
}));

jest.mock('@universityofmaryland/web-styles-library/layout', () => ({
  grid: { stacked: { className: 'stacked' } },
}));

jest.mock('@universityofmaryland/web-styles-library/element', () => ({
  action: { button: { videoState: { className: 'video-state' } } },
}));

jest.mock('@universityofmaryland/web-icons-library/controls', () => ({
  pause: '<svg></svg>',
  play: '<svg></svg>',
}));

const {
  createCompositeBrandChevronPromo,
} = require('../../../source/composite/brand/chevron-promo');

const entranceAnimation = { pause: jest.fn(), play: jest.fn() };

describe('Brand Chevron Promo — pause control', () => {
  let runFrame: (now: number) => void;

  const createPromo = (props = {}) => {
    const promo = createCompositeBrandChevronPromo({
      headline: document.createElement('h2'),
      ...props,
    });
    promo.events.load();
    return promo.element as HTMLElement;
  };

  const getButton = (promo: HTMLElement) =>
    promo.querySelector('button') as HTMLButtonElement;

  const getArrow = (promo: HTMLElement) =>
    promo.querySelector('.chevron-drift-arrow') as SVGSVGElement;

  const getContent = (promo: HTMLElement) =>
    promo.querySelector(
      '.brand-chevron-promo-content-overlay',
    ) as HTMLDivElement;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    jest.mocked(isPreferredReducedMotion).mockReturnValue(false);
    jest.spyOn(performance, 'now').mockReturnValue(0);
    jest.spyOn(window, 'requestAnimationFrame').mockImplementation((frame) => {
      runFrame = frame;
      return 1;
    });
    Object.defineProperty(SVGElement.prototype, 'getAnimations', {
      value: () => [entranceAnimation],
      configurable: true,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('stops the arrows and resumes them from where they paused', () => {
    const promo = createPromo();
    const arrow = getArrow(promo);
    jest.runAllTimers();
    arrow.dispatchEvent(new Event('transitionend'));

    runFrame(1000);
    const pausedPosition = parseFloat(arrow.style.left);

    getButton(promo).click();
    runFrame(60000);
    expect(parseFloat(arrow.style.left)).toBe(pausedPosition);

    getButton(promo).click();
    runFrame(60016);
    expect(parseFloat(arrow.style.left)).toBeGreaterThan(pausedPosition);
    expect(parseFloat(arrow.style.left)).toBeLessThan(pausedPosition + 1);
  });

  it('names the button after its current action', () => {
    const button = getButton(createPromo());
    expect(button.getAttribute('aria-label')).toBe('Pause animation');

    button.click();
    expect(button.getAttribute('aria-label')).toBe('Resume animation');

    button.click();
    expect(button.getAttribute('aria-label')).toBe('Pause animation');
  });

  it('shows the content when paused during the entrance', () => {
    const promo = createPromo();
    expect(getContent(promo).style.opacity).toBe('');

    getButton(promo).click();
    expect(entranceAnimation.pause).toHaveBeenCalled();
    expect(getContent(promo).style.opacity).toBe('1');

    getButton(promo).click();
    expect(entranceAnimation.play).toHaveBeenCalled();
  });

  it.each([true, false])(
    'starts with static arrows for reduced motion (on load: %s)',
    (isAnimationOnLoad) => {
      jest.mocked(isPreferredReducedMotion).mockReturnValue(true);
      const promo = createPromo({ isAnimationOnLoad });

      expect(getArrow(promo).style.left).not.toBe('');
      expect(getContent(promo).style.opacity).toBe('1');
      expect(getButton(promo)).toBeNull();
    },
  );
});

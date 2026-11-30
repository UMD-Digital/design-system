/**
 * Tests for the News Featured overlay card image
 *
 * @group feeds/news
 */

import { newsFeatured } from '../../../source/feeds/news/featured';
import { newsFetchStrategy } from '../../../source/strategies/fetch/news';
import { newsDisplayStrategy } from '../../../source/strategies/display/news';

jest.mock('../../../source/strategies/fetch/news', () => ({
  newsFetchStrategy: {
    composeApiVariables: jest.fn(() => ({})),
    fetchCount: jest.fn(),
    fetchEntries: jest.fn(),
  },
}));

jest.mock('../../../source/strategies/display/news', () => ({
  newsDisplayStrategy: {
    mapEntryToCard: jest.fn(() => ({
      element: document.createElement('div'),
      styles: '',
    })),
  },
}));

const fetchCount = jest.mocked(newsFetchStrategy.fetchCount);
const fetchEntries = jest.mocked(newsFetchStrategy.fetchEntries);
const mapEntryToCard = jest.mocked(newsDisplayStrategy.mapEntryToCard);

const createEntry = (id: number) => ({
  id,
  title: `Article ${id}`,
  url: `https://today.umd.edu/article-${id}`,
  image: [{ url: `https://example.com/${id}.jpg`, altText: `Image ${id}` }],
});

const getImageConfig = (isOverlay: boolean) => {
  const call = mapEntryToCard.mock.calls.find(
    ([, options]) => Boolean(options.isOverlay) === isOverlay,
  );

  if (call === undefined) {
    throw new Error('Card was not created');
  }

  const [entry, options] = call;

  if (options.imageConfig === undefined) {
    throw new Error('Card did not receive an imageConfig');
  }

  return options.imageConfig(entry);
};

describe('News Featured — overlay card image', () => {
  beforeEach(async () => {
    mapEntryToCard.mockClear();
    fetchCount.mockResolvedValue(3);
    fetchEntries.mockResolvedValue([
      createEntry(1),
      createEntry(2),
      createEntry(3),
    ] as any);

    newsFeatured({
      token: 'test-token',
      numberOfRowsToStart: 3,
      isLazyLoad: false,
      isUnion: false,
    });

    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  it('does not link the overlay card image', () => {
    const imageConfig = getImageConfig(true);

    expect(imageConfig).toEqual({
      imageUrl: 'https://example.com/1.jpg',
      altText: 'Image 1',
    });
  });

  it('still links the block card images', () => {
    const imageConfig = getImageConfig(false);

    expect(imageConfig).toMatchObject({
      linkUrl: 'https://today.umd.edu/article-2',
    });
  });
});

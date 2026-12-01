import * as token from '@universityofmaryland/web-token-library';
import * as layout from '@universityofmaryland/web-styles-library/layout';
import { ElementBuilder } from '@universityofmaryland/web-builder-library';
import {
  parsePixelValue,
  withViewTimelineAnimation,
} from '@universityofmaryland/web-utilities-library/styles';
import { isPreferredReducedMotion } from '@universityofmaryland/web-utilities-library/accessibility';

type TypeLayoutImageExpandProps = {
  content: HTMLElement;
  image: HTMLImageElement;
  includesAnimation: boolean;
};

const KEYFRAMES = `
  @keyframes img-overlay {
    from { opacity: 0; }
    to { opacity: 1; }
  }

  @keyframes img-size {
    to { width: 100%; height: 100vh; }
  }
`;

const CreateImageContainer = ({
  image,
  includesAnimation,
}: TypeLayoutImageExpandProps) => {
  const imageOverlay = new ElementBuilder()
    .withClassName('layout-image-expand-image-overlay')
    .withStyles({
      element: {
        position: 'absolute',
        top: 0,
        left: 0,
        height: '100%',
        width: '100%',
        background: 'rgba(0,0,0,0.65)',
        opacity: 1,
        ...(includesAnimation &&
          withViewTimelineAnimation({
            animation: 'img-overlay forwards',
            animationTimeline: 'view()',
            animationRangeStart: '70vh',
            animationRangeEnd: '100vh',
          })),
      },
    })
    .build();

  const imageSize = new ElementBuilder()
    .withClassName('layout-image-expand-image-size')
    .withStyles({
      element: {
        overflow: 'hidden',
        position: 'relative',
        ...(includesAnimation &&
          withViewTimelineAnimation({
            width: token.spacing.maxWidth.smallest,
            height: '70vh',
            animation: 'img-size ease-in-out forwards',
            animationTimeline: 'view()',
            animationRangeStart: 'cover',
            animationRangeEnd: '200vh',
          })),
        '@supports not (animation-timeline: scroll())': {
          height: '100%',
        },
        '@media (prefers-reduced-motion: reduce)': {
          height: '100%',
        },
        ...(!includesAnimation && { height: '100%' }),
        '& img': {
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        },
      },
    })
    .withChildren(image, imageOverlay)
    .build();

  const imagePosition = new ElementBuilder()
    .withClassName('layout-image-expand-image-position')
    .withStyles({
      element: {
        width: '100%',
        margin: '0 auto',
        ...(includesAnimation &&
          withViewTimelineAnimation({
            display: 'flex',
            justifyContent: 'center',
            position: 'sticky',
            top: 0,
            animation: 'img-position ease-in-out forwards',
            animationTimeline: 'view()',
            animationRangeStart: 'cover',
            animationRangeEnd: '200vh',
          })),
        '@supports not (animation-timeline: scroll())': {
          height: '100%',
        },
        '@media (prefers-reduced-motion: reduce)': {
          height: '100%',
        },
        ...(!includesAnimation && { height: '100%' }),
      },
    })
    .withChild(imageSize)
    .build();

  return new ElementBuilder()
    .withClassName('layout-image-expand-image-container')
    .withStyles({
      element: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        ...(includesAnimation &&
          withViewTimelineAnimation({
            position: 'relative',
          })),
      },
    })
    .withChild(imagePosition)
    .build();
};

const CreateTextContainer = ({
  content,
  includesAnimation,
}: TypeLayoutImageExpandProps) => {
  const textLock = new ElementBuilder()
    .withClassName('layout-image-expand-text-lock')
    .withStyles({
      element: {
        ...layout.space.horizontal.larger,
        display: 'flex',
        height: '100%',
      },
    })
    .withChild(content)
    .build();

  const textContainer = new ElementBuilder()
    .withClassName('layout-image-expand-text-container')
    .withStyles({
      element: {
        position: 'relative',
        paddingTop: token.spacing.max,
        paddingBottom: token.spacing.max,
        height: '100%',
        zIndex: 9999,
      },
    })
    .withChild(textLock)
    .build();

  return new ElementBuilder()
    .withClassName('layout-image-expand-text-animation')
    .withStyles({
      element: {
        width: '100vw',
        ...(includesAnimation
          ? withViewTimelineAnimation({
              position: 'absolute',
              top: 0,
              height: '80vh',
              transform: 'translateY(80vh)',
            })
          : {
              position: 'absolute',
              top: 0,
              transform: 'translateY(0)',
            }),
        [`@media (${token.media.queries.tablet.min})`]: {
          ...(includesAnimation &&
            withViewTimelineAnimation({
              transform: 'translateY(100vh)',
            })),
        },
      },
    })
    .withChild(textContainer)
    .build();
};

const CreateImageExpandElement = (props: TypeLayoutImageExpandProps) => {
  const imageContainerModel = CreateImageContainer(props);
  const textContainerModel = CreateTextContainer(props);
  let containerElement!: HTMLElement;

  const sizeImageForText = () => {
    const textContainerHeight =
      textContainerModel.element.clientHeight +
      parsePixelValue(token.spacing['2xl']) * 2;
    const imageContainerHeight = containerElement.clientHeight;

    if (textContainerHeight > imageContainerHeight) {
      containerElement.style.minHeight = `${textContainerHeight}px`;
    }
  };

  const containerModel = new ElementBuilder()
    .withClassName('layout-image-expand-container')
    .withStyles({
      element: {
        height: '100%',
        width: '100%',
        position: 'relative',
      },
    })
    .ref((element) => {
      containerElement = element;
    })
    .withChildren(imageContainerModel, textContainerModel)
    .build();

  const declarationModel = new ElementBuilder()
    .withClassName('layout-image-expand-declaration')
    .withStyles({
      element: {
        containerType: 'inline-size',
        overflow: 'clip',
        ...(props.includesAnimation &&
          withViewTimelineAnimation({ height: '180vh' })),
        [`@media (${token.media.queries.tablet.min})`]: {
          ...(props.includesAnimation &&
            withViewTimelineAnimation({ height: '200vh' })),
        },
        ...(!props.includesAnimation && { height: '100%' }),
      },
    })
    .withChild(containerModel)
    .build();

  declarationModel.styles += KEYFRAMES;

  const fitDeclarationToText = () => {
    const declarationElement = declarationModel.element;
    const textLock = declarationElement.querySelector(
      '.layout-image-expand-text-lock',
    );

    if (textLock === null) return;

    declarationElement.style.height = '';

    const declarationTop = declarationElement.getBoundingClientRect().top;
    const textTop = textLock.getBoundingClientRect().top;
    const textOffset = textTop - declarationTop;
    const textHeight = textLock.scrollHeight;
    const bottomPadding = parsePixelValue(token.spacing.max);
    const textBottom = textOffset + textHeight + bottomPadding;

    if (textBottom <= declarationElement.clientHeight) return;

    declarationElement.style.height = `${textBottom}px`;
  };

  if (
    props.includesAnimation &&
    CSS.supports('animation-timeline', 'view()') &&
    !isPreferredReducedMotion()
  ) {
    const resizeObserver = new ResizeObserver(() => fitDeclarationToText());
    resizeObserver.observe(declarationModel.element);
  }

  if (
    !props.includesAnimation ||
    !CSS.supports('animation-timeline', 'view()')
  ) {
    const resizeObserver = new ResizeObserver(() => sizeImageForText());
    resizeObserver.observe(textContainerModel.element);
    window.addEventListener('resize', () => sizeImageForText());
  }

  return declarationModel;
};

export const createCompositeLayoutImageExpand = CreateImageExpandElement;

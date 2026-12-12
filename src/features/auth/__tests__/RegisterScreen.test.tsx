import React from 'react';
import {Provider} from 'react-redux';
import TestRenderer, {act} from 'react-test-renderer';
import {createAppStore} from '../../../app/store';
import {RegisterScreen} from '../RegisterScreen';

const mockScrollTo = jest.fn();

jest.mock('react-native/Libraries/Components/ScrollView/ScrollView', () => {
  const ReactModule = require('react');
  const MockScrollView = ReactModule.forwardRef((props: object, ref: React.Ref<unknown>) => {
    ReactModule.useImperativeHandle(ref, () => ({scrollTo: mockScrollTo}));
    return ReactModule.createElement('View', props);
  });

  return {__esModule: true, default: MockScrollView};
});

describe('RegisterScreen keyboard scrolling', () => {
  afterEach(() => {
    jest.useRealTimers();
    mockScrollTo.mockReset();
  });

  it('scrolls to the focused field using accumulated onLayout offsets after the keyboard delay', () => {
    jest.useFakeTimers();
    const store = createAppStore();
    let renderer!: TestRenderer.ReactTestRenderer;

    act(() => {
      renderer = TestRenderer.create(
        <Provider store={store}>
          <RegisterScreen
            navigation={{navigate: jest.fn()} as never}
            route={{key: 'Register', name: 'Register'} as never}
          />
        </Provider>,
      );
    });

    const emailInput = renderer.root.findByProps({accessibilityLabel: 'Email'});
    const layoutAncestors: TestRenderer.ReactTestInstance[] = [];
    let ancestor: TestRenderer.ReactTestInstance | null = emailInput.parent;
    while (ancestor) {
      if (String(ancestor.type) === 'View' && typeof ancestor.props.onLayout === 'function') {
        layoutAncestors.push(ancestor);
      }
      ancestor = ancestor.parent;
    }

    const trackedLayoutAncestors = layoutAncestors.slice(0, 4);
    expect(trackedLayoutAncestors).toHaveLength(4);
    act(() => {
      [40, 60, 30, 260].forEach((y, index) => {
        trackedLayoutAncestors[index].props.onLayout({
          nativeEvent: {layout: {x: 0, y, width: 100, height: 48}},
        });
      });
      emailInput.props.onFocus();
    });

    act(() => jest.advanceTimersByTime(149));
    expect(mockScrollTo).not.toHaveBeenCalled();

    act(() => jest.advanceTimersByTime(1));
    expect(mockScrollTo).toHaveBeenCalledWith({y: 310, animated: true});

    act(() => renderer.unmount());
  });
});

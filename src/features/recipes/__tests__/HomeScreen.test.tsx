import React from 'react';
import {ActivityIndicator, FlatList, RefreshControl} from 'react-native';
import {Provider} from 'react-redux';
import TestRenderer, {act} from 'react-test-renderer';
import {createAppStore} from '../../../app/store';
import {HomeScreen} from '../HomeScreen';
import {useGetRecipesQuery} from '../recipesApi';
import type {Recipe, RecipesResponse} from '../types';

jest.mock('../recipesApi', () => ({
  ...jest.requireActual('../recipesApi'),
  useGetRecipesQuery: jest.fn(),
}));

const queryMock = useGetRecipesQuery as jest.Mock;

const makeRecipe = (id: number): Recipe => ({
  id,
  name: `Recipe ${id}`,
  ingredients: ['ingredient'],
  instructions: ['step'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  servings: 2,
  difficulty: 'Easy',
  cuisine: 'Sri Lankan',
  caloriesPerServing: 300,
  tags: ['Sri Lankan'],
  image: `https://example.com/${id}.jpg`,
  rating: 4.5,
  reviewCount: 10,
  mealType: ['Dinner'],
});

const firstPage: RecipesResponse = {
  recipes: Array.from({length: 10}, (_, index) => makeRecipe(index + 1)),
  total: 11,
  skip: 0,
  limit: 10,
};

const secondPage: RecipesResponse = {
  recipes: [makeRecipe(10), makeRecipe(11)],
  total: 11,
  skip: 10,
  limit: 10,
};

function renderHome() {
  const store = createAppStore();
  let renderer!: TestRenderer.ReactTestRenderer;
  act(() => {
    renderer = TestRenderer.create(
      <Provider store={store}>
        <HomeScreen
          navigation={{navigate: jest.fn()} as never}
          route={{key: 'HomeList', name: 'HomeList'} as never}
        />
      </Provider>,
    );
  });
  return {renderer, store};
}

describe('HomeScreen pagination', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    queryMock.mockImplementation(({skip = 0}: {skip?: number}) => ({
      data: skip === 0 ? firstPage : secondPage,
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: jest.fn().mockResolvedValue({data: skip === 0 ? firstPage : secondPage}),
    }));
  });

  it('shows a themed loading spinner while the initial recipe content loads', () => {
    queryMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      isFetching: true,
      isError: false,
      refetch: jest.fn(),
    });

    const {renderer} = renderHome();

    expect(renderer.root.findByType(ActivityIndicator).props).toMatchObject({
      size: 'large',
      accessibilityLabel: 'Loading recipes',
    });
    expect(renderer.root.findByProps({children: 'Loading recipes...'})).toBeTruthy();
    expect(() => renderer.root.findByType(FlatList)).toThrow();

    act(() => renderer.unmount());
  });

  it('renders the error state and retries the failed recipe request', () => {
    const refetch = jest.fn().mockResolvedValue({error: {status: 'FETCH_ERROR'}});
    queryMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      isFetching: false,
      isError: true,
      refetch,
    });

    const {renderer} = renderHome();

    expect(renderer.root.findByProps({children: 'Failed to load recipes'})).toBeTruthy();
    expect(
      renderer.root.findByProps({accessibilityLabel: 'Retry loading recipes'}),
    ).toBeTruthy();

    act(() => {
      renderer.root.findByProps({accessibilityLabel: 'Retry loading recipes'}).props.onPress();
    });

    expect(refetch).toHaveBeenCalledTimes(1);
    act(() => renderer.unmount());
  });

  it('renders the empty state when the recipe response contains no items', () => {
    queryMock.mockReturnValue({
      data: {recipes: [], total: 0, skip: 0, limit: 10},
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch: jest.fn(),
    });

    const {renderer} = renderHome();

    expect(renderer.root.findByProps({children: 'No recipes found'})).toBeTruthy();
    expect(
      renderer.root.findByProps({accessibilityLabel: 'Refresh recipes'}),
    ).toBeTruthy();
    expect(() => renderer.root.findByType(FlatList)).toThrow();

    act(() => renderer.unmount());
  });

  it('loads one page on repeated end-reached callbacks, deduplicates IDs, and shows the end state', () => {
    const {renderer} = renderHome();

    act(() => {
      const list = renderer.root.findByType(FlatList);
      list.props.onEndReached();
      list.props.onEndReached();
    });

    const requestedSkips = queryMock.mock.calls.map(([query]) => query.skip ?? 0);
    expect(new Set(requestedSkips)).toEqual(new Set([0, 10]));
    const visibleRecipes = renderer.root.findByType(FlatList).props.data as Recipe[];
    expect(visibleRecipes.map(recipe => recipe.id)).toEqual(
      Array.from({length: 11}, (_, index) => index + 1),
    );

    const footer = renderer.root.findByType(FlatList).props.ListFooterComponent;
    let footerRenderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      footerRenderer = TestRenderer.create(React.createElement(footer));
    });
    expect(
      footerRenderer.root.findAllByProps({children: "You've reached the end of the menu"}).length,
    ).toBeGreaterThan(0);
    act(() => {
      footerRenderer.unmount();
      renderer.unmount();
    });
  });

  it('keeps loaded items visible while pull-to-refresh resets pagination', async () => {
    let finishRefresh!: (value: {data: RecipesResponse}) => void;
    const refetch = jest.fn(
      () =>
        new Promise<{data: RecipesResponse}>(resolve => {
          finishRefresh = resolve;
        }),
    );
    queryMock.mockImplementation(({skip = 0}: {skip?: number}) => ({
      data: skip === 0 ? firstPage : secondPage,
      isLoading: false,
      isFetching: false,
      isError: false,
      refetch,
    }));
    const {renderer} = renderHome();

    act(() => {
      renderer.root.findByType(FlatList).props.onEndReached();
    });
    expect((renderer.root.findByType(FlatList).props.data as Recipe[]).map(recipe => recipe.id)).toHaveLength(
      11,
    );

    act(() => {
      const refreshControl = renderer.root.findByType(RefreshControl);
      refreshControl.props.onRefresh();
    });

    expect((renderer.root.findByType(FlatList).props.data as Recipe[]).map(recipe => recipe.id)).toHaveLength(
      11,
    );
    expect(queryMock.mock.calls[queryMock.mock.calls.length - 1][0].skip).toBe(0);

    await act(async () => {
      finishRefresh({data: firstPage});
      await Promise.resolve();
    });
    expect((renderer.root.findByType(FlatList).props.data as Recipe[]).map(recipe => recipe.id)).toHaveLength(
      10,
    );
    act(() => renderer.unmount());
  });
});

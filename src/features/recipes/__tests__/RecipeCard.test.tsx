import React from 'react';
import {Provider} from 'react-redux';
import TestRenderer, {act} from 'react-test-renderer';
import {createAppStore} from '../../../app/store';
import {RecipeCard} from '../RecipeCard';
import type {Recipe} from '../types';

const recipe: Recipe = {
  id: 8,
  name: 'Coconut Curry',
  ingredients: ['coconut milk'],
  instructions: ['Simmer gently.'],
  prepTimeMinutes: 10,
  cookTimeMinutes: 15,
  servings: 2,
  difficulty: 'Easy',
  cuisine: 'Sri Lankan',
  caloriesPerServing: 300,
  tags: ['curry'],
  image: 'https://example.com/curry.jpg',
  rating: 4.8,
  reviewCount: 12,
  mealType: ['Dinner', 'Lunch'],
};

describe('RecipeCard', () => {
  it('shows a concise, theme-aware summary derived from recipe fields', () => {
    let renderer!: TestRenderer.ReactTestRenderer;
    act(() => {
      renderer = TestRenderer.create(
        <Provider store={createAppStore()}>
          <RecipeCard recipe={recipe} onPress={jest.fn()} />
        </Provider>,
      );
    });

    const summary = renderer.root.findAllByProps({
      children: 'Sri Lankan · Dinner, Lunch · 25 min · 2 servings',
    })[0];
    expect(summary?.props.numberOfLines).toBe(2);
    act(() => renderer.unmount());
  });
});

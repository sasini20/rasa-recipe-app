import {localizeRecipe} from '../localizeRecipe';
import type {Recipe} from '../types';

describe('localizeRecipe', () => {
  const mockRecipe: Recipe = {
    id: 1,
    name: 'Original Recipe Name',
    ingredients: ['ingredient 1', 'ingredient 2'],
    instructions: ['step 1', 'step 2'],
    prepTimeMinutes: 10,
    cookTimeMinutes: 20,
    servings: 2,
    difficulty: 'Easy',
    cuisine: 'Test',
    caloriesPerServing: 300,
    tags: ['test'],
    image: 'https://example.com/image.jpg',
    rating: 4.5,
    reviewCount: 10,
    mealType: 'Dinner',
  };

  it('should localize curated recipe ID 1 to Sri Lankan Spicy Chicken Curry', () => {
    const result = localizeRecipe(mockRecipe);
    expect(result.name).toBe('Sri Lankan Spicy Chicken Curry');
    expect(result.cuisine).toBe('Sri Lankan');
    expect(result.id).toBe(1);
  });

  it('should localize curated recipe ID 2 to Classic Margherita Pizza', () => {
    const recipe2: Recipe = {...mockRecipe, id: 2};
    const result = localizeRecipe(recipe2);
    expect(result.name).toBe('Classic Margherita Pizza');
    expect(result.cuisine).toBe('Italian');
    expect(result.id).toBe(2);
  });

  it('should localize curated recipe ID 3 to Sri Lankan Chicken Biryani', () => {
    const recipe3: Recipe = {...mockRecipe, id: 3};
    const result = localizeRecipe(recipe3);
    expect(result.name).toBe('Sri Lankan Chicken Biryani');
    expect(result.cuisine).toBe('Sri Lankan');
    expect(result.id).toBe(3);
  });

  it('should localize curated recipe ID 10 to Shrimp Scampi Pasta', () => {
    const recipe10: Recipe = {...mockRecipe, id: 10};
    const result = localizeRecipe(recipe10);
    expect(result.name).toBe('Shrimp Scampi Pasta');
    expect(result.cuisine).toBe('Italian');
    expect(result.id).toBe(10);
  });

  it('should not modify non-curated recipe IDs (e.g., ID 15)', () => {
    const recipe15: Recipe = {...mockRecipe, id: 15};
    const result = localizeRecipe(recipe15);
    expect(result.name).toBe('Original Recipe Name');
    expect(result.cuisine).toBe('Test');
    expect(result.id).toBe(15);
  });

  it('should not modify non-curated recipe IDs (e.g., ID 100)', () => {
    const recipe100: Recipe = {...mockRecipe, id: 100};
    const result = localizeRecipe(recipe100);
    expect(result.name).toBe('Original Recipe Name');
    expect(result.cuisine).toBe('Test');
    expect(result.id).toBe(100);
  });

  it('should preserve the original ID for curated recipes', () => {
    const result = localizeRecipe(mockRecipe);
    expect(result.id).toBe(1);
  });

  it('should replace all fields for curated recipes', () => {
    const result = localizeRecipe(mockRecipe);
    expect(result.ingredients).toContain('500g chicken, cut into pieces');
    expect(result.ingredients).toContain('1 cup coconut milk');
    expect(result.instructions).toContain('Heat oil and sauté onions until golden.');
    expect(result.prepTimeMinutes).toBe(15);
    expect(result.cookTimeMinutes).toBe(35);
    expect(result.servings).toBe(4);
  });

  it('should handle ID 0 (non-curated)', () => {
    const recipe0: Recipe = {...mockRecipe, id: 0};
    const result = localizeRecipe(recipe0);
    expect(result.name).toBe('Original Recipe Name');
    expect(result.id).toBe(0);
  });

  it('should handle negative IDs (non-curated)', () => {
    const recipeNegative: Recipe = {...mockRecipe, id: -1};
    const result = localizeRecipe(recipeNegative);
    expect(result.name).toBe('Original Recipe Name');
    expect(result.id).toBe(-1);
  });
});

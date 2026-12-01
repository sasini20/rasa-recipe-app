import {createApi, fetchBaseQuery} from '@reduxjs/toolkit/query/react';
import {API_BASE_URL} from '../../shared/api/config';
import type {RecipesResponse} from './types';
import {localizeRecipe} from './localizeRecipe';

export const recipesApi = createApi({
  reducerPath: 'recipesApi',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
  }),
  endpoints: builder => ({
    getRecipes: builder.query<RecipesResponse, {limit?: number; skip?: number}>({
      query: ({limit = 10, skip = 0} = {}) => ({
        url: '/recipes',
        params: {limit, skip},
      }),
      transformResponse: (response: RecipesResponse) => ({
        ...response,
        recipes: response.recipes.map(localizeRecipe),
      }),
    }),
  }),
});

export const {useGetRecipesQuery} = recipesApi;

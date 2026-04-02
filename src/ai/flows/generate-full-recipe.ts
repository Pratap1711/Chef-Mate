'use server';
/**
 * @fileOverview An AI agent that generates a detailed, step-by-step recipe for a given dish.
 *
 * - generateFullRecipe - A function that handles the full recipe generation process.
 * - GenerateFullRecipeInput - The input type for the generateFullRecipe function.
 * - GenerateFullRecipeOutput - The return type for the generateFullRecipe function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateFullRecipeInputSchema = z.object({
  dishName: z.string().describe('The name of the dish for which to generate a detailed recipe.'),
});
export type GenerateFullRecipeInput = z.infer<typeof GenerateFullRecipeInputSchema>;

const GenerateFullRecipeOutputSchema = z.object({
  dishName: z.string().describe('The name of the generated dish.'),
  preparationTime: z.string().describe('The estimated preparation time for the recipe.'),
  cookingTime: z.string().describe('The estimated cooking time for the recipe.'),
  servings: z.string().describe('The number of servings the recipe yields.'),
  ingredients: z.array(
    z.object({
      name: z.string().describe('The name of the ingredient.'),
      quantity: z.string().describe('The quantity and unit of the ingredient (e.g., "2 tbsp", "1 cup").'),
    })
  ).describe('A list of ingredients with their quantities.'),
  instructions: z.array(
    z.string().describe('A single step in the cooking instructions.')
  ).describe('A list of step-by-step cooking instructions.'),
});
export type GenerateFullRecipeOutput = z.infer<typeof GenerateFullRecipeOutputSchema>;

export async function generateFullRecipe(input: GenerateFullRecipeInput): Promise<GenerateFullRecipeOutput> {
  return generateFullRecipeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateFullRecipePrompt',
  input: { schema: GenerateFullRecipeInputSchema },
  output: { schema: GenerateFullRecipeOutputSchema },
  prompt: `You are a world-renowned chef and recipe developer. Your task is to generate a detailed, step-by-step recipe for the given dish name.

Ensure the recipe includes:
- The dish name.
- Estimated preparation time.
- Estimated cooking time.
- Number of servings.
- A comprehensive list of ingredients with specific quantities and units.
- Clear, sequential cooking instructions.

Dish Name: {{{dishName}}}`,
});

const generateFullRecipeFlow = ai.defineFlow(
  {
    name: 'generateFullRecipeFlow',
    inputSchema: GenerateFullRecipeInputSchema,
    outputSchema: GenerateFullRecipeOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

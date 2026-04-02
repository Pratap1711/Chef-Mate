'use server';
/**
 * @fileOverview An AI agent that suggests dishes based on available ingredients.
 *
 * - generateDishSuggestions - A function that handles the dish suggestion process.
 * - GenerateDishSuggestionsInput - The input type for the generateDishSuggestions function.
 * - GenerateDishSuggestionsOutput - The return type for the generateDishSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateDishSuggestionsInputSchema = z.object({
  ingredients: z
    .array(z.string())
    .describe('A list of ingredients available to the user.'),
});
export type GenerateDishSuggestionsInput = z.infer<
  typeof GenerateDishSuggestionsInputSchema
>;

const GenerateDishSuggestionsOutputSchema = z.object({
  dishes: z
    .array(
      z.object({
        name: z.string().describe('The name of the dish.'),
        description: z
          .string()
          .describe('A brief description of the dish, including its cuisine or key characteristics.'),
      })
    )
    .describe('A list of suggested dishes based on the provided ingredients.'),
});
export type GenerateDishSuggestionsOutput = z.infer<
  typeof GenerateDishSuggestionsOutputSchema
>;

export async function generateDishSuggestions(
  input: GenerateDishSuggestionsInput
): Promise<GenerateDishSuggestionsOutput> {
  return generateDishSuggestionsFlow(input);
}

const generateDishSuggestionsPrompt = ai.definePrompt({
  name: 'generateDishSuggestionsPrompt',
  input: {schema: GenerateDishSuggestionsInputSchema},
  output: {schema: GenerateDishSuggestionsOutputSchema},
  prompt: `You are an expert chef who can suggest creative and delicious dishes based on a given list of ingredients.

Suggest a variety of dishes that can be prepared using ONLY the following ingredients:

Ingredients: {{{ingredients}}}

For each suggested dish, provide its name and a brief, enticing description. Ensure the dishes are feasible to prepare with the provided ingredients.

Your response MUST be a JSON object conforming to the GenerateDishSuggestionsOutputSchema.`,
});

const generateDishSuggestionsFlow = ai.defineFlow(
  {
    name: 'generateDishSuggestionsFlow',
    inputSchema: GenerateDishSuggestionsInputSchema,
    outputSchema: GenerateDishSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await generateDishSuggestionsPrompt(input);
    return output!;
  }
);

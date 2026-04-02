
"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, Users, Utensils, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateFullRecipe, type GenerateFullRecipeOutput } from "@/ai/flows/generate-full-recipe";
import { Skeleton } from "@/components/ui/skeleton";

interface RecipeModalProps {
  dishName: string | null;
  onClose: () => void;
  onToggleFavorite: (recipe: GenerateFullRecipeOutput) => void;
  isFavorite: boolean;
}

export function RecipeModal({ dishName, onClose, onToggleFavorite, isFavorite }: RecipeModalProps) {
  const [recipe, setRecipe] = useState<GenerateFullRecipeOutput | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (dishName) {
      setLoading(true);
      generateFullRecipe({ dishName })
        .then((res) => {
          setRecipe(res);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setRecipe(null);
    }
  }, [dishName]);

  return (
    <Dialog open={!!dishName} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl h-[90vh] flex flex-col p-0 overflow-hidden bg-card border-none shadow-2xl">
        <DialogHeader className="p-6 pb-2">
          <div className="flex justify-between items-start pr-8">
            <DialogTitle className="text-3xl font-headline text-primary">
              {dishName || "Recipe Details"}
            </DialogTitle>
            {recipe && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onToggleFavorite(recipe)}
                className={isFavorite ? "text-secondary" : "text-muted-foreground"}
              >
                <Heart className={isFavorite ? "fill-current" : ""} />
              </Button>
            )}
          </div>
          <DialogDescription className="text-muted-foreground italic">
            ChefMate's AI-curated culinary steps
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className="flex-1 p-6 pt-0">
          {loading ? (
            <div className="space-y-6">
              <div className="flex gap-4">
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
                <Skeleton className="h-6 w-24" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </div>
              <div className="space-y-4 pt-4">
                <Skeleton className="h-8 w-40" />
                <div className="grid grid-cols-2 gap-2">
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              </div>
            </div>
          ) : recipe ? (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-wrap gap-4 items-center">
                <Badge variant="secondary" className="bg-primary/10 text-primary border-none flex gap-2 py-1 px-3">
                  <Clock size={16} /> Prep: {recipe.preparationTime}
                </Badge>
                <Badge variant="secondary" className="bg-secondary/10 text-secondary border-none flex gap-2 py-1 px-3">
                  <Utensils size={16} /> Cook: {recipe.cookingTime}
                </Badge>
                <Badge variant="secondary" className="bg-muted text-muted-foreground border-none flex gap-2 py-1 px-3">
                  <Users size={16} /> Serves: {recipe.servings}
                </Badge>
              </div>

              <section>
                <h3 className="text-xl font-headline text-foreground mb-4 border-b pb-2 flex items-center gap-2">
                  <Utensils size={20} className="text-primary" /> Ingredients
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {recipe.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-lg bg-background/50 border border-border/50">
                      <span className="font-medium">{ing.name}</span>
                      <span className="text-muted-foreground text-sm">{ing.quantity}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section>
                <h3 className="text-xl font-headline text-foreground mb-4 border-b pb-2 flex items-center gap-2">
                  <Utensils size={20} className="text-primary" /> Instructions
                </h3>
                <div className="space-y-6">
                  {recipe.instructions.map((step, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                        {idx + 1}
                      </div>
                      <p className="text-lg leading-relaxed pt-1">{step}</p>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="text-center py-20 text-muted-foreground">
              Failed to load recipe. Please try again.
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

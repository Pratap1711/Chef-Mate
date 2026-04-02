
"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  ChefHat, 
  Plus, 
  X, 
  Search, 
  Heart, 
  Trash2, 
  UtensilsCrossed, 
  ArrowRight,
  Flame,
  Info
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateDishSuggestions } from "@/ai/flows/generate-dish-suggestions";
import { RecipeModal } from "@/components/RecipeModal";
import type { GenerateFullRecipeOutput } from "@/ai/flows/generate-full-recipe";

export default function ChefMateApp() {
  const { toast } = useToast();
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [suggestions, setSuggestions] = useState<{ name: string; description: string }[]>([]);
  const [favorites, setFavorites] = useState<GenerateFullRecipeOutput[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedDish, setSelectedDish] = useState<string | null>(null);

  // Load state from localStorage on mount
  useEffect(() => {
    const savedIngredients = localStorage.getItem("chefmate_ingredients");
    const savedFavorites = localStorage.getItem("chefmate_favorites");
    if (savedIngredients) setIngredients(JSON.parse(savedIngredients));
    if (savedFavorites) setFavorites(JSON.parse(savedFavorites));
  }, []);

  // Sync state to localStorage
  useEffect(() => {
    localStorage.setItem("chefmate_ingredients", JSON.stringify(ingredients));
  }, [ingredients]);

  useEffect(() => {
    localStorage.setItem("chefmate_favorites", JSON.stringify(favorites));
  }, [favorites]);

  const addIngredient = () => {
    const trimmed = newIngredient.trim().toLowerCase();
    if (trimmed && !ingredients.includes(trimmed)) {
      setIngredients([...ingredients, trimmed]);
      setNewIngredient("");
    }
  };

  const removeIngredient = (ing: string) => {
    setIngredients(ingredients.filter((i) => i !== ing));
  };

  const getSuggestions = async () => {
    if (ingredients.length < 2) {
      toast({
        title: "More ingredients needed",
        description: "Add at least 2 ingredients for better suggestions.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      const result = await generateDishSuggestions({ ingredients });
      setSuggestions(result.dishes);
    } catch (error) {
      toast({
        title: "Search failed",
        description: "Could not fetch suggestions. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (recipe: GenerateFullRecipeOutput) => {
    const exists = favorites.find(f => f.dishName === recipe.dishName);
    if (exists) {
      setFavorites(favorites.filter(f => f.dishName !== recipe.dishName));
    } else {
      setFavorites([...favorites, recipe]);
    }
  };

  const isFavorite = (name: string) => favorites.some(f => f.dishName === name);

  return (
    <div className="min-h-screen bg-background flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-7xl px-6 py-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg">
            <ChefHat size={28} />
          </div>
          <div>
            <h1 className="text-4xl font-headline text-primary">ChefMate</h1>
            <p className="text-muted-foreground font-body italic">Your AI Sous-Chef</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
           <Badge variant="outline" className="px-4 py-1.5 border-primary/20 bg-primary/5 text-primary font-body text-sm rounded-full">
            {ingredients.length} Ingredients Ready
          </Badge>
        </div>
      </header>

      <main className="w-full max-w-7xl px-6 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar - Inventory */}
        <aside className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-headline text-2xl">
                <UtensilsCrossed size={20} className="text-secondary" />
                Pantry
              </CardTitle>
              <CardDescription>What's in your kitchen today?</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add ingredient..."
                  value={newIngredient}
                  onChange={(e) => setNewIngredient(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && addIngredient()}
                  className="bg-background/50 border-primary/20 focus-visible:ring-primary"
                />
                <Button onClick={addIngredient} size="icon" className="bg-primary hover:bg-primary/90">
                  <Plus />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 min-h-[100px] p-4 rounded-xl bg-background/30 border border-dashed border-primary/20">
                {ingredients.length === 0 ? (
                  <p className="text-muted-foreground text-sm italic m-auto">No ingredients added yet.</p>
                ) : (
                  ingredients.map((ing) => (
                    <Badge
                      key={ing}
                      className="pl-3 pr-1 py-1.5 flex items-center gap-1 bg-white border-primary/20 text-foreground shadow-sm hover:shadow-md transition-all"
                    >
                      {ing}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5 rounded-full hover:bg-destructive hover:text-white"
                        onClick={() => removeIngredient(ing)}
                      >
                        <X size={12} />
                      </Button>
                    </Badge>
                  ))
                )}
              </div>
            </CardContent>
            <CardFooter className="pt-0">
              <Button 
                onClick={getSuggestions} 
                disabled={loading || ingredients.length < 2}
                className="w-full bg-secondary hover:bg-secondary/90 text-white font-headline text-lg py-6 shadow-lg transition-transform active:scale-[0.98]"
              >
                {loading ? "Discovering..." : "Find Recipes"}
                {!loading && <Search className="ml-2" size={18} />}
              </Button>
            </CardFooter>
          </Card>

          <Card className="border-none shadow-sm bg-primary/5">
            <CardContent className="p-4 flex items-start gap-3">
              <Info className="text-primary mt-1" size={18} />
              <p className="text-sm text-muted-foreground italic leading-relaxed">
                Add spices, staples, and fresh items to help the AI suggest the most feasible dishes for your pantry.
              </p>
            </CardContent>
          </Card>
        </aside>

        {/* Main Content - Suggestions & Favorites */}
        <div className="lg:col-span-8">
          <Tabs defaultValue="explore" className="w-full">
            <TabsList className="bg-transparent border-b rounded-none w-full justify-start gap-8 px-0 h-auto mb-8">
              <TabsTrigger 
                value="explore" 
                className="bg-transparent data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-0 pb-3 text-xl font-headline"
              >
                Discover
              </TabsTrigger>
              <TabsTrigger 
                value="favorites" 
                className="bg-transparent data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none rounded-none px-0 pb-3 text-xl font-headline flex items-center gap-2"
              >
                My Cookbook <Heart size={18} className="fill-secondary text-secondary" />
              </TabsTrigger>
            </TabsList>

            <TabsContent value="explore" className="space-y-6">
              {suggestions.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-card/30 rounded-3xl border border-dashed border-primary/10">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
                    <Flame size={40} className="text-muted-foreground" />
                  </div>
                  <h3 className="text-2xl font-headline text-foreground mb-2">Ready to cook?</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Add your ingredients on the left and hit "Find Recipes" to see what ChefMate can whip up for you.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-700">
                  {suggestions.map((dish, idx) => (
                    <Card key={idx} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all cursor-pointer bg-card" onClick={() => setSelectedDish(dish.name)}>
                      <div className="aspect-[16/9] overflow-hidden bg-muted relative">
                        <img 
                          src={`https://picsum.photos/seed/${dish.name}/600/400`} 
                          alt={dish.name}
                          className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                        />
                        <div className="absolute top-3 right-3">
                          <Button 
                            variant="secondary" 
                            size="icon" 
                            className="rounded-full bg-white/90 backdrop-blur-sm shadow-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              // To favorite from here we'd need the full recipe object, but usually users favorite from the detail modal.
                              // Let's just open the modal.
                              setSelectedDish(dish.name);
                            }}
                          >
                            <Heart size={18} className={isFavorite(dish.name) ? "fill-secondary text-secondary" : "text-muted-foreground"} />
                          </Button>
                        </div>
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-2xl font-headline text-foreground group-hover:text-primary transition-colors">
                          {dish.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground line-clamp-2 italic font-body text-lg">
                          {dish.description}
                        </p>
                      </CardContent>
                      <CardFooter className="pt-0 justify-between items-center">
                        <span className="text-xs text-primary font-bold uppercase tracking-wider flex items-center gap-1">
                          View Recipe <ArrowRight size={14} />
                        </span>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="favorites">
              {favorites.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center bg-card/30 rounded-3xl border border-dashed border-primary/10">
                  <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mb-6">
                    <Heart size={40} className="text-muted-foreground" />
                  </div>
                  <h3 className="text-2xl font-headline text-foreground mb-2">No favorites yet</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Save recipes you love to your personal cookbook for easy access later.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-700">
                  {favorites.map((recipe, idx) => (
                    <Card key={idx} className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all cursor-pointer bg-card" onClick={() => setSelectedDish(recipe.dishName)}>
                      <div className="aspect-[16/9] overflow-hidden bg-muted relative">
                        <img 
                          src={`https://picsum.photos/seed/${recipe.dishName}/600/400`} 
                          alt={recipe.dishName}
                          className="w-full h-full object-cover transition-transform group-hover:scale-110 duration-500"
                        />
                        <div className="absolute top-3 right-3 flex gap-2">
                          <Button 
                            variant="destructive" 
                            size="icon" 
                            className="rounded-full shadow-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setFavorites(favorites.filter(f => f.dishName !== recipe.dishName));
                            }}
                          >
                            <Trash2 size={16} />
                          </Button>
                        </div>
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-2xl font-headline text-foreground group-hover:text-primary transition-colors">
                          {recipe.dishName}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="flex gap-2 text-xs text-muted-foreground mb-2">
                          <span>{recipe.preparationTime} prep</span>
                          <span>•</span>
                          <span>{recipe.cookingTime} cook</span>
                        </div>
                        <p className="text-muted-foreground line-clamp-2 italic font-body text-lg">
                          Ingredients: {recipe.ingredients.slice(0, 3).map(i => i.name).join(", ")}...
                        </p>
                      </CardContent>
                      <CardFooter className="pt-0">
                        <span className="text-xs text-primary font-bold uppercase tracking-wider flex items-center gap-1">
                          View Recipe <ArrowRight size={14} />
                        </span>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <RecipeModal 
        dishName={selectedDish} 
        onClose={() => setSelectedDish(null)}
        onToggleFavorite={toggleFavorite}
        isFavorite={selectedDish ? isFavorite(selectedDish) : false}
      />
    </div>
  );
}

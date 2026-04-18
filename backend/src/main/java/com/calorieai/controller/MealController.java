package com.calorieai.controller;

import com.calorieai.entity.Meal;
import com.calorieai.service.MealService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/meals")
@RequiredArgsConstructor
public class MealController {
    private final MealService mealService;

    @PostMapping("/confirm")
    public Meal confirmMeal(@RequestBody Meal meal) {
        return mealService.save(meal);
    }

    @GetMapping("/today")
    public List<Meal> getTodayMeals(@RequestHeader("X-User-Id") String userId) {
        return mealService.getTodayMeals(userId);
    }
}

package com.calorieai.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "meals")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Meal {
    @Id @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(nullable = false)
    private String userId;
    
    private String mealType;
    private Integer totalCalories;
    private Integer totalProtein;
    
    @Column(columnDefinition = "TEXT")
    private String rawVoiceText;
    
    private Instant loggedAt;
}

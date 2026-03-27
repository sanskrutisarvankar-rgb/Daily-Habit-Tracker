package com.habittracker.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "habit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class HabitLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate logDate;

    // MCQ: Options (30, 50, 75, 100)
    private Integer timeUtilizedPercent;

    // MCQ: Yes/No
    private Boolean fullyFocused;

    // Yes/No
    private Boolean onTime;

    // Whether this log was successfully marked as fully complete for streak
    private Boolean countTowardsStreak;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "habit_id", nullable = false)
    @JsonIgnore
    private Habit habit;
}

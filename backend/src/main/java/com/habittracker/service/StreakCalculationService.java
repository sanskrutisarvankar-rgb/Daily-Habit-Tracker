package com.habittracker.service;

import com.habittracker.dto.HabitLogRequest;
import com.habittracker.model.Habit;
import com.habittracker.model.HabitLog;
import com.habittracker.repository.HabitLogRepository;
import com.habittracker.repository.HabitRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class StreakCalculationService {

    private final HabitRepository habitRepository;
    private final HabitLogRepository habitLogRepository;

    @Transactional
    public Habit logHabitCompletion(Long habitId, HabitLogRequest request) {
        Habit habit = habitRepository.findById(habitId)
                .orElseThrow(() -> new RuntimeException("Habit not found"));

        // Create log entry
        HabitLog log = new HabitLog();
        log.setHabit(habit);
        LocalDate logDate = request.getLogDate() != null ? request.getLogDate() : LocalDate.now();
        log.setLogDate(logDate);
        log.setTimeUtilizedPercent(request.getTimeUtilizedPercent());
        log.setFullyFocused(request.getFullyFocused());
        log.setOnTime(request.getOnTime());

        // Check if there is already a log for today (prevent double counting)
        boolean alreadyLoggedToday = habitLogRepository.findByHabitIdAndLogDate(habitId, logDate).isPresent();

        // Count as "done" if they gave at least 30% effort. Focus is a bonus for analytics, but shouldn't destroy the streak!
        boolean countAsDone = request.getTimeUtilizedPercent() != null && request.getTimeUtilizedPercent() >= 30;

        if (countAsDone) {
            log.setCountTowardsStreak(true);
            habit.setMissedDaysCounter(0);
            
            if (!alreadyLoggedToday) {
                // Determine if streak continues
                boolean loggedYesterday = habitLogRepository.findByHabitIdAndLogDate(habitId, logDate.minusDays(1))
                        .map(l -> Boolean.TRUE.equals(l.getCountTowardsStreak()))
                        .orElse(false);
                
                if (loggedYesterday || habit.getCurrentStreak() == 0) {
                    habit.setCurrentStreak(habit.getCurrentStreak() + 1);
                } else {
                    // Last log was more than 1 day ago -> Streak broken! Start fresh at 1.
                    habit.setCurrentStreak(1);
                }
            }
        } else {
            // If they completely failed (time < 30%), it breaks the streak but we still log it
            log.setCountTowardsStreak(false);
            if (!alreadyLoggedToday) {
                habit.setCurrentStreak(0);
                habit.setMissedDaysCounter(habit.getMissedDaysCounter() + 1);
            }
        }

        habitLogRepository.save(log);
        return habitRepository.save(habit);
    }
}

package com.habittracker.controller;

import com.habittracker.dto.HabitDto;
import com.habittracker.dto.HabitLogRequest;
import com.habittracker.model.Habit;
import com.habittracker.model.User;
import com.habittracker.repository.HabitRepository;
import com.habittracker.repository.UserRepository;
import com.habittracker.service.EmailService;
import com.habittracker.service.StreakCalculationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/habits")
@RequiredArgsConstructor
public class HabitController {

    private final HabitRepository habitRepository;
    private final UserRepository userRepository;
    private final StreakCalculationService streakService;
    private final EmailService emailService;

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Habit>> getUserHabits(@PathVariable Long userId) {
        return ResponseEntity.ok(habitRepository.findByUserId(userId));
    }

    @PostMapping("/user/{userId}")
    public ResponseEntity<?> createHabit(@PathVariable Long userId, @RequestBody HabitDto habitDto) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");

        if (habitRepository.findByUserId(userId).size() >= 7) {
            return ResponseEntity.badRequest().body("Maximum 7 habits allowed.");
        }

        Habit habit = new Habit();
        habit.setName(habitDto.getName());
        habit.setReminderTime(habitDto.getReminderTime());
        habit.setWindowDuration(habitDto.getWindowDuration());
        habit.setUser(user);

        Habit saved = habitRepository.save(habit);
        return ResponseEntity.ok(saved);
    }

    @PostMapping("/{habitId}/log")
    public ResponseEntity<?> logHabit(@PathVariable Long habitId, @RequestBody HabitLogRequest request) {
        try {
            Habit updatedHabit = streakService.logHabitCompletion(habitId, request);
            return ResponseEntity.ok(updatedHabit);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
    @PutMapping("/{habitId}")
    public ResponseEntity<?> updateHabit(@PathVariable Long habitId, @RequestBody HabitDto habitDto) {
        Habit habit = habitRepository.findById(habitId).orElse(null);
        if (habit == null) return ResponseEntity.badRequest().body("Habit not found");
        
        habit.setName(habitDto.getName());
        habit.setReminderTime(habitDto.getReminderTime());
        habit.setWindowDuration(habitDto.getWindowDuration());
        
        Habit saved = habitRepository.save(habit);
        return ResponseEntity.ok(saved);
    }
    
    @DeleteMapping("/{habitId}")
    public ResponseEntity<?> deleteHabit(@PathVariable Long habitId) {
        habitRepository.deleteById(habitId);
        return ResponseEntity.ok().body("Deleted successfully");
    }

    @GetMapping("/test-email/{userId}")
    public ResponseEntity<?> testEmail(@PathVariable Long userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return ResponseEntity.badRequest().body("User not found");
        
        emailService.sendEmail(
            user.getEmail(),
            "🚀 Habit Forest Test Notification",
            "This is a manual test to verify your email system is active! If you see this in your terminal logs, the system is working perfectly."
        );
        return ResponseEntity.ok("Test email dispatched to logs!");
    }
}

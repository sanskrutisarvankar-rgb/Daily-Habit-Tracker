package com.habittracker.service;

import com.habittracker.model.Habit;
import com.habittracker.model.User;
import com.habittracker.repository.HabitRepository;
import com.habittracker.repository.UserRepository;
import com.habittracker.repository.NotificationRepository;
import com.habittracker.repository.HabitLogRepository;
import com.habittracker.model.Notification;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
public class ReminderScheduler {

    private final HabitRepository habitRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final AiSuggestionService aiService;
    private final NotificationRepository notificationRepository;
    private final HabitLogRepository habitLogRepository;

    // Run every minute
    @org.springframework.transaction.annotation.Transactional
    @Scheduled(cron = "0 * * * * *")
    public void sendMinuteReminders() {
        java.time.ZonedDateTime kolkataTime = java.time.ZonedDateTime.now(java.time.ZoneId.of("Asia/Kolkata"));
        String now = kolkataTime.format(java.time.format.DateTimeFormatter.ofPattern("HH:mm"));
        System.out.println("[CRON] Checking reminders for time: " + now + " (Kolkata Time: " + kolkataTime + ")");
        
        List<Habit> habits = habitRepository.findAll();
        System.out.println("[CRON] Total habits in DB: " + habits.size());
        for (Habit h : habits) {
             System.out.println("[DEBUG] Habit: " + h.getName() + ", Time: " + h.getReminderTime() + " UserID: " + h.getUser().getId());
        }

        for (Habit habit : habits) {
            String habitTime = habit.getReminderTime();
            if (habitTime != null) {
                if (habitTime.equals(now)) {
                    String email = habit.getUser().getEmail();
                    System.out.println("[CRON] Found match for habit '" + habit.getName() + "' with time " + habitTime + ". Sending to: " + email);
                    
                    Notification n = new Notification();
                    n.setUserId(habit.getUser().getId());
                    n.setMessage("Time for habit: " + habit.getName());
                    notificationRepository.save(n);
                    
                    if (email != null) {
                        emailService.sendEmail(
                            email, 
                            "⏰ Time for your habit: " + habit.getName(),
                            "Hello " + habit.getUser().getUsername() + ",\n\n" +
                            "It is " + now + "! Time to work on your habit: " + habit.getName() + ".\n\n" +
                            "Keep up the streak of " + habit.getCurrentStreak() + " days! 🌿"
                        );
                    }
                }
            }
        }
    }

    // Daily midnight check for skipped/missed habits
    @Transactional
    @Scheduled(cron = "0 0 0 * * *")
    public void processMissedHabits() {
        LocalDate yesterday = LocalDate.now().minusDays(1);
        System.out.println("[CRON] Checking for missed habits on: " + yesterday);
        
        List<Habit> habits = habitRepository.findAll();
        for (Habit h : habits) {
            boolean logged = habitLogRepository.findByHabitIdAndLogDate(h.getId(), yesterday).isPresent();
            if (!logged) {
                System.out.println("[CRON] Habit '" + h.getName() + "' (ID: " + h.getId() + ") was missed yesterday. Resetting streak.");
                h.setCurrentStreak(0);
                h.setMissedDaysCounter(h.getMissedDaysCounter() + 1);
                habitRepository.save(h);
            }
        }
    }

    // Run daily at 9:00 AM for AI suggestions
    @Scheduled(cron = "0 0 9 * * *")
    public void sendDailyAiSuggestions() {
        List<User> users = userRepository.findAll();
        for (User user : users) {
             if (user.getEmail() != null) {
                 String suggestion = aiService.getPersonalizedSuggestions(user.getId());
                 
                 // Save Browser Notification
                 Notification n = new Notification();
                 n.setUserId(user.getId());
                 n.setMessage("🌿 AI Suggestion: " + (suggestion.length() > 50 ? suggestion.substring(0, 47) + "..." : suggestion));
                 notificationRepository.save(n);

                 emailService.sendEmail(
                     user.getEmail(),
                     "🌿 Your Daily AI Habit Coach Suggestion",
                     "Good morning " + user.getUsername() + ",\n\n" +
                     "Here is your personalized suggestion for today:\n\n" +
                     suggestion + "\n\n" +
                     "Have a productive day!"
                 );
             }
        }
    }
}

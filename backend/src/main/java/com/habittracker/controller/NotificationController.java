package com.habittracker.controller;

import com.habittracker.model.Notification;
import com.habittracker.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/{userId}")
    public List<Notification> getUserNotifications(@PathVariable Long userId) {
        List<Notification> notifications = notificationRepository.findByUserId(userId);
        // Clear notifications after they are fetched so they don't pop up forever
        if (!notifications.isEmpty()) {
            notificationRepository.deleteAll(notifications);
        }
        return notifications;
    }
}

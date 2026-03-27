package com.habittracker.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @org.springframework.beans.factory.annotation.Value("${spring.mail.username}")
    private String senderEmail;

    public void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(senderEmail);
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            
            // In a real scenario, this would send an email. 
            // Since we're in dev mode, we also log it to the console.
            System.out.println("--------------------------------------------------");
            System.out.println("DISPATCHING EMAIL TO: " + to);
            System.out.println("SUBJECT: " + subject);
            System.out.println("BODY: " + body);
            System.out.println("--------------------------------------------------");
            
            mailSender.send(message);
        } catch (Exception e) {
            System.err.println("Email failed to send (this is normal if SMTP is not configured): " + e.getMessage());
            e.printStackTrace();
        }
    }
}

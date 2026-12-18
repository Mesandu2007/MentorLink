
package com.example.mentorlink.service;

import com.example.mentorlink.config.RabbitMQConfig;
import com.example.mentorlink.messaging.EmailMessage;

import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class EmailService {

    private final RabbitTemplate rabbitTemplate;

    public EmailService(RabbitTemplate rabbitTemplate) {
        this.rabbitTemplate = rabbitTemplate;
    }

    public void sendEmail(
            String recipient,
            String subject,
            String templateName,
            Map<String, Object> variables) {

        System.out.println("=================================");
        System.out.println("PUBLISHING EMAIL TO RABBITMQ");
        System.out.println("Recipient: " + recipient);
        System.out.println("Subject: " + subject);
        System.out.println("Template: " + templateName);

        EmailMessage emailMessage = new EmailMessage(
                recipient, subject, templateName, variables);

        rabbitTemplate.convertAndSend(
                RabbitMQConfig.EMAIL_QUEUE,
                emailMessage
        );

        System.out.println("EMAIL PUBLISHED SUCCESSFULLY");
        System.out.println("=================================");
    }
}


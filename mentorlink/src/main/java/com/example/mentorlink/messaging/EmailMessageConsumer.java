
package com.example.mentorlink.messaging;

import com.example.mentorlink.config.RabbitMQConfig;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.Map;

@Component
public class EmailMessageConsumer {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final String fromAddress;

    public EmailMessageConsumer(
            JavaMailSender mailSender,
            TemplateEngine templateEngine,
            @Value("${app.mail.from}") String fromAddress) {

        this.mailSender = mailSender;
        this.templateEngine = templateEngine;
        this.fromAddress = fromAddress;
    }

    @RabbitListener(queues = RabbitMQConfig.EMAIL_QUEUE)
    public void consumeEmail(EmailMessage emailMessage) {

        System.out.println("=================================");
        System.out.println("EMAIL MESSAGE RECEIVED FROM RABBITMQ");
        System.out.println("Recipient: " + emailMessage.getRecipient());
        System.out.println("Template: " + emailMessage.getTemplateName());





        try {
            Context context = new Context();

            Map<String, Object> variables = emailMessage.getVariables();

            if (variables != null) {
                context.setVariables(variables);
            }

            String templatePath =
                    "email/" + emailMessage.getTemplateName();

            String htmlContent =
                    templateEngine.process(templatePath, context);

            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper = new MimeMessageHelper(
                    message,
                    true,
                    "UTF-8"
            );

            helper.setFrom(fromAddress);
            helper.setTo(emailMessage.getRecipient());
            helper.setSubject(emailMessage.getSubject());
            helper.setText(htmlContent, true);

            mailSender.send(message);


            System.out.println("EMAIL SENT SUCCESSFULLY!");

        } catch (MessagingException e) {
            throw new IllegalStateException(
                    "Failed to prepare the email message.", e);
        }
    }
}

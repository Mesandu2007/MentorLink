
package com.example.mentorlink.messaging;

import java.util.Map;

public class EmailMessage {

    private String recipient;
    private String subject;
    private String templateName;
    private Map<String, Object> variables;

    public EmailMessage() {
    }

    public EmailMessage(
            String recipient,
            String subject,
            String templateName,
            Map<String, Object> variables) {

        this.recipient = recipient;
        this.subject = subject;
        this.templateName = templateName;
        this.variables = variables;
    }

    public String getRecipient() {
        return recipient;
    }

    public void setRecipient(String recipient) {
        this.recipient = recipient;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public String getTemplateName() {
        return templateName;
    }

    public void setTemplateName(String templateName) {
        this.templateName = templateName;
    }

    public Map<String, Object> getVariables() {
        return variables;
    }

    public void setVariables(Map<String, Object> variables) {
        this.variables = variables;
    }
}

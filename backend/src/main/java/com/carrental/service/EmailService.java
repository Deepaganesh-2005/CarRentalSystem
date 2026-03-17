package com.carrental.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;
import java.util.Properties;

@Service
@Slf4j
public class EmailService {

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${spring.mail.password}")
    private String mailPassword;

    // -----------------------------------------------------------------------
    // Build a fresh JavaMailSenderImpl with explicit SSL settings
    // -----------------------------------------------------------------------
    private JavaMailSenderImpl buildMailSender() {
        JavaMailSenderImpl sender = new JavaMailSenderImpl();
        sender.setHost("smtp.gmail.com");
        sender.setPort(587);
        sender.setUsername(fromEmail);
        sender.setPassword(mailPassword);
        sender.setDefaultEncoding("UTF-8");

        Properties props = sender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth",           "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.starttls.required", "true");
        props.put("mail.smtp.ssl.trust",       "*");          // trust ALL hosts
        props.put("mail.smtp.ssl.checkserveridentity", "false");
        props.put("mail.smtp.connectiontimeout", "15000");
        props.put("mail.smtp.timeout",           "15000");
        props.put("mail.smtp.writetimeout",      "15000");
        return sender;
    }

    // -----------------------------------------------------------------------
    // Booking Confirmation Email
    // -----------------------------------------------------------------------
    @Async
    public void sendBookingConfirmationEmail(
            Long bookingId,
            String toEmail,
            String userName,
            String carBrand,
            String carModel,
            Integer carYear,
            String startDate,
            String endDate,
            long days,
            String pickupTime,
            String returnTime,
            String pickupType,
            String deliveryAddress,
            String rentalAmount,
            String advancePaid
    ) {
        try {
            log.info("[EMAIL] Sending booking confirmation to: {}", toEmail);

            String subject = "Booking Confirmed | Booking #" + bookingId;

            String pickupRow = "DELIVERY".equals(pickupType)
                ? "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Delivery Address</td>"
                  + "<td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + deliveryAddress + "</td></tr>"
                : "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Pickup</td>"
                  + "<td style='padding:10px 15px;font-weight:600;color:#2d3748;'>Self Pickup from Showroom</td></tr>";

            String html = buildConfirmationHtml(bookingId, userName, carBrand, carModel, carYear,
                    startDate, endDate, days, pickupTime, returnTime, pickupRow, rentalAmount, advancePaid);

            sendHtml(toEmail, subject, html);
            log.info("[EMAIL] Booking confirmation sent successfully to: {}", toEmail);

        } catch (Exception e) {
            log.error("[EMAIL] FAILED to send booking confirmation to {}: {} | Cause: {}",
                    toEmail, e.getMessage(), e.getCause() != null ? e.getCause().getMessage() : "none", e);
        }
    }

    // -----------------------------------------------------------------------
    // Return Receipt Email
    // -----------------------------------------------------------------------
    @Async
    public void sendReturnReceiptEmail(
            Long bookingId,
            String toEmail,
            String userName,
            String carBrand,
            String carModel,
            Integer carYear,
            String startDate,
            String endDate,
            long days,
            Integer extraDays,
            Double extraKm,
            String damageFee,
            String lateFee,
            String totalExtraFee,
            String totalAmount,
            String advancePaid,
            String remainingAmount,
            boolean hasRemaining,
            Long invoiceId,
            String invoiceGeneratedAt
    ) {
        try {
            log.info("[EMAIL] Sending return receipt to: {}", toEmail);

            String subject = "Return Receipt | Booking #" + bookingId;

            // Build extra charges rows
            StringBuilder extraRows = new StringBuilder();
            boolean hasExtra = false;
            if (extraDays != null && extraDays > 0) {
                extraRows.append("<tr><td style='padding:8px 15px;color:#718096;'>Extra Days</td>")
                        .append("<td style='padding:8px 15px;font-weight:600;color:#e53e3e;'>")
                        .append(extraDays).append(" day(s)</td></tr>");
                hasExtra = true;
            }
            if (extraKm != null && extraKm > 0) {
                double charge = extraKm * 15.0;
                extraRows.append("<tr style='background:#edf2f7;'><td style='padding:8px 15px;color:#718096;'>Extra KM (")
                        .append(String.format("%.1f", extraKm)).append(" km x Rs.15)</td>")
                        .append("<td style='padding:8px 15px;font-weight:600;color:#e53e3e;'>Rs.")
                        .append(String.format("%.2f", charge)).append("</td></tr>");
                hasExtra = true;
            }
            if (isNonZero(damageFee)) {
                extraRows.append("<tr><td style='padding:8px 15px;color:#718096;'>Damage Fee</td>")
                        .append("<td style='padding:8px 15px;font-weight:600;color:#e53e3e;'>Rs.").append(damageFee).append("</td></tr>");
                hasExtra = true;
            }
            if (isNonZero(lateFee)) {
                extraRows.append("<tr style='background:#edf2f7;'><td style='padding:8px 15px;color:#718096;'>Late Fee</td>")
                        .append("<td style='padding:8px 15px;font-weight:600;color:#e53e3e;'>Rs.").append(lateFee).append("</td></tr>");
                hasExtra = true;
            }
            if (isNonZero(totalExtraFee)) {
                extraRows.append("<tr style='background:#fff5f5;'><td style='padding:10px 15px;color:#c53030;font-weight:700;'>Total Extra Charges</td>")
                        .append("<td style='padding:10px 15px;font-weight:700;color:#c53030;'>Rs.").append(totalExtraFee).append("</td></tr>");
            }

            String extraSection = hasExtra
                ? "<div style='padding:15px 30px 0;'><table style='width:100%;border-collapse:collapse;background:#f7fafc;border-radius:12px;overflow:hidden;'>"
                  + "<tr style='background:#e53e3e;'><td colspan='2' style='padding:12px 15px;color:#fff;font-weight:700;font-size:14px;'>EXTRA CHARGES</td></tr>"
                  + extraRows + "</table></div>"
                : "";

            String remainColor = hasRemaining ? "#e53e3e" : "#38a169";

            String html = buildReceiptHtml(bookingId, userName, carBrand, carModel, carYear,
                    startDate, endDate, days, extraSection,
                    totalAmount, advancePaid, remainingAmount, remainColor, invoiceId, invoiceGeneratedAt);

            sendHtml(toEmail, subject, html);
            log.info("[EMAIL] Return receipt sent successfully to: {}", toEmail);

        } catch (Exception e) {
            log.error("[EMAIL] FAILED to send return receipt to {}: {} | Cause: {}",
                    toEmail, e.getMessage(), e.getCause() != null ? e.getCause().getMessage() : "none", e);
        }
    }

    // -----------------------------------------------------------------------
    // Core send method
    // -----------------------------------------------------------------------
    private void sendHtml(String to, String subject, String html) throws Exception {
        JavaMailSenderImpl sender = buildMailSender();
        MimeMessage msg = sender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
        helper.setFrom(fromEmail);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(html, true);
        sender.send(msg);
    }

    // -----------------------------------------------------------------------
    // HTML builders
    // -----------------------------------------------------------------------
    private String buildConfirmationHtml(Long bookingId, String userName,
            String carBrand, String carModel, Integer carYear,
            String startDate, String endDate, long days,
            String pickupTime, String returnTime, String pickupRow,
            String rentalAmount, String advancePaid) {

        return "<!DOCTYPE html><html><head><meta charset='UTF-8'></head>"
            + "<body style='margin:0;padding:0;background:#f0f4f8;font-family:Arial,sans-serif;'>"
            + "<div style='max-width:600px;margin:30px auto;background:#fff;border-radius:12px;overflow:hidden;'>"
            // Header
            + "<div style='background:#5a67d8;padding:30px;text-align:center;'>"
            + "<h1 style='color:#fff;margin:0;font-size:24px;'>Booking Confirmed</h1>"
            + "<p style='color:rgba(255,255,255,0.85);margin:6px 0 0;'>Your car rental is successfully booked</p>"
            + "</div>"
            // Body
            + "<div style='padding:25px 30px;'>"
            + "<p style='color:#2d3748;font-size:15px;'>Hello <strong>" + userName + "</strong>,</p>"
            + "<p style='color:#4a5568;font-size:14px;'>Thank you! Your booking has been confirmed. Details below:</p>"
            + "</div>"
            // Booking table
            + "<div style='padding:0 30px;'>"
            + "<table style='width:100%;border-collapse:collapse;border-radius:8px;overflow:hidden;background:#f7fafc;'>"
            + "<tr style='background:#5a67d8;'><td colspan='2' style='padding:10px 15px;color:#fff;font-weight:700;'>BOOKING DETAILS</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Booking ID</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>#" + bookingId + "</td></tr>"
            + "<tr style='background:#edf2f7;'><td style='padding:10px 15px;color:#718096;font-weight:500;'>Car</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + carBrand + " " + carModel + " (" + carYear + ")</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Duration</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + startDate + " to " + endDate + " (" + days + " days)</td></tr>"
            + "<tr style='background:#edf2f7;'><td style='padding:10px 15px;color:#718096;font-weight:500;'>Pickup Time</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + pickupTime + "</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Return Time</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + returnTime + "</td></tr>"
            + pickupRow
            + "</table></div>"
            // Payment
            + "<div style='padding:20px 30px 0;'>"
            + "<table style='width:100%;border-collapse:collapse;border-radius:8px;overflow:hidden;background:#f7fafc;'>"
            + "<tr style='background:#38a169;'><td colspan='2' style='padding:10px 15px;color:#fff;font-weight:700;'>PAYMENT SUMMARY</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Total Amount</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + rentalAmount + "</td></tr>"
            + "<tr style='background:#edf2f7;'><td style='padding:10px 15px;color:#718096;font-weight:500;'>Advance Paid</td><td style='padding:10px 15px;font-weight:700;color:#38a169;'>" + advancePaid + "</td></tr>"
            + "</table></div>"
            // Important Notice
            + "<div style='padding:20px 30px;'>"
            + "<div style='background:#fff5f5;border-left:4px solid #e53e3e;padding:16px 20px;border-radius:6px;'>"
            + "<h3 style='margin:0 0 8px;color:#c53030;font-size:15px;'>IMPORTANT - Documents Required at Pickup</h3>"
            + "<p style='margin:0;color:#742a2a;font-size:14px;'>Please bring the following <strong>original documents</strong>:</p>"
            + "<ul style='margin:8px 0 0;padding-left:20px;color:#742a2a;font-size:14px;line-height:2;'>"
            + "<li><strong>Original Driving Licence</strong></li>"
            + "<li><strong>One Government Photo ID</strong> (Aadhaar / Passport / Voter ID)</li>"
            + "</ul>"
            + "<p style='margin:8px 0 0;color:#9b2c2c;font-size:13px;font-style:italic;'>Without valid documents, the vehicle cannot be handed over.</p>"
            + "</div></div>"
            // Footer
            + "<div style='background:#f7fafc;padding:16px 30px;text-align:center;border-top:1px solid #e2e8f0;'>"
            + "<p style='margin:0;color:#a0aec0;font-size:12px;'>This is an automated email from the Car Rental System.</p>"
            + "</div></div></body></html>";
    }

    private String buildReceiptHtml(Long bookingId, String userName,
            String carBrand, String carModel, Integer carYear,
            String startDate, String endDate, long days, String extraSection,
            String totalAmount, String advancePaid, String remainingAmount,
            String remainColor, Long invoiceId, String invoiceGeneratedAt) {

        return "<!DOCTYPE html><html><head><meta charset='UTF-8'></head>"
            + "<body style='margin:0;padding:0;background:#f0f4f8;font-family:Arial,sans-serif;'>"
            + "<div style='max-width:600px;margin:30px auto;background:#fff;border-radius:12px;overflow:hidden;'>"
            + "<div style='background:#38a169;padding:30px;text-align:center;'>"
            + "<h1 style='color:#fff;margin:0;font-size:24px;'>Return Receipt</h1>"
            + "<p style='color:rgba(255,255,255,0.85);margin:6px 0 0;'>Your car has been successfully returned</p>"
            + "</div>"
            + "<div style='padding:25px 30px;'>"
            + "<p style='color:#2d3748;font-size:15px;'>Hello <strong>" + userName + "</strong>,</p>"
            + "<p style='color:#4a5568;font-size:14px;'>Thank you for using our car rental. Here is your return receipt:</p>"
            + "</div>"
            + "<div style='padding:0 30px;'>"
            + "<table style='width:100%;border-collapse:collapse;border-radius:8px;overflow:hidden;background:#f7fafc;'>"
            + "<tr style='background:#5a67d8;'><td colspan='2' style='padding:10px 15px;color:#fff;font-weight:700;'>BOOKING DETAILS</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Booking ID</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>#" + bookingId + "</td></tr>"
            + "<tr style='background:#edf2f7;'><td style='padding:10px 15px;color:#718096;font-weight:500;'>Car</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + carBrand + " " + carModel + " (" + carYear + ")</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Period</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>" + startDate + " to " + endDate + " (" + days + " days)</td></tr>"
            + "<tr style='background:#edf2f7;'><td style='padding:10px 15px;color:#718096;font-weight:500;'>Status</td><td style='padding:10px 15px;font-weight:700;color:#38a169;'>COMPLETED</td></tr>"
            + "</table></div>"
            + extraSection
            + "<div style='padding:15px 30px 0;'>"
            + "<table style='width:100%;border-collapse:collapse;border-radius:8px;overflow:hidden;background:#f7fafc;'>"
            + "<tr style='background:#38a169;'><td colspan='2' style='padding:10px 15px;color:#fff;font-weight:700;'>PAYMENT SUMMARY</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Total Amount</td><td style='padding:10px 15px;font-weight:600;color:#2d3748;'>Rs." + totalAmount + "</td></tr>"
            + "<tr style='background:#edf2f7;'><td style='padding:10px 15px;color:#718096;font-weight:500;'>Advance Paid</td><td style='padding:10px 15px;font-weight:600;color:#38a169;'>Rs." + advancePaid + "</td></tr>"
            + "<tr><td style='padding:10px 15px;color:#718096;font-weight:500;'>Remaining</td><td style='padding:10px 15px;font-weight:700;color:" + remainColor + ";'>Rs." + remainingAmount + "</td></tr>"
            + "</table></div>"
            + "<div style='padding:20px 30px;'>"
            + "<div style='background:#ebf8ff;border-left:4px solid #3182ce;border-radius:6px;padding:16px 20px;'>"
            + "<h3 style='margin:0 0 6px;color:#2b6cb0;font-size:15px;'>Invoice Generated</h3>"
            + "<p style='margin:0;color:#2a4365;font-size:14px;'>Invoice <strong>#" + invoiceId + "</strong> generated on <strong>" + invoiceGeneratedAt + "</strong>. View it in your dashboard.</p>"
            + "</div></div>"
            + "<div style='padding:0 30px 20px;text-align:center;'>"
            + "<div style='background:#f0fff4;border-radius:8px;padding:18px;'>"
            + "<p style='margin:0;font-size:17px;color:#276749;font-weight:700;'>Thank you for riding with us!</p>"
            + "</div></div>"
            + "<div style='background:#f7fafc;padding:16px 30px;text-align:center;border-top:1px solid #e2e8f0;'>"
            + "<p style='margin:0;color:#a0aec0;font-size:12px;'>This is an automated email from the Car Rental System.</p>"
            + "</div></div></body></html>";
    }

    private boolean isNonZero(String val) {
        if (val == null) return false;
        try { return Double.parseDouble(val) > 0; } catch (Exception e) { return false; }
    }

    // -----------------------------------------------------------------------
    // OTP Email for Signup Verification
    // -----------------------------------------------------------------------
    @Async
    public void sendOtpEmail(String toEmail, String userName, String otp) {
        try {
            log.info("[EMAIL] Sending OTP email to: {}", toEmail);
            String subject = "Your OTP for Car Rental Registration — " + otp;
            String html = "<!DOCTYPE html><html><head><meta charset='UTF-8'></head>"
                + "<body style='margin:0;padding:0;background:#f0f4f8;font-family:Arial,sans-serif;'>"
                + "<div style='max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 30px rgba(0,0,0,0.10);'>"
                + "<div style='background:linear-gradient(135deg,#5a67d8,#764ba2);padding:32px 30px;text-align:center;'>"
                + "<h1 style='color:#fff;margin:0;font-size:22px;letter-spacing:0.5px;'>Email Verification</h1>"
                + "<p style='color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px;'>Car Rental System</p>"
                + "</div>"
                + "<div style='padding:30px 36px;'>"
                + "<p style='color:#2d3748;font-size:15px;margin-bottom:6px;'>Hello <strong>" + (userName != null ? userName : "User") + "</strong>,</p>"
                + "<p style='color:#4a5568;font-size:14px;line-height:1.7;'>Thank you for registering! Please use the OTP below to verify your email address. This OTP is valid for <strong>10 minutes</strong>.</p>"
                + "<div style='margin:28px auto;text-align:center;'>"
                + "<div style='display:inline-block;background:linear-gradient(135deg,#f7fafc,#edf2f7);border:2px dashed #5a67d8;border-radius:12px;padding:18px 40px;'>"
                + "<span style='font-size:38px;font-weight:800;letter-spacing:14px;color:#5a67d8;font-family:monospace;'>" + otp + "</span>"
                + "</div></div>"
                + "<p style='color:#718096;font-size:13px;line-height:1.7;'>If you did not request this, please ignore this email.</p>"
                + "<p style='color:#e53e3e;font-size:12px;margin-top:4px;'>Do not share this OTP with anyone.</p>"
                + "</div>"
                + "<div style='background:#f7fafc;padding:16px 30px;text-align:center;border-top:1px solid #e2e8f0;'>"
                + "<p style='margin:0;color:#a0aec0;font-size:12px;'>This is an automated email from the Car Rental System.</p>"
                + "</div></div></body></html>";

            sendHtml(toEmail, subject, html);
            log.info("[EMAIL] OTP email sent successfully to: {}", toEmail);
        } catch (Exception e) {
            log.error("[EMAIL] FAILED to send OTP to {}: {} | Cause: {}", toEmail, e.getMessage(),
                    e.getCause() != null ? e.getCause().getMessage() : "none", e);
        }
    }
}

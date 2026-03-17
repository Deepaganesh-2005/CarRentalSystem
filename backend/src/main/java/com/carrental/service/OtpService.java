package com.carrental.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Manages OTP generation, storage (in-memory), and verification.
 * OTPs expire after 10 minutes.
 */
@Service
@Slf4j
public class OtpService {

    private static final int OTP_LENGTH = 6;
    private static final int OTP_EXPIRY_MINUTES = 10;
    private final SecureRandom random = new SecureRandom();

    // email -> OtpEntry
    private final Map<String, OtpEntry> store = new ConcurrentHashMap<>();

    /**
     * Generates a new 6-digit OTP for the given email and returns it.
     */
    public String generateOtp(String email) {
        int code = 100000 + random.nextInt(900000); // 100000–999999
        String otp = String.valueOf(code);
        store.put(email.toLowerCase(), new OtpEntry(otp, LocalDateTime.now().plusMinutes(OTP_EXPIRY_MINUTES)));
        log.info("[OTP] Generated OTP for {}", email);
        return otp;
    }

    /**
     * Verifies the OTP. Returns true if valid, false otherwise.
     * Removes the OTP from store on successful verification.
     */
    public boolean verifyOtp(String email, String otp) {
        OtpEntry entry = store.get(email.toLowerCase());
        if (entry == null) {
            log.warn("[OTP] No OTP found for {}", email);
            return false;
        }
        if (entry.expiry().isBefore(LocalDateTime.now())) {
            store.remove(email.toLowerCase());
            log.warn("[OTP] OTP expired for {}", email);
            return false;
        }
        if (!entry.otp().equals(otp.trim())) {
            log.warn("[OTP] Incorrect OTP for {}", email);
            return false;
        }
        // Mark as verified (remove so it can't be reused)
        store.remove(email.toLowerCase());
        // Store a verified marker so the register endpoint can confirm
        store.put("VERIFIED:" + email.toLowerCase(), new OtpEntry("VERIFIED", LocalDateTime.now().plusMinutes(15)));
        log.info("[OTP] OTP verified successfully for {}", email);
        return true;
    }

    /**
     * Returns true if the email was recently OTP-verified (within 15 minutes).
     * Consumes the verified marker.
     */
    public boolean isVerified(String email) {
        OtpEntry entry = store.get("VERIFIED:" + email.toLowerCase());
        if (entry != null && entry.expiry().isAfter(LocalDateTime.now())) {
            store.remove("VERIFIED:" + email.toLowerCase());
            return true;
        }
        return false;
    }

    private record OtpEntry(String otp, LocalDateTime expiry) {}
}

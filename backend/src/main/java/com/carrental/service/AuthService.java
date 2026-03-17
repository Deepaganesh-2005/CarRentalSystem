package com.carrental.service;

import com.carrental.dto.*;
import com.carrental.entity.*;
import com.carrental.repository.*;
import com.carrental.security.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CityRepository cityRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final OtpService otpService;
    private final EmailService emailService;

    /**
     * Step 1: Send OTP to the provided email.
     */
    public void sendOtp(String email, String name) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email already registered. Please login.");
        }
        String otp = otpService.generateOtp(email);
        emailService.sendOtpEmail(email, name, otp);
    }

    /**
     * Step 2: Verify the OTP entered by the user.
     */
    public boolean verifyOtp(String email, String otp) {
        return otpService.verifyOtp(email, otp);
    }

    /**
     * Step 3: Register - only if OTP was verified.
     */
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        if (!otpService.isVerified(request.getEmail())) {
            throw new RuntimeException("Email not verified. Please verify OTP first.");
        }

        Role customerRole = roleRepository.findByName("CUSTOMER")
                .orElseThrow(() -> new RuntimeException("Role CUSTOMER not found"));

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(customerRole)
                .build();

        if (request.getCityId() != null) {
            City city = cityRepository.findById(request.getCityId()).orElse(null);
            user.setCity(city);
        }

        userRepository.save(user);

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = tokenProvider.generateToken(authentication);

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().getName())
                .userId(user.getId())
                .cityId(user.getCity() != null ? user.getCity().getId() : null)
                .cityName(user.getCity() != null ? user.getCity().getName() : null)
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = tokenProvider.generateToken(authentication);

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .name(user.getName())
                .role(user.getRole().getName())
                .userId(user.getId())
                .cityId(user.getCity() != null ? user.getCity().getId() : null)
                .cityName(user.getCity() != null ? user.getCity().getName() : null)
                .build();
    }
}

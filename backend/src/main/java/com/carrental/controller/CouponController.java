package com.carrental.controller;

import com.carrental.dto.ApiResponse;
import com.carrental.dto.CouponRequest;
import com.carrental.entity.*;
import com.carrental.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequiredArgsConstructor
public class CouponController {

    private final CouponRepository couponRepository;
    private final BookingCouponRepository bookingCouponRepository;
    private final BookingRepository bookingRepository;
    private final BookingPaymentRepository paymentRepository;
    private final InvoiceRepository invoiceRepository;

    // ── PUBLIC: get all valid coupons (for booking page) ──────────────────────
    @GetMapping("/api/coupons/valid")
    public ResponseEntity<ApiResponse> getValidCoupons() {
        List<Coupon> valid = couponRepository.findValidCoupons(LocalDate.now());
        return ResponseEntity.ok(ApiResponse.success("Valid coupons", valid));
    }

    // ── PUBLIC: get all coupons ────────────────────────────────────────────────
    @GetMapping("/api/coupons")
    public ResponseEntity<ApiResponse> getAllCoupons() {
        return ResponseEntity.ok(ApiResponse.success("All coupons", couponRepository.findAll()));
    }

    // ── ADMIN: create coupon ───────────────────────────────────────────────────
    @PostMapping("/api/admin/coupons")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> createCoupon(@RequestBody CouponRequest request) {
        try {
            if (couponRepository.findByCode(request.getCode()).isPresent()) {
                return ResponseEntity.badRequest()
                        .body(ApiResponse.error("Coupon code already exists"));
            }
            Coupon coupon = Coupon.builder()
                    .code(request.getCode().toUpperCase().trim())
                    .discountPercent(request.getDiscountPercent())
                    .validFrom(request.getValidFrom())
                    .validTo(request.getValidTo())
                    .build();
            return ResponseEntity.ok(ApiResponse.success("Coupon created", couponRepository.save(coupon)));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── ADMIN: delete coupon ───────────────────────────────────────────────────
    @DeleteMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse> deleteCoupon(@PathVariable Long id) {
        couponRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.success("Coupon deleted"));
    }

    // ── CUSTOMER: apply coupon to a booking ───────────────────────────────────
    @PostMapping("/api/bookings/{bookingId}/apply-coupon")
    public ResponseEntity<ApiResponse> applyCoupon(
            @PathVariable Long bookingId,
            @RequestBody Map<String, String> body) {
        try {
            String code = body.get("code");
            if (code == null || code.isBlank()) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Coupon code is required"));
            }

            // 1. Check coupon exists
            Coupon coupon = couponRepository.findByCode(code.toUpperCase().trim())
                    .orElseThrow(() -> new RuntimeException("Coupon code not found"));

            // 2. Check coupon validity date
            LocalDate today = LocalDate.now();
            if (today.isBefore(coupon.getValidFrom()) || today.isAfter(coupon.getValidTo())) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Coupon has expired or is not yet valid"));
            }

            // 3. One coupon per booking
            if (bookingCouponRepository.existsByBookingId(bookingId)) {
                return ResponseEntity.badRequest().body(ApiResponse.error("A coupon is already applied to this booking"));
            }

            // 4. Get booking and payment
            Booking booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new RuntimeException("Booking not found"));
            BookingPayment payment = paymentRepository.findByBookingId(bookingId)
                    .orElseThrow(() -> new RuntimeException("Payment record not found"));

            // 5. Calculate discount
            BigDecimal rentalAmount = payment.getRentalAmount();
            BigDecimal discountAmount = rentalAmount
                    .multiply(BigDecimal.valueOf(coupon.getDiscountPercent()))
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            BigDecimal discountedTotal = rentalAmount.subtract(discountAmount);

            // 6. Save BookingCoupon record
            BookingCoupon bookingCoupon = BookingCoupon.builder()
                    .booking(booking)
                    .coupon(coupon)
                    .discountAmount(discountAmount)
                    .build();
            bookingCouponRepository.save(bookingCoupon);

            // 7. Update payment rental amount
            payment.setRentalAmount(discountedTotal);
            paymentRepository.save(payment);

            // 8. Update invoice if already generated
            invoiceRepository.findByBookingId(bookingId).ifPresent(invoice -> {
                invoice.setTotalAmount(discountedTotal);
                invoice.setRemainingAmount(discountedTotal.subtract(invoice.getAdvancePaid()));
                invoiceRepository.save(invoice);
            });

            // 9. Return result
            Map<String, Object> result = new HashMap<>();
            result.put("couponCode", coupon.getCode());
            result.put("discountPercent", coupon.getDiscountPercent());
            result.put("discountAmount", discountAmount);
            result.put("originalAmount", rentalAmount);
            result.put("finalAmount", discountedTotal);

            return ResponseEntity.ok(ApiResponse.success("Coupon applied successfully!", result));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(ApiResponse.error(e.getMessage()));
        }
    }

    // ── Check if coupon already applied to booking ─────────────────────────────
    @GetMapping("/api/bookings/{bookingId}/coupon")
    public ResponseEntity<ApiResponse> getAppliedCoupon(@PathVariable Long bookingId) {
        return bookingCouponRepository.findByBookingId(bookingId)
                .map(bc -> {
                    Map<String, Object> result = new HashMap<>();
                    result.put("couponCode", bc.getCoupon().getCode());
                    result.put("discountPercent", bc.getCoupon().getDiscountPercent());
                    result.put("discountAmount", bc.getDiscountAmount());
                    return ResponseEntity.ok(ApiResponse.success("Applied coupon", result));
                })
                .orElse(ResponseEntity.ok(ApiResponse.success("No coupon applied", null)));
    }
}

package com.carrental.service;

import com.carrental.dto.*;
import com.carrental.entity.*;
import com.carrental.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {
    private final BookingRepository bookingRepository;
    private final CarRepository carRepository;
    private final UserRepository userRepository;
    private final BookingPaymentRepository paymentRepository;
    private final TransactionRepository transactionRepository;
    private final CarReturnRepository carReturnRepository;
    private final InvoiceRepository invoiceRepository;
    private final CouponRepository couponRepository;
    private final EmailService emailService;

    @Transactional
    public Booking createBooking(Long userId, BookingRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Car car = carRepository.findById(request.getCarId())
                .orElseThrow(() -> new RuntimeException("Car not found"));

        if (car.getStatus() != Car.CarStatus.AVAILABLE) {
            throw new RuntimeException("Car is not available for booking");
        }

        long days = ChronoUnit.DAYS.between(request.getStartDate(), request.getEndDate());
        if (days <= 0) days = 1;

        BigDecimal rentalAmount;
        if (days >= 7 && car.getWeeklyPrice() != null) {
            long weeks = days / 7;
            long remainingDays = days % 7;
            rentalAmount = car.getWeeklyPrice().multiply(BigDecimal.valueOf(weeks))
                    .add(car.getDailyPrice().multiply(BigDecimal.valueOf(remainingDays)));
        } else {
            rentalAmount = car.getDailyPrice().multiply(BigDecimal.valueOf(days));
        }

        BigDecimal deliveryFee = request.getDeliveryFee() != null ? request.getDeliveryFee() : BigDecimal.ZERO;

        Booking booking = Booking.builder()
                .user(user)
                .car(car)
                .pickupType(Booking.PickupType.valueOf(request.getPickupType()))
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .pickupTime(request.getPickupTime())
                .returnTime(request.getReturnTime())
                .deliveryAddress(request.getDeliveryAddress())
                .distanceKm(request.getDistanceKm())
                .deliveryFee(deliveryFee)
                .status(Booking.BookingStatus.PENDING)
                .build();

        booking = bookingRepository.save(booking);

        // Create payment record (20% advance)
        BigDecimal totalAmount = rentalAmount.add(deliveryFee);
        BigDecimal advanceTarget = totalAmount.multiply(new BigDecimal("0.20")).setScale(2, java.math.RoundingMode.HALF_UP);
        
        BookingPayment payment = BookingPayment.builder()
                .booking(booking)
                .rentalAmount(totalAmount)
                .advanceAmount(advanceTarget)
                .paidAmount(BigDecimal.ZERO)
                .paymentStatus(BookingPayment.PaymentStatus.PENDING)
                .build();
        paymentRepository.save(payment);

        // Update car status
        car.setStatus(Car.CarStatus.BOOKED);
        carRepository.save(car);

        return booking;
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBookingById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Booking not found"));
    }

    @Transactional
    public Booking cancelBooking(Long bookingId, Long userId) {
        Booking booking = getBookingById(bookingId);
        if (!booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("Not authorized to cancel this booking");
        }
        if (booking.getStatus() == Booking.BookingStatus.ONGOING || 
            booking.getStatus() == Booking.BookingStatus.COMPLETED) {
            throw new RuntimeException("Cannot cancel booking in current status");
        }

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        booking.getCar().setStatus(Car.CarStatus.AVAILABLE);
        carRepository.save(booking.getCar());

        return bookingRepository.save(booking);
    }

    @Transactional
    public BookingPayment processAdvancePayment(PaymentRequest request) {
        Booking booking = getBookingById(request.getBookingId());
        BookingPayment payment = paymentRepository.findByBookingId(booking.getId())
                .orElseThrow(() -> new RuntimeException("Payment record not found"));
        
        BigDecimal payAmount = request.getAmount();
        if (payAmount == null) {
            payAmount = payment.getAdvanceAmount();
        }

        payment.setPaidAmount(payAmount);
        payment.setPaymentMethod(request.getPaymentMethod());
        payment.setPaymentStatus(BookingPayment.PaymentStatus.PARTIAL);
        paymentRepository.save(payment);
        
        // Ensure amount is not null for transaction
        if (payAmount == null) payAmount = BigDecimal.ZERO;

        // Create transaction record
        Transaction transaction = Transaction.builder()
                .booking(booking)
                .amount(payAmount)
                .transactionType(Transaction.TransactionType.ADVANCE)
                .build();
        transactionRepository.save(transaction);

        // Confirm booking
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        bookingRepository.save(booking);

        // Send booking confirmation email — extract data now while inside transaction
        try {
            long days = ChronoUnit.DAYS.between(booking.getStartDate(), booking.getEndDate());
            if (days <= 0) days = 1;
            emailService.sendBookingConfirmationEmail(
                booking.getId(),
                booking.getUser().getEmail(),
                booking.getUser().getName(),
                booking.getCar().getBrand(),
                booking.getCar().getModel(),
                booking.getCar().getYear(),
                booking.getStartDate().toString(),
                booking.getEndDate().toString(),
                days,
                booking.getPickupTime() != null ? booking.getPickupTime().toString() : "N/A",
                booking.getReturnTime() != null ? booking.getReturnTime().toString() : "N/A",
                booking.getPickupType() != null ? booking.getPickupType().name() : "SELF_PICKUP",
                booking.getDeliveryAddress() != null ? booking.getDeliveryAddress() : "",
                payment.getRentalAmount() != null ? "Rs." + payment.getRentalAmount().toPlainString() : "N/A",
                payAmount != null ? "Rs." + payAmount.toPlainString() : "N/A"
            );
        } catch (Exception e) {
            log.error("[EMAIL] Booking confirmation email failed for booking #{}: {}", booking.getId(), e.getMessage(), e);
        }

        return payment;
    }

    @Transactional
    public BookingPayment processRentalPayment(PaymentRequest request) {
        Booking booking = getBookingById(request.getBookingId());
        BookingPayment payment = paymentRepository.findByBookingId(booking.getId())
                .orElseThrow(() -> new RuntimeException("Payment record not found"));
        
        BigDecimal payAmount = request.getAmount();
        if (payAmount == null) {
            BigDecimal rental = payment.getRentalAmount() != null ? payment.getRentalAmount() : BigDecimal.ZERO;
            BigDecimal paid = payment.getPaidAmount() != null ? payment.getPaidAmount() : BigDecimal.ZERO;
            payAmount = rental.subtract(paid);
        }

        BigDecimal currentPaid = payment.getPaidAmount() != null ? payment.getPaidAmount() : BigDecimal.ZERO;
        BigDecimal newPaidAmount = currentPaid.add(payAmount);
        payment.setPaidAmount(newPaidAmount);
        payment.setPaymentMethod(request.getPaymentMethod());

        if (payment.getRentalAmount() != null && newPaidAmount.compareTo(payment.getRentalAmount()) >= 0) {
            payment.setPaymentStatus(BookingPayment.PaymentStatus.COMPLETED);
        }
        paymentRepository.save(payment);

        Transaction transaction = Transaction.builder()
                .booking(booking)
                .amount(payAmount)
                .transactionType(Transaction.TransactionType.RENTAL)
                .build();
        transactionRepository.save(transaction);

        return payment;
    }

    @Transactional
    public CarReturn processCarReturn(Long bookingId, CarReturnRequest request) {
        Booking booking = getBookingById(bookingId);

        BigDecimal totalExtra = BigDecimal.ZERO;
        if (request.getDamageFee() != null) totalExtra = totalExtra.add(request.getDamageFee());
        if (request.getLateFee() != null) totalExtra = totalExtra.add(request.getLateFee());
        if (request.getExtraKm() != null && request.getExtraKm() > 0) {
            BigDecimal kmCharge = BigDecimal.valueOf(request.getExtraKm()).multiply(BigDecimal.valueOf(15.0)); // Fixed ₹15 per km
            totalExtra = totalExtra.add(kmCharge);
        }

        CarReturn carReturn = booking.getCarReturn();
        boolean isNewReturn = (carReturn == null);
        
        if (isNewReturn) {
            carReturn = CarReturn.builder()
                    .booking(booking)
                    .extraDays(request.getExtraDays())
                    .extraKm(request.getExtraKm())
                    .damageFee(request.getDamageFee() != null ? request.getDamageFee() : BigDecimal.ZERO)
                    .lateFee(request.getLateFee() != null ? request.getLateFee() : BigDecimal.ZERO)
                    .totalExtraFee(totalExtra)
                    .build();
        } else {
            carReturn.setExtraDays(request.getExtraDays());
            carReturn.setExtraKm(request.getExtraKm());
            carReturn.setDamageFee(request.getDamageFee() != null ? request.getDamageFee() : BigDecimal.ZERO);
            carReturn.setLateFee(request.getLateFee() != null ? request.getLateFee() : BigDecimal.ZERO);
            carReturn.setTotalExtraFee(totalExtra);
        }
        carReturnRepository.save(carReturn);
        booking.setCarReturn(carReturn);

        // Update booking status
        booking.setStatus(Booking.BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        // Make car available again
        booking.getCar().setStatus(Car.CarStatus.AVAILABLE);
        carRepository.save(booking.getCar());

        BookingPayment payment = booking.getPayment();
        if (payment != null && isNewReturn) {
            BigDecimal currentRental = payment.getRentalAmount() != null ? payment.getRentalAmount() : BigDecimal.ZERO;
            BigDecimal currentPaid = payment.getPaidAmount() != null ? payment.getPaidAmount() : BigDecimal.ZERO;
            payment.setRentalAmount(currentRental.add(totalExtra));
            payment.setPaidAmount(currentPaid.add(totalExtra));
            paymentRepository.save(payment);
            
            if (totalExtra.compareTo(BigDecimal.ZERO) > 0) {
                Transaction transaction = Transaction.builder()
                        .booking(booking)
                        .amount(totalExtra)
                        .transactionType(Transaction.TransactionType.FINE)
                        .build();
                transactionRepository.save(transaction);
            }
        }

        BigDecimal currentRental = (payment != null && payment.getRentalAmount() != null) ? payment.getRentalAmount() : totalExtra;
        BigDecimal currentPaid = (payment != null && payment.getPaidAmount() != null) ? payment.getPaidAmount() : BigDecimal.ZERO;
        
        BigDecimal totalAmount = currentRental;
        BigDecimal advancePaid = currentPaid;

        Invoice invoice = booking.getInvoice();
        if (invoice == null) {
            invoice = Invoice.builder()
                    .booking(booking)
                    .totalAmount(totalAmount)
                    .advancePaid(advancePaid)
                    .remainingAmount(totalAmount.subtract(advancePaid))
                    .build();
        } else {
            invoice.setTotalAmount(totalAmount);
            invoice.setAdvancePaid(advancePaid);
            invoice.setRemainingAmount(totalAmount.subtract(advancePaid));
        }
        invoiceRepository.save(invoice);
        booking.setInvoice(invoice);

        // Send return receipt email — extract data now while inside transaction
        try {
            long retDays = ChronoUnit.DAYS.between(booking.getStartDate(), booking.getEndDate());
            if (retDays <= 0) retDays = 1;
            BigDecimal remaining = totalAmount.subtract(advancePaid);
            emailService.sendReturnReceiptEmail(
                booking.getId(),
                booking.getUser().getEmail(),
                booking.getUser().getName(),
                booking.getCar().getBrand(),
                booking.getCar().getModel(),
                booking.getCar().getYear(),
                booking.getStartDate().toString(),
                booking.getEndDate().toString(),
                retDays,
                carReturn.getExtraDays(),
                carReturn.getExtraKm(),
                carReturn.getDamageFee() != null ? carReturn.getDamageFee().toPlainString() : "0",
                carReturn.getLateFee() != null ? carReturn.getLateFee().toPlainString() : "0",
                carReturn.getTotalExtraFee() != null ? carReturn.getTotalExtraFee().toPlainString() : "0",
                totalAmount.toPlainString(),
                advancePaid.toPlainString(),
                remaining.toPlainString(),
                remaining.compareTo(BigDecimal.ZERO) > 0,
                invoice.getId(),
                invoice.getGeneratedAt() != null ? invoice.getGeneratedAt().toString() : "N/A"
            );
        } catch (Exception e) {
            log.error("[EMAIL] Return receipt email failed for booking #{}: {}", booking.getId(), e.getMessage(), e);
        }

        return carReturn;
    }

    public Invoice getInvoice(Long bookingId) {
        return invoiceRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new RuntimeException("Invoice not found"));
    }

    // Dashboard stats
    public Map<String, Object> getRevenueReport() {
        Map<String, Object> report = new HashMap<>();
        List<BookingPayment> payments = paymentRepository.findAll();
        
        BigDecimal totalRevenue = payments.stream()
                .map(BookingPayment::getPaidAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
                
        report.put("totalRevenue", totalRevenue);
        return report;
    }

    public Map<String, Object> getBookingReport() {
        Map<String, Object> report = new HashMap<>();
        report.put("total", bookingRepository.count());
        report.put("pending", bookingRepository.countByStatus(Booking.BookingStatus.PENDING));
        report.put("confirmed", bookingRepository.countByStatus(Booking.BookingStatus.CONFIRMED));
        report.put("ongoing", bookingRepository.countByStatus(Booking.BookingStatus.ONGOING));
        report.put("completed", bookingRepository.countByStatus(Booking.BookingStatus.COMPLETED));
        report.put("cancelled", bookingRepository.countByStatus(Booking.BookingStatus.CANCELLED));
        return report;
    }

    public Map<String, Object> getCarReport() {
        Map<String, Object> report = new HashMap<>();
        report.put("total", carRepository.count());
        report.put("available", carRepository.findByStatus(Car.CarStatus.AVAILABLE).size());
        report.put("booked", carRepository.findByStatus(Car.CarStatus.BOOKED).size());
        report.put("maintenance", carRepository.findByStatus(Car.CarStatus.MAINTENANCE).size());
        return report;
    }
}

package com.carrental.repository;

import com.carrental.entity.BookingPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BookingPaymentRepository extends JpaRepository<BookingPayment, Long> {
    Optional<BookingPayment> findByBookingId(Long bookingId);
}

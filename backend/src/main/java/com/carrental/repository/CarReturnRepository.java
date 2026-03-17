package com.carrental.repository;

import com.carrental.entity.CarReturn;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarReturnRepository extends JpaRepository<CarReturn, Long> {
    Optional<CarReturn> findByBookingId(Long bookingId);
}

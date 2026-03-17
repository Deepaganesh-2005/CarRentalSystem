package com.carrental.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Entity
@Table(name = "bookings")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "car_id")
    private Car car;

    @Column(name = "pickup_type")
    @Enumerated(EnumType.STRING)
    private PickupType pickupType;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Column(name = "pickup_time")
    private LocalTime pickupTime;

    @Column(name = "return_time")
    private LocalTime returnTime;

    @Column(name = "delivery_address")
    private String deliveryAddress;

    @Column(name = "distance_km")
    private Double distanceKm;

    @Column(name = "delivery_fee", precision = 10, scale = 2)
    private BigDecimal deliveryFee;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private BookingStatus status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    private BookingPayment payment;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL)
    private List<Transaction> transactions;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    private CarReturn carReturn;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL)
    private Invoice invoice;

    @OneToMany(mappedBy = "booking", cascade = CascadeType.ALL)
    private List<BookingCoupon> bookingCoupons;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) status = BookingStatus.PENDING;
    }

    public enum PickupType {
        SELF_PICKUP, DELIVERY
    }

    public enum BookingStatus {
        PENDING, CONFIRMED, ONGOING, COMPLETED, CANCELLED
    }
}

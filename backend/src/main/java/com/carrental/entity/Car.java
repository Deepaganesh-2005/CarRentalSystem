package com.carrental.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Entity
@Table(name = "cars")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Car {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private String brand;

    private Integer year;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private CarCategory category;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "city_id")
    private City city;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "showroom_id")
    private Showroom showroom;

    @Column(name = "daily_price", precision = 10, scale = 2)
    private BigDecimal dailyPrice;

    @Column(name = "weekly_price", precision = 10, scale = 2)
    private BigDecimal weeklyPrice;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private CarStatus status;

    private String description;

    @Column(name = "registration_number", unique = true)
    private String registrationNumber;

    @OneToMany(mappedBy = "car", cascade = CascadeType.ALL)
    private List<CarImage> images;

    @OneToMany(mappedBy = "car")
    private List<Booking> bookings;

    @OneToMany(mappedBy = "car")
    private List<Review> reviews;

    public enum CarStatus {
        AVAILABLE, BOOKED, MAINTENANCE, INACTIVE
    }
}

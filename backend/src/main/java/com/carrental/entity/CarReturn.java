package com.carrental.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "car_returns")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CarReturn {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    @ToString.Exclude
    private Booking booking;

    @Column(name = "extra_days")
    private Integer extraDays;

    @Column(name = "extra_km")
    private Double extraKm;

    @Column(name = "damage_fee", precision = 10, scale = 2)
    private BigDecimal damageFee;

    @Column(name = "late_fee", precision = 10, scale = 2)
    private BigDecimal lateFee;

    @Column(name = "total_extra_fee", precision = 10, scale = 2)
    private BigDecimal totalExtraFee;
}

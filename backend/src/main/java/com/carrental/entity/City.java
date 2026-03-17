package com.carrental.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.util.List;

@Entity
@Table(name = "cities")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class City {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String state;
    private String country;

    @OneToMany(mappedBy = "city")
    @JsonIgnore
    private List<Showroom> showrooms;

    @OneToMany(mappedBy = "city")
    @JsonIgnore
    private List<Car> cars;
}

package com.carrental.service;

import com.carrental.entity.*;
import com.carrental.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {
    private final RoleRepository roleRepository;
    private final CityRepository cityRepository;
    private final CarCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final ShowroomRepository showroomRepository;
    private final CarRepository carRepository;

    @Override
    public void run(String... args) {
        // Create Roles
        if (roleRepository.count() == 0) {
            roleRepository.save(Role.builder().name("SUPER_ADMIN").build());
            roleRepository.save(Role.builder().name("CUSTOMER").build());
        }

        // Create Cities
        if (cityRepository.count() == 0) {
            cityRepository.save(City.builder().name("Chennai").state("Tamil Nadu").country("India").build());
            cityRepository.save(City.builder().name("Madurai").state("Tamil Nadu").country("India").build());
            cityRepository.save(City.builder().name("Trichy").state("Tamil Nadu").country("India").build());
            cityRepository.save(City.builder().name("Kanyakumari").state("Tamil Nadu").country("India").build());
            cityRepository.save(City.builder().name("Trivandrum").state("Kerala").country("India").build());
        }

        // Create Categories
        if (categoryRepository.count() == 0) {
            categoryRepository.save(CarCategory.builder().name("Mini").description("Small compact cars for city drives").build());
            categoryRepository.save(CarCategory.builder().name("Sedan").description("Comfortable sedans for families").build());
            categoryRepository.save(CarCategory.builder().name("SUV").description("Spacious SUVs for all terrains").build());
            categoryRepository.save(CarCategory.builder().name("Luxury").description("Premium luxury vehicles").build());
            categoryRepository.save(CarCategory.builder().name("Electric").description("Eco-friendly electric cars").build());
        }

        // Create Super Admin
        if (userRepository.count() == 0) {
            Role adminRole = roleRepository.findByName("SUPER_ADMIN").orElse(null);
            City chennai = cityRepository.findByName("Chennai").orElse(null);
            if (adminRole != null) {
                userRepository.save(User.builder()
                        .name("Super Admin")
                        .email("admin@carrental.com")
                        .phone("9876543210")
                        .password(passwordEncoder.encode("admin123"))
                        .role(adminRole)
                        .city(chennai)
                        .build());
            }

        }

        if (showroomRepository.count() == 0) {
            City chennai = cityRepository.findByName("Chennai").orElse(null);
            City madurai = cityRepository.findByName("Madurai").orElse(null);
            if (chennai != null) {
                showroomRepository.save(Showroom.builder()
                        .name("CaRs T.Nagar Showroom")
                        .city(chennai)
                        .address("12, Usman Road, T.Nagar, Chennai 600017")
                        .build());
                showroomRepository.save(Showroom.builder()
                        .name("CaRs OMR Showroom")
                        .city(chennai)
                        .address("150, Rajiv Gandhi Salai, OMR, Chennai 600119")
                        .build());
            }
            if (madurai != null) {
                showroomRepository.save(Showroom.builder()
                        .name("CaRs Madurai Central")
                        .city(madurai)
                        .address("45, West Veli Street, Madurai 625001")
                        .build());
            }
        }

        // Create sample cars
        if (carRepository.count() == 0) {
            City chennai = cityRepository.findByName("Chennai").orElse(null);
            City madurai = cityRepository.findByName("Madurai").orElse(null);
            var showrooms = showroomRepository.findAll();
            var categories = categoryRepository.findAll();

            if (chennai != null && !showrooms.isEmpty() && !categories.isEmpty()) {
                CarCategory mini = categories.stream().filter(c -> c.getName().equals("Mini")).findFirst().orElse(categories.get(0));
                CarCategory sedan = categories.stream().filter(c -> c.getName().equals("Sedan")).findFirst().orElse(categories.get(0));
                CarCategory suv = categories.stream().filter(c -> c.getName().equals("SUV")).findFirst().orElse(categories.get(0));
                CarCategory luxury = categories.stream().filter(c -> c.getName().equals("Luxury")).findFirst().orElse(categories.get(0));
                CarCategory electric = categories.stream().filter(c -> c.getName().equals("Electric")).findFirst().orElse(categories.get(0));

                Showroom showroom1 = showrooms.get(0);
                Showroom showroom2 = showrooms.size() > 1 ? showrooms.get(1) : showrooms.get(0);

                // Mini cars
                carRepository.save(Car.builder().model("Swift").brand("Maruti Suzuki").year(2024).category(mini)
                        .city(chennai).showroom(showroom1).dailyPrice(java.math.BigDecimal.valueOf(1500))
                        .weeklyPrice(java.math.BigDecimal.valueOf(9000)).status(Car.CarStatus.AVAILABLE)
                        .description("Compact hatchback perfect for city driving").registrationNumber("TN01AB1234").build());
                carRepository.save(Car.builder().model("i20").brand("Hyundai").year(2024).category(mini)
                        .city(chennai).showroom(showroom1).dailyPrice(java.math.BigDecimal.valueOf(1800))
                        .weeklyPrice(java.math.BigDecimal.valueOf(10500)).status(Car.CarStatus.AVAILABLE)
                        .description("Premium hatchback with advanced features").registrationNumber("TN01CD5678").build());

                // Sedans
                carRepository.save(Car.builder().model("City").brand("Honda").year(2024).category(sedan)
                        .city(chennai).showroom(showroom2).dailyPrice(java.math.BigDecimal.valueOf(2500))
                        .weeklyPrice(java.math.BigDecimal.valueOf(15000)).status(Car.CarStatus.AVAILABLE)
                        .description("Elegant sedan with exceptional comfort").registrationNumber("TN01EF9012").build());
                carRepository.save(Car.builder().model("Verna").brand("Hyundai").year(2025).category(sedan)
                        .city(chennai).showroom(showroom2).dailyPrice(java.math.BigDecimal.valueOf(2200))
                        .weeklyPrice(java.math.BigDecimal.valueOf(13000)).status(Car.CarStatus.AVAILABLE)
                        .description("Sporty sedan with turbo engine").registrationNumber("TN01GH3456").build());

                // SUVs
                carRepository.save(Car.builder().model("Creta").brand("Hyundai").year(2025).category(suv)
                        .city(chennai).showroom(showroom1).dailyPrice(java.math.BigDecimal.valueOf(3000))
                        .weeklyPrice(java.math.BigDecimal.valueOf(18000)).status(Car.CarStatus.AVAILABLE)
                        .description("Stylish SUV with panoramic sunroof").registrationNumber("TN01IJ7890").build());
                carRepository.save(Car.builder().model("Fortuner").brand("Toyota").year(2024).category(suv)
                        .city(chennai).showroom(showroom1).dailyPrice(java.math.BigDecimal.valueOf(5000))
                        .weeklyPrice(java.math.BigDecimal.valueOf(30000)).status(Car.CarStatus.AVAILABLE)
                        .description("Powerful SUV for off-road adventures").registrationNumber("TN01KL1122").build());

                // Luxury
                carRepository.save(Car.builder().model("E-Class").brand("Mercedes-Benz").year(2024).category(luxury)
                        .city(chennai).showroom(showroom2).dailyPrice(java.math.BigDecimal.valueOf(8000))
                        .weeklyPrice(java.math.BigDecimal.valueOf(48000)).status(Car.CarStatus.AVAILABLE)
                        .description("Ultimate luxury with cutting-edge technology").registrationNumber("TN01MN3344").build());
                carRepository.save(Car.builder().model("5 Series").brand("BMW").year(2025).category(luxury)
                        .city(chennai).showroom(showroom2).dailyPrice(java.math.BigDecimal.valueOf(9000))
                        .weeklyPrice(java.math.BigDecimal.valueOf(55000)).status(Car.CarStatus.AVAILABLE)
                        .description("The Ultimate Driving Machine").registrationNumber("TN01OP5566").build());

                // Electric
                carRepository.save(Car.builder().model("Nexon EV").brand("Tata").year(2025).category(electric)
                        .city(chennai).showroom(showroom1).dailyPrice(java.math.BigDecimal.valueOf(2800))
                        .weeklyPrice(java.math.BigDecimal.valueOf(16000)).status(Car.CarStatus.AVAILABLE)
                        .description("Electric SUV with 312km range").registrationNumber("TN01QR7788").build());

                // Madurai cars
                if (madurai != null && showrooms.size() > 2) {
                    Showroom showroom3 = showrooms.get(2);
                    carRepository.save(Car.builder().model("Innova Crysta").brand("Toyota").year(2024).category(suv)
                            .city(madurai).showroom(showroom3).dailyPrice(java.math.BigDecimal.valueOf(3500))
                            .weeklyPrice(java.math.BigDecimal.valueOf(21000)).status(Car.CarStatus.AVAILABLE)
                            .description("Spacious MPV for family travel").registrationNumber("TN10AB1234").build());
                    carRepository.save(Car.builder().model("Baleno").brand("Maruti Suzuki").year(2024).category(mini)
                            .city(madurai).showroom(showroom3).dailyPrice(java.math.BigDecimal.valueOf(1600))
                            .weeklyPrice(java.math.BigDecimal.valueOf(9500)).status(Car.CarStatus.AVAILABLE)
                            .description("Stylish hatchback with great mileage").registrationNumber("TN10CD5678").build());
                }
            }
        }
    }
}

package com.carrental.service;

import com.carrental.dto.CarRequest;
import com.carrental.entity.*;
import com.carrental.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CarService {
    private final CarRepository carRepository;
    private final CarCategoryRepository categoryRepository;
    private final CityRepository cityRepository;
    private final ShowroomRepository showroomRepository;
    private final CarImageRepository carImageRepository;

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    public Car getCarById(Long id) {
        return carRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Car not found"));
    }

    public List<Car> getCarsByCity(Long cityId) {
        return carRepository.findByCityId(cityId);
    }

    public List<Car> getAvailableCarsByCity(Long cityId) {
        return carRepository.findByCityIdAndStatus(cityId, Car.CarStatus.AVAILABLE);
    }

    public List<Car> getCarsByCategory(Long categoryId) {
        return carRepository.findByCategoryId(categoryId);
    }

    public List<Car> getCarsByShowroom(Long showroomId) {
        return carRepository.findByShowroomId(showroomId);
    }

    public Car createCar(CarRequest request) {
        Car car = Car.builder()
                .model(request.getModel())
                .brand(request.getBrand())
                .year(request.getYear())
                .dailyPrice(request.getDailyPrice())
                .weeklyPrice(request.getWeeklyPrice())
                .status(Car.CarStatus.valueOf(request.getStatus() != null ? request.getStatus() : "AVAILABLE"))
                .description(request.getDescription())
                .registrationNumber(request.getRegistrationNumber())
                .build();

        if (request.getCategoryId() != null) {
            car.setCategory(categoryRepository.findById(request.getCategoryId()).orElse(null));
        }
        if (request.getCityId() != null) {
            car.setCity(cityRepository.findById(request.getCityId()).orElse(null));
        }
        if (request.getShowroomId() != null) {
            car.setShowroom(showroomRepository.findById(request.getShowroomId()).orElse(null));
        }

        return carRepository.save(car);
    }

    public Car updateCar(Long id, CarRequest request) {
        Car car = getCarById(id);
        car.setModel(request.getModel());
        car.setBrand(request.getBrand());
        car.setYear(request.getYear());
        car.setDailyPrice(request.getDailyPrice());
        car.setWeeklyPrice(request.getWeeklyPrice());
        car.setDescription(request.getDescription());
        car.setRegistrationNumber(request.getRegistrationNumber());

        if (request.getStatus() != null) {
            car.setStatus(Car.CarStatus.valueOf(request.getStatus()));
        }
        if (request.getCategoryId() != null) {
            car.setCategory(categoryRepository.findById(request.getCategoryId()).orElse(null));
        }
        if (request.getCityId() != null) {
            car.setCity(cityRepository.findById(request.getCityId()).orElse(null));
        }
        if (request.getShowroomId() != null) {
            car.setShowroom(showroomRepository.findById(request.getShowroomId()).orElse(null));
        }

        return carRepository.save(car);
    }

    public void deleteCar(Long id) {
        carRepository.deleteById(id);
    }

    public CarImage uploadCarImage(Long carId, MultipartFile file, String type) throws IOException {
        Car car = getCarById(carId);
        
        String uploadPath = uploadDir + "/cars/" + carId;
        Path dirPath = Paths.get(uploadPath);
        Files.createDirectories(dirPath);

        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path filePath = dirPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        CarImage image = CarImage.builder()
                .car(car)
                .imageUrl("/uploads/cars/" + carId + "/" + fileName)
                .type(CarImage.ImageType.valueOf(type != null ? type : "EXTERIOR"))
                .build();

        return carImageRepository.save(image);
    }

    public List<CarImage> getCarImages(Long carId) {
        return carImageRepository.findByCarId(carId);
    }
}

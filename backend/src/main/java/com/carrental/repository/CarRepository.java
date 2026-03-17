package com.carrental.repository;

import com.carrental.entity.Car;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CarRepository extends JpaRepository<Car, Long> {
    List<Car> findByCityId(Long cityId);
    List<Car> findByCityIdAndStatus(Long cityId, Car.CarStatus status);
    List<Car> findByCategoryId(Long categoryId);
    List<Car> findByShowroomId(Long showroomId);
    List<Car> findByStatus(Car.CarStatus status);
}

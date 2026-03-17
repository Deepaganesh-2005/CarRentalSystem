package com.carrental.repository;

import com.carrental.entity.CarCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarCategoryRepository extends JpaRepository<CarCategory, Long> {
    Optional<CarCategory> findByName(String name);
}

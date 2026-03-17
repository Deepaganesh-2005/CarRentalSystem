package com.carrental.repository;

import com.carrental.entity.Showroom;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ShowroomRepository extends JpaRepository<Showroom, Long> {
    List<Showroom> findByCityId(Long cityId);
}

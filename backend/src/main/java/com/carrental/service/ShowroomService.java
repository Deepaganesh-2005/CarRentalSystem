package com.carrental.service;

import com.carrental.dto.ShowroomRequest;
import com.carrental.entity.City;
import com.carrental.entity.Showroom;
import com.carrental.repository.CityRepository;
import com.carrental.repository.ShowroomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ShowroomService {
    private final ShowroomRepository showroomRepository;
    private final CityRepository cityRepository;

    public List<Showroom> getAllShowrooms() {
        return showroomRepository.findAll();
    }

    public Showroom getShowroomById(Long id) {
        return showroomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Showroom not found"));
    }

    public List<Showroom> getShowroomsByCity(Long cityId) {
        return showroomRepository.findByCityId(cityId);
    }

    public Showroom createShowroom(ShowroomRequest request) {
        City city = cityRepository.findById(request.getCityId())
                .orElseThrow(() -> new RuntimeException("City not found"));

        Showroom showroom = Showroom.builder()
                .city(city)
                .name(request.getName())
                .address(request.getAddress())
                .build();

        return showroomRepository.save(showroom);
    }

    public Showroom updateShowroom(Long id, ShowroomRequest request) {
        Showroom showroom = getShowroomById(id);

        if (request.getCityId() != null) {
            City city = cityRepository.findById(request.getCityId())
                    .orElseThrow(() -> new RuntimeException("City not found"));
            showroom.setCity(city);
        }

        showroom.setName(request.getName());
        showroom.setAddress(request.getAddress());

        return showroomRepository.save(showroom);
    }

    public void deleteShowroom(Long id) {
        showroomRepository.deleteById(id);
    }
}

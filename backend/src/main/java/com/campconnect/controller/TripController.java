package com.campconnect.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.campconnect.model.Trip;
import com.campconnect.repository.TripRepository;

/**
 * REST Controller pour gérer les opérations CRUD sur les voyages.
 * Endpoint: /api/trips
 */
@RestController
@RequestMapping("/api/trips")
@CrossOrigin(origins = "http://localhost:4200")
public class TripController {

    @Autowired
    private TripRepository tripRepository;

    /**
     * GET /api/trips
     * Récupère tous les voyages.
     */
    @GetMapping
    public ResponseEntity<List<Trip>> getAllTrips() {
        List<Trip> trips = tripRepository.findAll();
        return ResponseEntity.ok(trips);
    }

    /**
     * GET /api/trips/{id}
     * Récupère un voyage par son identifiant.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Trip> getTripById(@PathVariable String id) {
        Optional<Trip> trip = tripRepository.findById(id);
        if (trip.isPresent()) {
            return ResponseEntity.ok(trip.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * POST /api/trips
     * Crée un nouveau voyage.
     */
    @PostMapping
    public ResponseEntity<Trip> createTrip(@RequestBody Trip trip) {
        Trip saved = tripRepository.save(trip);
        return ResponseEntity.ok(saved);
    }

    /**
     * PUT /api/trips/{id}
     * Met à jour un voyage existant.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Trip> updateTrip(@PathVariable String id, @RequestBody Trip tripDetails) {
        Optional<Trip> existing = tripRepository.findById(id);
        if (existing.isPresent()) {
            Trip trip = existing.get();
            trip.setName(tripDetails.getName());
            trip.setDestination(tripDetails.getDestination());
            trip.setStartDate(tripDetails.getStartDate());
            trip.setEndDate(tripDetails.getEndDate());
            trip.setStatus(tripDetails.getStatus());
            trip.setImage(tripDetails.getImage());
            trip.setGroupSize(tripDetails.getGroupSize());
            trip.setActivities(tripDetails.getActivities());
            trip.setPackingProgress(tripDetails.getPackingProgress());
            trip.setBudgetSpent(tripDetails.getBudgetSpent());
            trip.setBudgetTotal(tripDetails.getBudgetTotal());
            
            Trip updated = tripRepository.save(trip);
            return ResponseEntity.ok(updated);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /api/trips/{id}
     * Supprime un voyage par son identifiant.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTrip(@PathVariable String id) {
        if (tripRepository.existsById(id)) {
            tripRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}

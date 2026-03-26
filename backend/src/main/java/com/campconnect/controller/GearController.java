package com.campconnect.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.campconnect.model.Gear;
import com.campconnect.repository.GearRepository;

/**
 * REST Controller pour gérer les opérations CRUD sur les équipements.
 * Endpoint: /api/gear
 */
@RestController
@RequestMapping("/api/gear")
@CrossOrigin(origins = "http://localhost:4200")
public class GearController {

    @Autowired
    private GearRepository gearRepository;

    /**
     * GET /api/gear
     * Récupère tous les équipements.
     */
    @GetMapping
    public ResponseEntity<List<Gear>> getAllGear(
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double maxPrice) {
        
        List<Gear> gear;
        
        if (category != null && maxPrice != null) {
            gear = gearRepository.findByCategoryAndBuyPriceLessThanEqual(category, maxPrice);
        } else if (category != null) {
            gear = gearRepository.findByCategory(category);
        } else if (maxPrice != null) {
            gear = gearRepository.findByBuyPriceLessThanEqual(maxPrice);
        } else {
            gear = gearRepository.findAll();
        }
        
        return ResponseEntity.ok(gear);
    }

    /**
     * GET /api/gear/{id}
     * Récupère un équipement par son identifiant.
     */
    @GetMapping("/{id}")
    public ResponseEntity<Gear> getGearById(@PathVariable String id) {
        Optional<Gear> gear = gearRepository.findById(id);
        if (gear.isPresent()) {
            return ResponseEntity.ok(gear.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * GET /api/gear/search
     * Recherche des équipements par terme.
     */
    @GetMapping("/search")
    public ResponseEntity<List<Gear>> searchGear(@RequestParam String query) {
        List<Gear> results = gearRepository.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query);
        return ResponseEntity.ok(results);
    }

    /**
     * GET /api/gear/categories
     * Récupère toutes les catégories d'équipement.
     */
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        List<String> categories = gearRepository.findDistinctCategories();
        return ResponseEntity.ok(categories);
    }

    /**
     * POST /api/gear
     * Crée un nouvel équipement.
     */
    @PostMapping
    public ResponseEntity<Gear> createGear(@RequestBody Gear gear) {
        Gear saved = gearRepository.save(gear);
        return ResponseEntity.ok(saved);
    }

    /**
     * PUT /api/gear/{id}
     * Met à jour un équipement existant.
     */
    @PutMapping("/{id}")
    public ResponseEntity<Gear> updateGear(@PathVariable String id, @RequestBody Gear gearDetails) {
        Optional<Gear> existing = gearRepository.findById(id);
        if (existing.isPresent()) {
            Gear gear = existing.get();
            gear.setName(gearDetails.getName());
            gear.setCategory(gearDetails.getCategory());
            gear.setDescription(gearDetails.getDescription());
            gear.setRentPrice(gearDetails.getRentPrice());
            gear.setBuyPrice(gearDetails.getBuyPrice());
            gear.setRating(gearDetails.getRating());
            gear.setReviewCount(gearDetails.getReviewCount());
            gear.setImages(gearDetails.getImages());
            gear.setSpecifications(gearDetails.getSpecifications());
            gear.setAvailable(gearDetails.isAvailable());
            gear.setInStock(gearDetails.getInStock());
            
            Gear updated = gearRepository.save(gear);
            return ResponseEntity.ok(updated);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    /**
     * DELETE /api/gear/{id}
     * Supprime un équipement par son identifiant.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteGear(@PathVariable String id) {
        if (gearRepository.existsById(id)) {
            gearRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        } else {
            return ResponseEntity.notFound().build();
        }
    }
}

package com.shop.shop.controller;

import com.shop.shop.model.ProductVariant;
import com.shop.shop.service.ProductVariantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/variants")
public class ProductVariantController {

    @Autowired
    private ProductVariantService variantService;

    @PostMapping
    public ResponseEntity<ProductVariant> createVariant(@RequestBody ProductVariant variant) {
        return ResponseEntity.ok(variantService.createVariant(variant));
    }

   
    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ProductVariant>> getByProduct(@PathVariable Long productId) {
        return ResponseEntity.ok(variantService.getVariantsByProduct(productId));
    }
    @GetMapping("/{id}")
    public ResponseEntity<ProductVariant> getVariantById(@PathVariable Long id) {
        return ResponseEntity.ok(variantService.getVariantById(id));
    }
    @PutMapping("/{id}/stock")
    public ResponseEntity<ProductVariant> updateStock(@PathVariable Long id, @RequestBody ProductVariant details) {
        return ResponseEntity.ok(variantService.updateStock(id, details.getStock()));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVariant(@PathVariable Long id) {
        variantService.deleteVariant(id);
        return ResponseEntity.noContent().build();
    }
}
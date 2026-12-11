package com.shop.shop.service;

import com.shop.shop.model.Product;
import com.shop.shop.model.ProductVariant;
import com.shop.shop.repository.ProductRepository;
import com.shop.shop.repository.ProductVariantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProductVariantService {

    @Autowired
    private ProductVariantRepository variantRepository;

    @Autowired
    private ProductRepository productRepository;

    
    public ProductVariant createVariant(ProductVariant variant) {
        if (variant.getSize() == null || variant.getSize().isBlank()) {
            throw new RuntimeException("Size is required");
        }
        if (variant.getColor() == null || variant.getColor().isBlank()) {
            throw new RuntimeException("Color is required");
        }
        if (variant.getStock() == null) {
            variant.setStock(0);
        }
        if (variant.getStock() < 0) {
            throw new RuntimeException("Stock cannot be negative");
        }
        if (variant.getProduct() == null || variant.getProduct().getId() == null) {
            throw new RuntimeException("Product id is required");
        }

        Long productId = variant.getProduct().getId();
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found with id " + productId));

        if (variantRepository.existsByProductIdAndSizeAndColor(
                productId, variant.getSize(), variant.getColor())) {
            throw new RuntimeException("This size and color already exist for this product");
        }

        variant.setProduct(product);
        return variantRepository.save(variant);
    }

    public List<ProductVariant> getVariantsByProduct(Long productId) {
        return variantRepository.findByProductId(productId);
    }


    public ProductVariant getVariantById(Long id) {
        return variantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Variant not found with id " + id));
    }

    
    public ProductVariant updateStock(Long id, Integer newStock) {
        if (newStock == null || newStock < 0) {
            throw new RuntimeException("Stock must be 0 or more");
        }
        ProductVariant variant = getVariantById(id);
        variant.setStock(newStock);
        return variantRepository.save(variant);
    }

    
    public void deleteVariant(Long id) {
        if (!variantRepository.existsById(id)) {
            throw new RuntimeException("Variant not found with id " + id);
        }
        variantRepository.deleteById(id);
    }
}
package com.shop.shop.service;

import com.shop.shop.model.Category;
import com.shop.shop.model.Product;
import com.shop.shop.repository.CategoryRepository;
import com.shop.shop.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    // Create a product
    public Product createProduct(Product product) {
        checkProduct(product);
        product.setId(null);
        product.setActive(true);
        product.setCategory(findCategory(product));
        return productRepository.save(product);
    }

    // Get all products that are not deleted
    public List<Product> getAllProducts() {
        return productRepository.findByActiveTrue();
    }

    // Get one product (a deleted product counts as "not found")
    public Product getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id " + id));
        if (!product.isActive()) {
            throw new RuntimeException("Product not found with id " + id);
        }
        return product;
    }

    // Get products of one category
    public List<Product> getProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndActiveTrue(categoryId);
    }

    // Search products by name
    public List<Product> searchProducts(String text) {
        return productRepository.findByNameContainingIgnoreCaseAndActiveTrue(text);
    }

    // Update a product
    public Product updateProduct(Long id, Product details) {
        Product product = getProductById(id);
        checkProduct(details);

        product.setName(details.getName());
        product.setDescription(details.getDescription());
        product.setPrice(details.getPrice());
        product.setImageUrl(details.getImageUrl());
        product.setCategory(findCategory(details));

        return productRepository.save(product);
    }

    // "Delete" a product: hide it from the shop, but keep the row
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        product.setActive(false);
        productRepository.save(product);
    }

    // Rule: name and price are required, and the price cannot be negative
    private void checkProduct(Product product) {
        if (product.getName() == null || product.getName().isBlank()) {
            throw new RuntimeException("Product name is required");
        }
        if (product.getPrice() == null || product.getPrice().compareTo(BigDecimal.ZERO) < 0) {
            throw new RuntimeException("Price must be 0 or more");
        }
    }

    // Rule: the category must be given and must exist
    private Category findCategory(Product product) {
        if (product.getCategory() == null || product.getCategory().getId() == null) {
            throw new RuntimeException("Category id is required");
        }
        Long categoryId = product.getCategory().getId();
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found with id " + categoryId));
    }
}
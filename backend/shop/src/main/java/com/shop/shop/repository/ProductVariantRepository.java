package com.shop.shop.repository;
import com.shop.shop.model.ProductVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
 List<ProductVariant>findByProductId(Long productId);
    
boolean existsByProductIdAndSizeAndColor(Long productId, String size , String color);
    
}

package com.shop.shop.model;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import  java.math.BigDecimal;
@Entity 
@Table(name = "order_items")

public class OrderItem {
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
    private Long id;
     @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;
    @ManyToOne
    @JoinColumn(name = "variant_id", nullable = false)
    private ProductVariant variant;
    @Column(name = "quantity", nullable = false)
    private Integer quantity;
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    public OrderItem() {}

    public Long getId() {
     return id;
    }

    public void setId(Long id) {
    this.id = id;
    }
    public Order getOrder() {
    return order;
    }

    public void setOrder(Order order) {
    this.order = order;
    }
    public ProductVariant getVariant() {
    return variant;
    }

    public void setVariant(ProductVariant variant) {
    this.variant = variant;
    }

    public Integer getQuantity() {
    return quantity;
    }
    public void setQuantity(Integer quantity) {
    this.quantity = quantity;
    }

    public BigDecimal getPrice() {
    return price;
    }

    public void setPrice(BigDecimal price) {
    this.price = price;
    }
}

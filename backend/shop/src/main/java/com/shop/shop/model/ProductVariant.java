package com.shop.shop.model;
import jakarta.persistence.*;
@Entity 
@Table(
    name="product_variant",
    uniqueConstraints = @UniqueConstraint (columnNames = {"product_id","size","color"})
)

public class ProductVariant {
    @Id 
    @GeneratedValue (strategy = GenerationType.IDENTITY)
     private Long id;
     @Column (name = "Size" , nullable = false)
     private String size;
     @Column (name = "color" , nullable= false)
     private String color;
     @Column (name ="stock",nullable = false )
     private Integer stock=0;
     @ManyToOne 
     @JoinColumn (name = "product_id", nullable = false)
     private Product product;
     public ProductVariant(){}
     public Long getId(){
        return id;
     }
     public void setId(Long id){
        this.id= id;

     }
     public String getSize(){
      return size;
     }
     public void setSize(String size){
        this.size = size;

     }
     public String getColor(){
        return color;
     }
     public void setColor(String color){
        this.color= color;
     }
     public Integer getStock(){
        return stock;

     }
     public void setStock(Integer stock){
        this.stock=stock;
     }
     public Product getProduct(){
        return product;
     }
     public void setProduct (Product product){
        this.product= product;
     }
    
}

package com.shop.shop.model;

public class OrderItemRequest {
    private Long variantId;
    private Integer quantity;
    public OrderItemRequest(){}

    public Long getVariantId(){
        return variantId;
    }
    public void setVariantId(Long variantId){
        this.variantId = variantId;
    }
    public Integer getQuantity(){
        return quantity;
    }
    public void setQuantity(Integer quantity){
        this.quantity = quantity;
    }
    
}

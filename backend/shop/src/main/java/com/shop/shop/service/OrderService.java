package com.shop.shop.service;

import com.shop.shop.model.Order;
import com.shop.shop.model.OrderItem;
import com.shop.shop.model.OrderItemRequest;
import com.shop.shop.model.OrderRequest;
import com.shop.shop.model.OrderStatus;
import com.shop.shop.model.ProductVariant;
import com.shop.shop.model.User;
import com.shop.shop.repository.OrderRepository;
import com.shop.shop.repository.ProductVariantRepository;
import com.shop.shop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductVariantRepository variantRepository;

    // Place an order for the logged-in user
    @Transactional
    public Order placeOrder(String email, OrderRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new RuntimeException("An order needs at least one item");
        }

        Order order = new Order();
        order.setUser(user);

        BigDecimal total = BigDecimal.ZERO;

        for (OrderItemRequest line : request.getItems()) {
            if (line.getVariantId() == null) {
                throw new RuntimeException("Variant id is required for every item");
            }
            if (line.getQuantity() == null || line.getQuantity() <= 0) {
                throw new RuntimeException("Quantity must be at least 1");
            }

            ProductVariant variant = variantRepository.findById(line.getVariantId())
                    .orElseThrow(() -> new RuntimeException(
                            "Variant not found with id " + line.getVariantId()));

            // Rule: a deleted product cannot be bought
            if (!variant.getProduct().isActive()) {
                throw new RuntimeException(
                        variant.getProduct().getName() + " is no longer available. Please remove it from your cart");
            }

            // Rule: enough stock?
            if (variant.getStock() < line.getQuantity()) {
                throw new RuntimeException("Not enough stock for "
                        + variant.getProduct().getName()
                        + " (size " + variant.getSize() + ", " + variant.getColor() + "). "
                        + "Available: " + variant.getStock());
            }

            // Lower the stock
            variant.setStock(variant.getStock() - line.getQuantity());
            variantRepository.save(variant);

            // Copy the price at purchase time
            BigDecimal price = variant.getProduct().getPrice();

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setVariant(variant);
            item.setQuantity(line.getQuantity());
            item.setPrice(price);
            order.getItems().add(item);

            total = total.add(price.multiply(BigDecimal.valueOf(line.getQuantity())));
        }

        order.setTotal(total);
        return orderRepository.save(order);   // saves the order AND its items
    }

    // Orders of the logged-in user, newest first
    public List<Order> getMyOrders(String email) {
        return orderRepository.findByUserEmailOrderByCreatedAtDesc(email);
    }

    // All orders (admin)
    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    // One order: admins see any, customers only their own
    public Order getOrder(Long id, String email, boolean isAdmin) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + id));

        if (!isAdmin && !order.getUser().getEmail().equals(email)) {
            // Same message as "not found", so nobody learns which orders exist
            throw new RuntimeException("Order not found with id " + id);
        }
        return order;
    }

    // Change the status (admin). Cancelling puts the stock back.
    @Transactional
    public Order updateStatus(Long id, String statusText) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + id));

        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.valueOf(statusText.trim().toUpperCase());
        } catch (Exception e) {
            throw new RuntimeException("Invalid status. Use PENDING, PAID, SHIPPED or CANCELLED");
        }

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new RuntimeException("A cancelled order cannot be changed");
        }

        if (newStatus == OrderStatus.CANCELLED) {
            for (OrderItem item : order.getItems()) {
                ProductVariant variant = item.getVariant();
                variant.setStock(variant.getStock() + item.getQuantity());
                variantRepository.save(variant);
            }
        }

        order.setStatus(newStatus);
        return orderRepository.save(order);
    }
}
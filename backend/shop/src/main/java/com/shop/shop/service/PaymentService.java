package com.shop.shop.service;

import com.shop.shop.model.Order;
import com.shop.shop.model.OrderStatus;
import com.shop.shop.model.Payment;
import com.shop.shop.model.PaymentRequest;
import com.shop.shop.model.PaymentStatus;
import com.shop.shop.repository.OrderRepository;
import com.shop.shop.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private OrderRepository orderRepository;

    // Pay an order (simulated)
    @Transactional
    public Payment pay(String email, PaymentRequest request) {
        if (request.getOrderId() == null) {
            throw new RuntimeException("Order id is required");
        }
        if (request.getMethod() == null) {
            throw new RuntimeException("Payment method is required");
        }

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new RuntimeException(
                        "Order not found with id " + request.getOrderId()));

        // Customers can only pay their own orders
        if (!order.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Order not found with id " + request.getOrderId());
        }

        // Rules about the order's status
        if (order.getStatus() == OrderStatus.PAID) {
            throw new RuntimeException("This order is already paid");
        }
        if (order.getStatus() != OrderStatus.PENDING) {
            throw new RuntimeException("Only pending orders can be paid");
        }

        // The amount comes from the order, never from the customer
        Payment payment = new Payment();
        payment.setOrder(order);
        payment.setAmount(order.getTotal());
        payment.setMethod(request.getMethod());

        // --- Simulated payment: always succeeds ---
        // Later, a real provider (card or mobile money) is called here instead.
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());
        payment.setReference("PAY-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());

        paymentRepository.save(payment);

        order.setStatus(OrderStatus.PAID);
        orderRepository.save(order);

        return payment;
    }

    // Payments of one order: the owner or an admin
    public List<Payment> getPaymentsForOrder(Long orderId, String email, boolean isAdmin) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found with id " + orderId));

        if (!isAdmin && !order.getUser().getEmail().equals(email)) {
            throw new RuntimeException("Order not found with id " + orderId);
        }
        return paymentRepository.findByOrderId(orderId);
    }
}
package com.shop.shop.controller;

import com.shop.shop.model.Payment;
import com.shop.shop.model.PaymentRequest;
import com.shop.shop.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:5173")
@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // POST /payments  with body {"orderId": 1, "method": "CARD"}
    @PostMapping
    public ResponseEntity<Payment> pay(@RequestBody PaymentRequest request,
                                       Authentication authentication) {
        return ResponseEntity.ok(paymentService.pay(authentication.getName(), request));
    }

    // GET /payments/order/1  -> payments of one order
    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<Payment>> getByOrder(@PathVariable Long orderId,
                                                    Authentication authentication) {
        boolean isAdmin = authentication.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(
                paymentService.getPaymentsForOrder(orderId, authentication.getName(), isAdmin));
    }
}
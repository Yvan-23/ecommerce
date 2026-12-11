package com.shop.shop.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   JwtAuthenticationFilter jwtFilter) throws Exception {
        http
            .cors(Customizer.withDefaults())
            .csrf(csrf -> csrf.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(e -> e.authenticationEntryPoint(
                    new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .authorizeHttpRequests(auth -> auth
                // browser safety check before real requests
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                // anyone: register, login and password reset
                .requestMatchers(HttpMethod.POST, "/users/register", "/auth/login",
                        "/auth/forgot-password", "/auth/verify-otp",
                        "/auth/reset-password").permitAll()

                // anyone: browse the shop and see the pictures
                .requestMatchers(HttpMethod.GET, "/categories/**", "/products/**",
                        "/variants/**", "/uploads/**").permitAll()

                // only an admin: change the catalog and upload pictures
                .requestMatchers("/categories/**", "/products/**", "/variants/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/images").hasRole("ADMIN")

                // only an admin: see all orders and change their status
                .requestMatchers(HttpMethod.GET, "/orders", "/users").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PUT, "/orders/*/status").hasRole("ADMIN")

                // everything else needs a logged-in user
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
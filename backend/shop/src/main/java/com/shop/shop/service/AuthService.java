package com.shop.shop.service;
import com.shop.shop.model.LoginRequest;
import com.shop.shop.model.User;
import com.shop.shop.repository.UserRepository;
import com.shop.shop.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import  java.util.Map;

@Service 

public class AuthService {
    @Autowired 
    private  UserRepository userRepository;
    @Autowired 
    private  PasswordEncoder passwordEncoder;

    @Autowired 

    private  JwtUtil jwtUtil;
    public Map<String , Object> login(LoginRequest request){
        if (request.getEmail()== null || request.getPassword()==null){
            throw new  RuntimeException("Email and password are required");
        }
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
        .orElseThrow(()-> new RuntimeException("Invalid email or password"));
        if (!passwordEncoder.matches(request.getPassword(),user.getPassword())){
            throw new RuntimeException("Invalid email or password");
        }
        String token = jwtUtil.generateToken(user.getEmail(),user.getRole().name());
        Map <String , Object> response = new HashMap<>();
        response.put("token", token);
         response.put("email", user.getEmail());
          response.put("name",user.getName());
           response.put("role", user.getRole().name());
           return response;
    }
    
}

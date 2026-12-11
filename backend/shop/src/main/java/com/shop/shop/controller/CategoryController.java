package com.shop.shop.controller;
import com.shop.shop.model.Category;
import com.shop.shop.service.CategoryService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@CrossOrigin(origins="http://localhost:5173")
@RestController 
@RequestMapping("/categories")


public class CategoryController {
    @Autowired 
    private CategoryService categoryService;

    @PostMapping 
    public ResponseEntity<Category>createCategory(@RequestBody Category category){
        return ResponseEntity.ok(categoryService.createCategory(category));

    }
    @GetMapping 
    public ResponseEntity<List<Category>>getAllCategory(){
        return ResponseEntity.ok(categoryService.getAllCategories());

    }
    @GetMapping("/{id}")
    public ResponseEntity<Category>getCategoryById(@PathVariable long id){
        return ResponseEntity.ok(categoryService.getCategoryById(id));
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void>deleteCategory(@PathVariable long id){
        categoryService.deleteCategory(id);
        return ResponseEntity.noContent().build();
    }
    
}

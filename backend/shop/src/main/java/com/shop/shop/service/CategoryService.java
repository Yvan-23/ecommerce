package com.shop.shop.service;
import com.shop.shop.model.Category;
import com.shop.shop.repository.CategoryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
@Service
public class CategoryService {
    @Autowired 
    private CategoryRepository categoryRepository;
    
    public Category createCategory(Category category){
        if (categoryRepository.existsByName(category.getName())){
            throw new RuntimeException("Category already exists :" + category.getName());
        }
        return categoryRepository.save(category);
    }

    public List<Category> getAllCategories(){
        return categoryRepository.findAll();
    }
    public Category getCategoryById(long id){
        return categoryRepository.findById(id)
        .orElseThrow(()-> new RuntimeException("Category not found with id " + id));

    }
    public void deleteCategory(long id){
        if (!categoryRepository.existsById(id)){
            throw new RuntimeException("Category not found with id "+id);
        }
        categoryRepository.deleteById(id);
    }
}

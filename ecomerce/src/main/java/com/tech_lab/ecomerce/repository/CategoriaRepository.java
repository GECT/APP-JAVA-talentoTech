package com.tech_lab.ecomerce.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.tech_lab.ecomerce.model.Categoria;

public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {
    
} 

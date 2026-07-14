package com.tech_lab.ecomerce.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.tech_lab.ecomerce.model.Carrito;

public interface CarritoRepository extends JpaRepository<Carrito, Integer> {
}
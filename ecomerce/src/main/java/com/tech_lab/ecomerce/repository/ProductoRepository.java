package com.tech_lab.ecomerce.repository;

import com.tech_lab.ecomerce.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Integer> {
    List<Producto> findByNombreContaining(String nombre);

    List<Producto> findByCategoriaNombreContainingIgnoreCase(String nombre);
}
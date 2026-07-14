package com.tech_lab.ecomerce.repository;

import com.tech_lab.ecomerce.model.Carrito;
import com.tech_lab.ecomerce.model.CarritoProducto;
import com.tech_lab.ecomerce.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CarritoProductoRepository extends JpaRepository<CarritoProducto, Integer> {

    Optional<CarritoProducto> findByCarritoAndProducto(Carrito carrito, Producto producto);
}
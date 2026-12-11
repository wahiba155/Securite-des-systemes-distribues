package ma.enset.orderservice.web;

import java.util.List;
import lombok.RequiredArgsConstructor;
import ma.enset.orderservice.model.OrderResponse;
import ma.enset.orderservice.service.OrderService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@PreAuthorize("hasAuthority('USER')")
public class OrdersRestController {
    private final OrderService orders;

    @GetMapping
    public List<OrderResponse> findAllOrders() {
        return orders.findAll();
    }

    @GetMapping("/{id}")
    public OrderResponse findOrderById(@PathVariable String id) {
        return orders.findById(id);
    }
}

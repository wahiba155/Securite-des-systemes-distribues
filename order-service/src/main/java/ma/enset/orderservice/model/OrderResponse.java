package ma.enset.orderservice.model;

import java.time.LocalDate;
import java.util.List;
import ma.enset.orderservice.entities.OrderState;

public record OrderResponse(String id, LocalDate date, OrderState state, List<ItemResponse> productItems) {
    public record ItemResponse(Long id, String productId, double price, int quantity, Product product) {
    }
}

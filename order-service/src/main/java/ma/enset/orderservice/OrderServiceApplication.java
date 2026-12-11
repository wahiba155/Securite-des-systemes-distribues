package ma.enset.orderservice;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import ma.enset.orderservice.entities.Order;
import ma.enset.orderservice.entities.OrderState;
import ma.enset.orderservice.entities.ProductItem;
import ma.enset.orderservice.repository.OrderRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
@EnableFeignClients
public class OrderServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(OrderServiceApplication.class, args);
    }

    @Bean
    CommandLineRunner initializeOrders(OrderRepository orders) {
        return args -> {
            var names = List.of("Computer", "Printer", "Smart Phone");
            double[] prices = {2300, 1200, 4200};
            for (int i = 0; i < 4; i++) {
                var order = Order.builder().id(UUID.randomUUID().toString())
                        .date(LocalDate.now().minusDays(i))
                        .state(OrderState.values()[i % OrderState.values().length])
                        .productItems(new ArrayList<>()).build();
                for (int j = 0; j < names.size(); j++) {
                    // Même convention de UUID que les produits de démonstration d'Inventory.
                    String productId = UUID.nameUUIDFromBytes(("product:" + names.get(j))
                            .getBytes(StandardCharsets.UTF_8)).toString();
                    order.getProductItems().add(ProductItem.builder().productId(productId)
                            .price(prices[j]).quantity(1 + (i + j) % 3).order(order).build());
                }
                orders.save(order);
            }
        };
    }
}

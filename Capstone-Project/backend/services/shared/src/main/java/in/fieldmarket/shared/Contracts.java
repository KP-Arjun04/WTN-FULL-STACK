package in.fieldmarket.shared;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class Contracts {
  private Contracts() {}
  public record Principal(String id,String role) {}
  public record Profile(String id,String name,String email,String role,String location,String bio) {}
  public record Registration(String name,String email,String password,String role,String location,String termsVersion) {}
  public record Login(String email,String password) {}
  public record Session(String token,Profile user) {}
  public record ProfileEdit(String name,String location,String bio) {}
  public record Listing(String name,String category,BigDecimal price,String unit,Integer stock,Boolean organic,Boolean active,Integer expectedStock,String imageData) {}
  public record Product(long id,String name,String category,BigDecimal price,String unit,int stock,String location,
                        boolean organic,boolean active,String farmer_id,String farmer_name,String farmer_bio,boolean hasImage) {}
  public record CatalogItem(long id,String name,String category,BigDecimal price,String unit,boolean organic,boolean active,String farmerId,boolean hasImage) {}
  public record Stock(long productId,int quantity) {}
  public record StockUpdate(long productId,int quantity,String farmerId,Integer expectedQuantity) {}
  public record Reservation(String orderCode,List<Stock> items) {}
  public record OrderItem(Long productId,Integer quantity) {}
  public record OrderRequest(String address,List<OrderItem> items) {}
  public record OrderLine(long product_id,String product_name,int quantity,BigDecimal unit_price,BigDecimal line_total,String farmer_id,String fulfillment_status) {}
  public record OrderView(String id,String status,String paymentStatus,String createdAt,BigDecimal total,String address,List<OrderLine> items) {}
  public record OrderRecord(String code,String customerId,BigDecimal total,String status,String paymentStatus) {}
  public record PaymentCommand(String orderCode,String providerOrderId,String paymentId,String signature) {}
  public record Event(String id,String recipient,String title,String message,String orderCode) {}
}

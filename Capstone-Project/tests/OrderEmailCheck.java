package in.fieldmarket.notification;

import static in.fieldmarket.shared.Contracts.*;
import java.math.BigDecimal;
import java.util.List;

public class OrderEmailCheck {
  public static void main(String[] args) {
    var amount=new BigDecimal("4000.00");
    var line=new OrderLine(1,"Organic rice",50,new BigDecimal("80.00"),amount,"farm-1","DELIVERED");
    var order=new OrderView("FM-TEST","DELIVERED","PAID","",amount,"",List.of(line));
    var customer=new Profile("buyer-1","Anita","test@example.com","CUSTOMER",null,null);
    String delivered=OrderEmail.format(customer,order,"Your order has been delivered","Your order has been marked as delivered.");
    for(String expected:List.of("Hello Anita,","marked as delivered","FM-TEST","Organic rice × 50","₹4000.00","WHAT HAPPENS NEXT","My Orders"))
      if(!delivered.contains(expected)) throw new AssertionError("Missing email content: "+expected);
    var farmer=new Profile("farm-1","Dev","test@example.com","FARMER",null,null);
    String newOrder=OrderEmail.format(farmer,order,"New farm order","A paid order is ready to prepare.");
    if(!newOrder.contains("Farm subtotal") || !newOrder.contains("farmer workspace")) throw new AssertionError("Farmer email content missing");
    System.out.println("Order email formatting checks passed.");
  }
}
